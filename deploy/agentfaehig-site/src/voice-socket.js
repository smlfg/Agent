import proof from './voice-free-proof.json' with { type: 'json' };
import { earlySentence, isEnglish, nextWordChunk, sentences, speechLanguage, spokenText } from '../../../src/voice/speech-text.js';

// This server-side receipt is renewed only after checking the deployment account.
// A missing, future or stale receipt selects local speech without calling Aura.
export function freeConfirmed(receipt, now = Date.now()) {
  const age = now - Date.parse(receipt?.verified_at);
  return receipt?.worker === 'agentfaehig' && receipt.plan === 'Workers Free' && age >= 0 && age < 86400000;
}

export function upgradeVoice(request, env, policy) {
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('WebSocket required', {status:426});
  if (!request.headers.get('Origin') || !policy.allowed ||
      new URL(request.headers.get('Origin')).origin !== new URL(request.url).origin) return new Response('Forbidden', {status:403});
  const [client, server] = Object.values(new WebSocketPair());
  server.accept();
  bindVoiceSocket(server, policy, env.AI);
  return new Response(null, {status:101, webSocket:client});
}

export function bindVoiceSocket(socket, policy, ai, receipt = proof) {
  let current = null, lastId = 0;
  function send(turn, type, fields = {}) {
    if (current === turn && socket.readyState === 1) socket.send(JSON.stringify({id:turn.id, type, ...fields}));
  }
  function stop(turn) {
    if (!turn) return;
    turn.quiet = true;
    turn.reader?.cancel().catch(() => {});
  }
  function cancel() {
    stop(current);
    current?.controller.abort();
    current = null;
  }

  async function speak(turn, text) {
    if (turn.quiet || current !== turn || speechLanguage(text) === 'de') return;
    send(turn, 'sentence', {text});
    if (turn.device || !freeConfirmed(receipt) || !ai) {
      turn.device = true;
      send(turn, 'device', {text, reason:'free-unavailable'});
      return;
    }
    let bytesSent = false;
    const deadline = AbortSignal.timeout(6500);
    let expired = false;
    let rejectTimeout;
    const timeout = new Promise((_, reject) => { rejectTimeout = reject; });
    const onTimeout = () => {
      expired = true;
      turn.reader?.cancel().catch(() => {});
      rejectTimeout(new Error('Aura timed out'));
    };
    deadline.addEventListener('abort', onTimeout, {once:true});
    try {
      const request = ai.run('@cf/deepgram/aura-2-en', {text, speaker:'andromeda', encoding:'linear16', container:'none', sample_rate:24000});
      request.then(stream => { if (expired) stream?.cancel?.().catch(() => {}); }, () => {});
      const stream = await Promise.race([request,timeout]);
      if (turn.quiet || turn.device || current !== turn) { await stream.cancel(); return; }
      turn.reader = stream.getReader();
      while (!turn.quiet && !turn.device && current === turn) {
        const {value, done} = await Promise.race([turn.reader.read(),timeout]);
        if (done || turn.quiet || turn.device || current !== turn) break;
        if (!value.byteLength) continue;
        const frame = new Uint8Array(4 + value.byteLength);
        new DataView(frame.buffer).setUint32(0, turn.id);
        frame.set(value, 4);
        socket.send(frame.buffer);
        bytesSent = true;
      }
      if (!bytesSent && !turn.quiet && !turn.device) throw new Error('Empty audio');
    } catch {
      if (!turn.quiet && !turn.device && current === turn) {
        if (bytesSent) { stop(turn); send(turn, 'audio-error'); }
        else { turn.device = true; send(turn, 'device', {text, reason:'aura-unavailable'}); }
      }
    } finally { deadline.removeEventListener('abort',onTimeout); turn.reader?.releaseLock(); turn.reader = null; }
  }

  function enqueue(turn, text) {
    if (!turn.quiet && text) turn.queue = turn.queue.then(() => speak(turn, text)).catch(() => stop(turn));
  }
  async function answer(turn, msg) {
    const clock = Date.now();
    const response = await policy.answer(msg.body, {
      signal:turn.controller.signal, retrieved:() => send(turn,'retrieved',{workerMs:Date.now()-clock}),
      onText:['B','C'].includes(msg.variant) ? raw => {
        if (turn.quiet || msg.brief) return;
        function commit(chunk) {
          turn.committed = [turn.committed,chunk].filter(Boolean).join(' ');
          send(turn,'prefix',{text:turn.committed});
          enqueue(turn,chunk);
        }
        if (msg.variant === 'B') {
          const first = !turn.committed && earlySentence(raw);
          if (first) commit(first);
        } else {
          let chunk;
          while ((chunk = nextWordChunk(raw,turn.committed))) commit(chunk);
        }
      } : null,
    });
    if (current !== turn) return;
    if (!response.ok) {
      stop(turn);
      send(turn,'error',{status:response.status,partial:turn.committed});
      return;
    }
    turn.result = await response.json();
    send(turn,'result',{result:turn.result});
  }

  socket.addEventListener('message', ({data}) => {
    if (typeof data !== 'string' || data.length > 20000) { cancel(); socket.close(1009,'Invalid frame'); return; }
    let msg;
    try { msg = JSON.parse(data); } catch { cancel(); socket.close(1003,'Invalid JSON'); return; }
    if (!Number.isSafeInteger(msg?.id) || msg.id < 1 || msg.id > 0xffffffff) return;
    if (msg.type === 'ask') {
      if (msg.id <= lastId) return;
      cancel(); lastId = msg.id;
      const turn = current = {id:msg.id,controller:new AbortController(),queue:Promise.resolve(),committed:'',variant:msg.variant,quiet:false,device:msg.deviceOnly === true};
      if (policy.limited()) { send(turn,'error',{status:429}); return; }
      if (typeof msg.body?.prompt !== 'string' || !msg.body.prompt.trim() || msg.body.prompt.length > 600) { send(turn,'error',{status:400}); return; }
      answer(turn,msg).catch(() => {stop(turn);send(turn,'error',{status:503,partial:turn.committed});});
      return;
    }
    const turn = current;
    if (!turn || turn.id !== msg.id) return;
    if (msg.type === 'device-only') { turn.device = true; return; }
    if (msg.type === 'stop') { stop(turn); return; }
    if (msg.type === 'cancel') { cancel(); return; }
    if (msg.type !== 'visible' || turn.quiet || !turn.result || turn.released) return;
    turn.released = true;
    // The browser selects only a projection of this turn's own result. It cannot
    // use the socket to synthesize arbitrary text.
    const normalized = String(msg.text || '').replace(/\s+/g,' ').trim();
    if (![spokenText(turn.result.text), spokenText(turn.result.text,'brief')].includes(normalized) ||
        (turn.committed && !normalized.startsWith(turn.committed))) return;
    const remaining = normalized.slice(turn.committed.length).trim();
    if (isEnglish(normalized) || turn.committed) {
      if (turn.variant === 'C') {
        let released = turn.committed;
        let chunk;
        while ((chunk = nextWordChunk(normalized,released,true))) {
          enqueue(turn,chunk);
          released = [released,chunk].filter(Boolean).join(' ');
        }
      } else {
        for (const sentence of sentences(remaining)) enqueue(turn,sentence);
      }
    }
    turn.queue.then(() => send(turn,'end'));
  });
  socket.addEventListener('close',cancel);
  socket.addEventListener('error',cancel);
}

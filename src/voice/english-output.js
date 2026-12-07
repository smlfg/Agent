import { createPlayback } from './english-playback.js';
import { isEnglish, sentences } from './speech-text.js';

export function mountEnglishOutput(doc, win, { variant = 'A' } = {}) {
  const button = doc.getElementById('voice-output');
  const stopButton = doc.getElementById('voice-stop');
  const note = doc.getElementById('voice-notice');
  let socket, opening, active, serial = 0, enabled = false;
  const timings = [];
  const status = text => { note.textContent = text; };
  function mark(key, offset = 0) {
    if (active && active.metrics[key] === undefined) active.metrics[key] = Math.round(performance.now() - active.start + offset);
  }
  function onIdle() {
    if (active?.end && playback.idle) stopButton.hidden = true;
  }
  const playback = createPlayback(win, status, mark, onIdle);
  function frame(type, fields = {}) {
    if (socket?.readyState === 1 && active?.submitted) socket.send(JSON.stringify({id:active.id,type,...fields}));
  }
  function stop() {
    if (active) { frame('stop'); active.quiet = true; }
    playback.stop();
    stopButton.hidden = true;
  }
  function retire() {
    stop();
    if (active) {
      frame('cancel');
      active.reject?.(new DOMException('Turn ended','AbortError'));
    }
    active = null;
  }
  function begin() {
    retire();
    status('');
    if (!enabled) return;
    const metrics = {variant, source:'none', submitted_at:Date.now()};
    timings.push(metrics);
    if (timings.length > 100) timings.shift();
    active = {id:++serial, start:performance.now(), metrics, quiet:false, submitted:false};
    stopButton.hidden = false;
  }
  function connect() {
    if (socket?.readyState === 1) return Promise.resolve(true);
    if (opening) return opening;
    const url = new URL('/api/agent/voice',win.location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new win.WebSocket(url);
    socket = ws;
    ws.binaryType = 'arraybuffer';
    opening = new Promise(resolve => {
      const timer = setTimeout(() => { ws.close(); resolve(false); }, 1500);
      ws.onopen = () => { clearTimeout(timer); resolve(true); };
      ws.onerror = () => { clearTimeout(timer); resolve(false); };
    }).finally(() => { if (socket === ws) opening = null; });
    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null; opening = null;
      if (active?.submitted) {
        active.metrics.outcome ??= 'disconnected';
        active.reject?.(new Error('Voice connection closed'));
      }
    };
    ws.onmessage = ({data}) => {
      if (!active || socket !== ws) return;
      if (data instanceof ArrayBuffer) {
        if (data.byteLength < 5 || new DataView(data).getUint32(0) !== active.id || active.quiet) return;
        mark('packet_ms');
        if (active.forceDevice) return;
        if (playback.pcm(new Uint8Array(data,4))) active.metrics.source = 'andromeda';
        else {
          const sentence = active.sentence;
          active.forceDevice = true;
          frame('device-only');
          if (sentence && active.metrics.source !== 'andromeda') {
            active.metrics.source = 'device'; playback.device(sentence);
          }
        }
        return;
      }
      const msg = JSON.parse(data);
      if (msg.id !== active.id) return;
      if (msg.type === 'retrieved') { mark('retrieval_received_ms'); active.metrics.retrieval_worker_ms = msg.workerMs; }
      if (msg.type === 'prefix' && !active.quiet) {
        mark('sentence_ms'); active.prefix = msg.text;
        win.dispatchEvent(new CustomEvent('agent-speech-prefix',{detail:msg.text}));
      }
      if (msg.type === 'sentence' && !active.quiet) { mark('sentence_ms'); active.sentence = msg.text; }
      if (msg.type === 'device' && !active.quiet) {
        active.metrics.source = active.metrics.source === 'andromeda' ? 'mixed' : 'device';
        active.metrics.fallback = msg.reason;
        playback.device(msg.text);
      }
      if (msg.type === 'result') {
        mark('answer_ms');
        active.metrics.provider = msg.result.provider;
        active.metrics.outcome = 'answered';
        active.resolve?.(msg.result);
      }
      if (msg.type === 'error') {
        active.metrics.outcome = 'model-error';
        stop();
        if (msg.partial) active.resolve?.({text:msg.partial,provider:'minimax',partial:true});
        else active.reject?.(new Error('Voice turn failed (' + msg.status + ')'));
      }
      if (msg.type === 'end') { active.end = true; onIdle(); }
      if (msg.type === 'audio-error') { stop(); status('Audio interrupted.'); }
    };
    return opening;
  }
  function toggle() {
    enabled = !enabled;
    button.setAttribute('aria-pressed',String(enabled));
    if (!enabled) { stop(); status(''); return; }
    playback.enable(); connect().catch(() => {});
    status('English voice on.');
  }
  // Returns null only before an ask has been sent: an unavailable socket can use
  // the normal JSON transport and device speech without submitting the turn twice.
  async function ask(body, signal) {
    const turn = active;
    if (!enabled || !turn) return null;
    const ready = await connect().catch(() => false);
    if (turn !== active || signal?.aborted) throw new DOMException('Aborted','AbortError');
    if (!ready || socket?.readyState !== 1) return null;
    turn.submitted = true;
    return new Promise((resolve,reject) => {
      function abort() { if (turn === active) { frame('cancel'); stop(); } done(reject,new DOMException('Aborted','AbortError')); }
      function done(fn,value) {
        signal?.removeEventListener('abort',abort);
        turn.resolve = null; turn.reject = null;
        fn(value);
      }
      turn.resolve = value => done(resolve,value);
      turn.reject = error => done(reject,error);
      signal?.addEventListener('abort',abort,{once:true});
      frame('ask',{body,variant,brief:turn.length === 'brief',deviceOnly:!playback.ready});
      if (turn.quiet) frame('stop');
    });
  }
  function visible(text, turnId) {
    if (!enabled || !active || active.id !== turnId || active.quiet) return;
    if (active.submitted) frame('visible',{text});
    else {
      for (const part of sentences(text)) {
      if (isEnglish(part)) { active.metrics.source = 'device'; mark('sentence_ms'); playback.device(part); }
      }
      active.end = true; onIdle();
    }
  }
  button.addEventListener('click',toggle);
  stopButton.addEventListener('click',stop);
  doc.getElementById('composer').addEventListener('submit', () => { if (doc.getElementById('composer-input').value.trim()) begin(); }, true);
  doc.getElementById('composer-input').addEventListener('input',stop);
  doc.getElementById('mic-toggle').addEventListener('click',stop,true);
  doc.addEventListener('agentfaehig:mic',e => { if (e.detail?.state === 'listening') stop(); });
  doc.addEventListener('keydown',e => { if (e.key === 'Escape') stop(); });
  doc.addEventListener('visibilitychange',() => { if (doc.hidden) stop(); });
  win.addEventListener('pagehide',() => { retire(); socket?.close(); });
  return {ask,visible,timings,captureLength(length) {
    if (!active || !enabled) return undefined;
    active.length = length;
    return length;
  },get turnId() { return active?.id; }};
}

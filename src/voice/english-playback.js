// Aura emits signed 16-bit little-endian mono PCM. Schedule adjacent buffers on
// one audio clock so network frame boundaries do not become audible gaps.
export function createPlayback(win, status, mark, onIdle) {
  let speaking = 0;
  let context, next = 0, tail = null, epoch = 0, delay;
  const nodes = new Set();
  const synth = win.speechSynthesis;
  function enable() {
    try {
      context ??= new (win.AudioContext || win.webkitAudioContext)();
      context.resume().catch(() => {});
    } catch { /* Device speech may still be available. */ }
    synth?.getVoices();
  }
  function stop() {
    epoch++; speaking = 0;
    clearTimeout(delay);
    for (const node of nodes) { try { node.stop(); } catch {} node.disconnect(); }
    nodes.clear();
    next = 0; tail = null;
    synth?.cancel();
  }
  function pcm(bytes) {
    if (!context || context.state !== 'running') return false;
    if (tail !== null) {
      const both = new Uint8Array(bytes.length + 1);
      both[0] = tail; both.set(bytes, 1); bytes = both;
    }
    const length = Math.floor(bytes.length / 2);
    tail = bytes.length % 2 ? bytes[bytes.length - 1] : null;
    if (!length) return true;
    const buffer = context.createBuffer(1, length, 24000);
    const floats = buffer.getChannelData(0);
    const view = new DataView(bytes.buffer, bytes.byteOffset, length * 2);
    for (let i = 0; i < length; i++) floats[i] = view.getInt16(i * 2, true) / 32768;
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    nodes.add(node);
    node.onended = () => { nodes.delete(node); node.disconnect(); onIdle(); };
    const start = Math.max(context.currentTime + 0.008, next);
    node.start(start);
    next = start + buffer.duration;
    mark('scheduled_ms', (start - context.currentTime) * 1000);
    return true;
  }
  const pending = [];
  function device(text) {
    const voice = synth?.getVoices().find(v => v.localService && /^en(?:[-_]|$)/i.test(v.lang));
    if (!voice || !win.SpeechSynthesisUtterance) { status('English audio unavailable.'); return; }
    const utterance = new win.SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    const before = epoch;
    utterance.onstart = () => { if (before === epoch) mark('device_start_ms'); };
    speaking++;
    const finished = () => { if (before === epoch) { speaking--; onIdle(); } };
    utterance.onend = finished;
    utterance.onerror = () => { if (before === epoch) status('English audio unavailable.'); finished(); };
    pending.push(utterance);
    clearTimeout(delay);
    delay = setTimeout(() => {
      if (before === epoch) for (const item of pending.splice(0)) synth.speak(item);
    }, Math.max(0, next - (context?.currentTime || 0)) * 1000);
  }
  return {enable,pcm,device,get ready() { return context?.state === 'running'; }, get idle() { return nodes.size === 0 && !speaking; },stop() { pending.length = 0; stop(); }};
}

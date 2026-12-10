// MiniMax's Anthropic-compatible SSE endpoint. Explicit message_stop is required:
// an interrupted stream must never be treated as a complete answer.
export async function readMiniMaxText(stream, onText) {
  const reader = stream.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '', text = '', stopped = false;
  const textBlocks = new Set();
  try {
    while (!stopped) {
      const part = await reader.read();
      if (part.done) break;
      buffer += part.value;
      let boundary;
      while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
        const event = buffer.slice(0, boundary.index);
        buffer = buffer.slice(boundary.index + boundary[0].length);
        const data = event.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n');
        if (!data) continue;
        const frame = JSON.parse(data);
        if (frame.type === 'error') throw new Error('MiniMax stream failed');
        if (frame.type === 'content_block_start' && frame.content_block?.type === 'text') {
          textBlocks.add(frame.index);
          text += frame.content_block.text || '';
          if (frame.content_block.text) onText(text);
        }
        if (frame.type === 'content_block_delta' && textBlocks.has(frame.index) && frame.delta?.type === 'text_delta') {
          text += frame.delta.text;
          onText(text);
        }
        if (frame.type === 'message_stop') { stopped = true; break; }
      }
    }
    if (!stopped) throw new Error('Incomplete MiniMax stream');
    return text;
  } finally { await reader.cancel().catch(() => {}); }
}

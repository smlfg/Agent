import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readMiniMaxText } from '../src/minimax-stream.js';
import { bindVoiceSocket, freeConfirmed } from '../src/voice-socket.js';
import worker from '../src/worker.js';
import { earlySentence, isEnglish, spokenText } from '../../../src/voice/speech-text.js';

const pause = () => new Promise(resolve => setImmediate(resolve));
const fresh = {worker:'agentfaehig',plan:'Workers Free',verified_at:new Date().toISOString()};
class Socket extends EventTarget {
  readyState = 1;
  frames = [];
  send(frame) { this.frames.push(typeof frame === 'string' ? JSON.parse(frame) : frame); }
  push(frame) { this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(frame)})); }
  close(code) { this.readyState=3; this.code=code; this.dispatchEvent(new Event('close')); }
}

test('speech only accepts a stable, English, visible sentence', () => {
  assert.equal(earlySentence('Here is the site. More'), 'Here is the site.');
  assert.equal(earlySentence('Here is the site.'), '');
  assert.equal(earlySentence('Here is Dr. Smith.'), '');
  assert.equal(earlySentence('Here is our example.com'), '');
  assert.equal(earlySentence('Hallo. Hier geht es weiter.'), '');
  for (const raw of ['<think>Here is a thought. More', '<surface>Here is a patch. More','[[Here is a source. More']) {
    assert.equal(earlySentence(raw), '');
  }
  assert.equal(spokenText('I can help. [[id]] <surface>{"x":1}</surface>'), 'I can help.');
  assert.equal(isEnglish('Das ist Agentfähig.'), false);
  assert.equal(isEnglish('Agentfähig'), false);
});

test('SSE handles split frames, multibyte text, thinking blocks, errors and truncated streams', async () => {
  const frames=[
    {type:'content_block_start',index:0,content_block:{type:'thinking'}},
    {type:'content_block_delta',index:0,delta:{type:'thinking_delta',thinking:'private'}},
    {type:'content_block_start',index:1,content_block:{type:'text'}},
    {type:'content_block_delta',index:1,delta:{type:'text_delta',text:'I see you. Café.'}},
    {type:'message_stop'}
  ];
  function chunks(events) {
    const bytes=new TextEncoder().encode(events.map(e=>'event: '+e.type+'\r\ndata: '+JSON.stringify(e)+'\r\n\r\n').join(''));
    return new ReadableStream({start(c) { for(const byte of bytes) c.enqueue(Uint8Array.of(byte)); c.close(); }});
  }
  const texts=[];
  assert.equal(await readMiniMaxText(chunks(frames),text=>texts.push(text)),'I see you. Café.');
  assert.deepEqual(texts,['I see you. Café.']);
  await assert.rejects(readMiniMaxText(chunks(frames.slice(0,-1)),()=>{}), /Incomplete/);
  await assert.rejects(readMiniMaxText(chunks([{type:'error'}]),()=>{}), /failed/);
});

test('WebSocket requires an origin and rejects cross-origin upgrades', async () => {
  const url='https://agent.example/api/agent/voice';
  assert.equal((await worker.fetch(new Request(url),{})).status,426);
  for(const origin of [null,'https://foreign.example']) {
    const headers={Upgrade:'websocket'}; if(origin) headers.Origin=origin;
    assert.equal((await worker.fetch(new Request(url,{headers}),{})).status,403);
  }
});

test('free proof fails closed on unknown, future, stale, paid and other-worker receipts', () => {
  assert.ok(freeConfirmed(fresh));
  for (const proof of [null,{}, {...fresh,plan:'Paid'}, {...fresh,worker:'test'}, {...fresh,verified_at:'2020-01-01'}, {...fresh,verified_at:'2999-01-01'}]) assert.equal(freeConfirmed(proof),false);
});

for (const variant of ['A','B']) test(variant+' releases exactly the visible answer and preserves metadata', async () => {
  const socket=new Socket(), calls=[];
  let finish;
  const gate=new Promise(r=>{finish=r;});
  let models=0;
  bindVoiceSocket(socket,{limited:()=>false,async answer(_,voice){
    models++;voice.retrieved();voice.onText?.('I see you. More');
    await gate;
    return Response.json({text:'I see you. Here is more. [[x]]',sources:[{id:'x'}],waypoint_card:true});
  }},{async run(model,args){calls.push([model,args]);return new Response(Uint8Array.of(0,1,1,0)).body;}},fresh);
  socket.push({type:'ask',variant,id:1,body:{prompt:'Hi'}});await pause();
  assert.equal(calls.length,variant==='B'?1:0);
  finish();await pause();
  assert.ok(socket.frames.find(f=>f.type==='result').result.waypoint_card);
  socket.push({type:'visible',id:1,text:'I see you. Here is more.'});await pause();await pause();
  assert.equal(models,1);
  assert.deepEqual(calls.map(c=>c[1].text),['I see you.','Here is more.']);
  assert.ok(calls.every(c=>c[1].speaker==='andromeda'));
  assert.equal(socket.frames.filter(f=>f instanceof ArrayBuffer).length,2);
});

test('stop before first packet keeps text and suppresses late audio and device retries', async () => {
  const socket=new Socket();
  let deliver;
  const ai={run:()=>new Promise(r=>{deliver=r;})};
  bindVoiceSocket(socket,{limited:()=>false,async answer(_,voice){voice.onText?.('I see you. More');return Response.json({text:'I see you. More later.'});}},ai,fresh);
  socket.push({type:'ask',id:1,variant:'B',body:{prompt:'Hi'}});await pause();
  socket.push({type:'stop',id:1}); deliver(new Response(Uint8Array.of(0,0)).body);await pause();
  assert.ok(socket.frames.some(f=>f.type==='result'));
  assert.equal(socket.frames.some(f=>f instanceof ArrayBuffer || f.type==='device'), false);
});

test('quota uses device speech and refuses unapproved text and German answers', async () => {
  let calls=0;
  for (const [result,visible,expected] of [['I see you.','I see you.',true],['Ich bin hier.','Ich bin hier.',false],['I see you.','Read arbitrary content.',false]]) {
    const socket=new Socket();
    bindVoiceSocket(socket,{limited:()=>false,async answer(){return Response.json({text:result});}}, {async run(){calls++;throw Error('quota');}},fresh);
    socket.push({type:'ask',id:1,body:{prompt:'Hi'}}); await pause();
    socket.push({type:'visible',id:1,text:visible});await pause();
    assert.equal(socket.frames.some(f=>f.type==='device'),expected);
  }
  assert.equal(calls,1);
});

test('rate limit is applied to every new turn on an open connection', async () => {
  const socket=new Socket();let checks=0, models=0;
  bindVoiceSocket(socket,{limited:()=>++checks>1,async answer(){models++;return Response.json({text:'Hi.'});}});
  for(const id of [1,2]) {socket.push({type:'ask',id,body:{prompt:'Hi'}});await pause();}
  assert.equal(models,1);assert.equal(socket.frames.at(-1).status,429);
});

test('chunking releases ten complete words, then 10–20 words, then the short tail in order', async () => {
  const {nextWordChunk} = await import('../../../src/voice/speech-text.js');
  const first='I can tell you about the projects that Samuel built';
  const rest='and how they work for people in their everyday lives.';
  const tail='Ask me more.';
  const raw=first+' '+rest+' '+tail;
  assert.equal(nextWordChunk(first), '');
  assert.equal(nextWordChunk(first+' '), first);
  const second=nextWordChunk(first+' '+rest+' ',first);
  assert.equal(second,rest);
  assert.equal(nextWordChunk(raw,first+' '+second,true),tail);
  assert.equal(nextWordChunk('Ich bin hier und erzähle dir etwas über diese interessante Seite. '),'');
  assert.equal(nextWordChunk('A quick incomplete [[hidden source text. ',''),'');
  assert.equal(nextWordChunk('A short response.', '',true),'A short response.');
});

test('chunked streaming sends each visible word once and waits for result before tail', async () => {
  const socket=new Socket(), calls=[];
  let finish;
  const gate=new Promise(r=>finish=r);
  const first='I can tell you about the projects that Samuel built';
  const tail='and how they work.';
  bindVoiceSocket(socket,{limited:()=>false,async answer(_,voice){
    voice.onText(first+' ');await gate;return Response.json({text:first+' '+tail});
  }},{async run(_,args){calls.push(args.text);return new Response(Uint8Array.of(0,0)).body;}},fresh);
  socket.push({type:'ask',variant:'C',id:1,body:{prompt:'Hi'}});await pause();await pause();
  assert.deepEqual(calls,[first]);
  finish();await pause();
  socket.push({type:'visible',id:1,text:first+' '+tail});await pause();await pause();
  assert.deepEqual(calls,[first,tail]);
});

test('brief response never streams early', async () => {
  const socket=new Socket();let finish;
  const gate=new Promise(r=>finish=r),calls=[];
  bindVoiceSocket(socket,{limited:()=>false,async answer(_,voice){
    voice.onText('I can tell you about the projects that Samuel built ');await gate;return Response.json({text:'I can tell you about the projects.'});
  }},{async run(_,args){calls.push(args.text);return new Response(Uint8Array.of(0,0)).body;}},fresh);
  socket.push({type:'ask',variant:'C',brief:true,id:1,body:{prompt:'Hi'}});await pause();
  assert.equal(calls.length,0);finish();await pause();
  socket.push({type:'visible',id:1,text:'I can tell you about the projects.'});await pause();await pause();
  assert.deepEqual(calls,['I can tell you about the projects.']);
});

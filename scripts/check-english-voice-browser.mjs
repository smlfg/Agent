// Exercise the real composer and audio scheduling in isolated Chrome contexts.
// Only the transport and microphone recognition service are fixtures.
import assert from 'node:assert/strict';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = new URL(process.argv[2] || 'http://127.0.0.1:18487');
if (!['localhost','127.0.0.1','[::1]'].includes(root.hostname)) throw Error('Local preview required');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined,headless:true});
try {
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]) {
    const page=await browser.newPage({viewport});
    const errors=[], messages=[];
    let ws, posts=0, connections=0;
    page.on('pageerror',err=>errors.push(err.message));
    await page.addInitScript(()=>{
      window.SpeechRecognition=class {
        start(){this.onstart?.();} stop(){this.onend?.();}
        abort(){this.onend?.();}
      };
      window.testSpoken=[];
      Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices:()=>[{lang:'en-US',localService:false},{lang:'en-GB',localService:true}],
        speak(u){window.testSpoken.push([u.text,u.voice.lang]);u.onstart?.();u.onend?.();},cancel(){},
      }});
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
    });
    await page.route('**/api/agent',r=>{posts++;return r.fulfill({json:{text:'Here is a text answer.',provider:'fixture'}});});
    await page.routeWebSocket('**/api/agent/voice',s=>{
      connections++;ws=s;
      s.onMessage(raw=>{messages.push(JSON.parse(raw));});
    });
    await page.goto(new URL('/?voice-compare=B',root).href);
    await page.waitForFunction(()=>window.__agentfaehig?.voiceTimings);
    const input=page.locator('#composer-input');
    async function submit(text) { await input.fill(text);await input.press('Enter'); }
    const pause=ms=>new Promise(r=>setTimeout(r,ms));
    async function waitFor(fn) {
      for(let i=0;i<100;i++){ if(fn()) return; await pause(25); }
      throw Error('Expected socket event');
    }
    const frame=(id,type,fields={})=>ws.send(JSON.stringify({id,type,...fields}));
    const ask=async text=>{
      const count=messages.filter(m=>m.type==='ask').length;
      await submit(text);await waitFor(()=>messages.filter(m=>m.type==='ask').length>count);
      return messages.filter(m=>m.type==='ask').at(-1).id;
    };
    await submit('Text only');
    await waitFor(()=>posts===1);assert.equal(connections,0);
    await page.locator('#voice-output').click();await waitFor(()=>connections===1);
    let id=await ask('Stop before playback');
    await page.locator('#voice-stop').click();
    await waitFor(()=>messages.some(m=>m.id===id&&m.type==='stop'));
    frame(id,'device',{text:'This was cancelled.'});
    frame(id,'result',{result:{text:'This answer remains visible.',provider:'fixture'}});
    await page.waitForFunction(()=>document.querySelector('.pair-answer')?.textContent.includes('remains visible'));
    assert.equal(await page.evaluate(()=>window.testSpoken.length),0);

    const previous=await ask('First question');
    id=await ask('Second question');assert.ok(id>previous);
    frame(previous,'device',{text:'Stale audio.'});
    frame(id,'result',{result:{text:'I can help.',provider:'fixture'}});
    await waitFor(()=>messages.some(m=>m.id===id&&m.type==='visible'));
    frame(id,'device',{text:'I can help.',reason:'quota'}); frame(id,'end');
    await page.waitForFunction(()=>window.testSpoken.length===1);
    assert.deepEqual(await page.evaluate(()=>window.testSpoken),[['I can help.','en-GB']]);

    id=await ask('Mic interruption');
    await page.locator('#mic-toggle').click();
    await waitFor(()=>messages.some(m=>m.id===id&&m.type==='stop'));
    frame(id,'device',{text:'You interrupted.'});
    frame(id,'result',{result:{text:'English text still arrives.',provider:'fixture'}});
    assert.equal(await page.evaluate(()=>window.testSpoken.length),1);
    assert.equal(posts,1);assert.deepEqual(errors,[]);
    console.log(viewport.width+'px: silent default, opt-in, stop before audio, text continues, superseded turn, local fallback, mic interrupt OK');
    await page.close();
  }
} finally { await browser.close(); }

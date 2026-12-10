// Run against the local, real Worker. A trial receives a fresh browser context,
// identical settings and no previous conversation. See tech/ENGLISH-VOICE.md.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { parseArgs } from 'node:util';

const {values} = parseArgs({options:{
  url:{type:'string',default:'http://127.0.0.1:18487'}, out:{type:'string'},
  from:{type:'string',default:'1'}, to:{type:'string',default:'20'},
  variants:{type:'string',default:'AB'}, capture:{type:'string'}, loopback:{type:'string'}, probe:{type:'boolean',default:false},
}});
if (!values.out || (!values.loopback && !values.capture && !values.probe)) throw Error('Provide --out DIRECTORY and --capture HELPER, --loopback DEVICE, or --probe.');
const root = new URL(values.url);
if (!['localhost','127.0.0.1','[::1]'].includes(root.hostname)) throw Error('Use an isolated local preview.');
if (values.loopback && !/^(?:BlackHole|Loopback|Soundflower)[\w ()-]*$/i.test(values.loopback)) throw Error('Select a named output-loopback device; microphone inputs are excluded.');
const questions = [
  'Who built this site?', 'What can I do here?',
  'Explain HAI in two sentences.', 'Can I change how you look?',
  'What is the HAI MCP project?', 'How do I contact Samuel?',
  'What is the idea behind Agentfähig?', 'How do the eyes respond to me?',
  'What did Samuel build for train travelers?', 'What is the reMarkable tutor for?',
  'Tell me about GlasRoute.', 'Where can I read about HAI?',
  'Why does this page have eyes?', 'What is a human-agent interface?',
  'Describe one of Samuel’s tools.', 'Give me a short example of a visitor interaction.',
  'How does the website choose sources?', 'Can I stop an answer?',
  'What does the booking card do?', 'Summarize what makes this site different.',
];
const orders = {AB:['AB','BA'],AC:['AC','CA'],ABC:['ABC','CBA','ACB','BCA','CAB','BAC']};
if (!orders[values.variants]) throw Error('Use --variants AB, AC or ABC.');
const first=Number(values.from),last=Number(values.to);
if (!Number.isInteger(first)||!Number.isInteger(last)||first<1||last>20||last<first) throw Error('Invalid pair range');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const server=await chromium.launchServer({executablePath:process.env.CHROME_BIN || undefined,
  headless:!values.loopback && !values.capture,ignoreDefaultArgs:['--mute-audio']});
const browser=await chromium.connect(server.wsEndpoint());
await mkdir(values.out,{recursive:true});
try {
  for(let pair=first;pair<=last;pair++) {
    for(const variant of orders[values.variants][(pair-1)%orders[values.variants].length]) {
      const stem=join(values.out,String(pair).padStart(2,'0')+'-'+variant);
      try { await readFile(stem+'.json'); throw Error('A result already exists for '+stem); } catch(e) { if(e.code!=='ENOENT') throw e; }
      const page=await browser.newPage({viewport:{width:1280,height:800}});
      let recorder,closed,row;
      try {
        await page.goto(new URL('/?voice-compare='+variant,root).href);
        await page.waitForFunction(()=>window.__agentfaehig?.voiceTimings);
        await page.locator('#voice-output').click();
        await page.locator('#composer-input').fill(questions[pair-1]);
        if(values.capture) {
          recorder=spawn(values.capture,[String(server.process().pid),stem+'.wav'],{stdio:['pipe','pipe','inherit']});
          closed=once(recorder,'close');
          const ready=await Promise.race([once(recorder.stdout,'data').then(([chunk])=>String(chunk).includes('READY')),closed.then(()=>false)]);
          if(!ready) throw Error('Could not capture isolated test-browser output');
        }
        if(values.loopback) {
          recorder=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-n','-f','avfoundation','-i',':'+values.loopback,'-ar','48000','-ac','1',stem+'.wav'],{stdio:['pipe','ignore','inherit']});
          closed=once(recorder,'close');
          await new Promise(r=>setTimeout(r,1000));
          if(recorder.exitCode!==null) throw Error('Loopback capture failed');
        }
        if(values.loopback || values.capture) {
          await page.evaluate(async () => {
            const ctx=new AudioContext(); await ctx.resume();
            document.querySelector('#composer').addEventListener('submit',()=>{
              // The short high-frequency marker places submission in the same WAV as the voice.
              const tone=ctx.createOscillator(),gain=ctx.createGain();
              tone.frequency.value=3000; gain.gain.value=.12;
              tone.connect(gain).connect(ctx.destination); tone.start();tone.stop(ctx.currentTime+.035);
            },{once:true,capture:true});
          });
        }
        await page.locator('#composer-input').press('Enter');
        await page.waitForFunction(()=>window.__agentfaehig.voiceTimings.at(-1)?.outcome,{},{timeout:20000}).catch(()=>{});
        await page.waitForFunction(()=>document.querySelector('#voice-stop').hidden,{},{timeout:45000}).catch(()=>{});
        row=await page.evaluate(()=>({...window.__agentfaehig.voiceTimings.at(-1),text:document.querySelector('.pair-answer')?.textContent?.trim()}));
      } finally {
        if(recorder && recorder.exitCode===null) { recorder.stdin.end(values.capture?'stop\n':'q'); const [code]=await closed; if(code!==0) throw Error('Audio recorder did not finish cleanly'); }
        await page.close();
      }
      const record={pair,variant,question:questions[pair-1],physical_first_word_ms:null,...row};
      await writeFile(stem+'.json',JSON.stringify(record,null,2)+'\n',{flag:'wx'});
      console.log(pair,variant,record.provider||'-',record.source,record.outcome||'no-result',record.packet_ms??'-');
      if(record.source!=='andromeda' || record.outcome!=='answered') {
        process.exitCode=2;
        throw Error('Trial preserved. Check availability/quota before continuing.');
      }
    }
  }
} finally { await browser.close(); await server.close(); }

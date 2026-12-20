// Optional QA: synthetic data only. Set PLAYWRIGHT_MODULE to an installed playwright-core module.
import fs from 'node:fs';
import {ZipWriter,Uint8ArrayWriter,TextReader,Uint8ArrayReader} from '@zip.js/zip.js';
import {fakeExport} from '../src/dev/fakeExport.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const map=fakeExport({seed:41,previousYear:0.6,likes:500,dms:2000,threads:8,posts:9,stories:15});
const root=[...map.keys()][0].split('/')[0],image=fs.readFileSync(new URL('../public/demo/story1.jpg',import.meta.url));
const z=new ZipWriter(new Uint8ArrayWriter()),images=new Set();
for(const [path,value] of [...map]){
  const text=await value.text();await z.add(path,new TextReader(text),{useWebWorkers:false});
  for(const match of text.matchAll(/"uri":"([^"]+\.jpg)"/g)){
    const imagePath=root+'/'+match[1];if(images.has(imagePath))continue;images.add(imagePath);
    await z.add(imagePath,new Uint8ArrayReader(image),{useWebWorkers:false});
  }
}
const buffer=Buffer.from(await z.close());
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,acceptDownloads:true});
  // Exercise the download fallback; native OS share sheets require a physical device.
  await context.addInitScript(()=>{Object.defineProperty(navigator,'canShare',{value:()=>false});Object.defineProperty(navigator,'share',{value:undefined});});
  const page=await context.newPage(),errors=[],external=[];
  const url=process.env.TEST_URL||'https://emberwrap.tech/alltime/',origin=new URL(url).origin;
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(origin+'/')&&!/^(blob:|data:)/.test(r.url()))external.push(r.url());});
  await page.goto(url);await page.waitForSelector('#offline[data-ready=true]');await context.setOffline(true);
  await page.locator('#files').setInputFiles({name:'fictional-photos-all-time.zip',mimeType:'application/zip',buffer});
  await page.waitForSelector('#results:not([hidden])');await page.getByRole('button',{name:'Play animated Wrapped'}).tap();await page.waitForTimeout(1200);
  const ids=await page.evaluate(()=>window.__emberwrap.slides);console.log('MOBILE_CARDS',ids);
  for(let k=0;k<ids.length;k++){
    await page.evaluate(k=>window.__emberwrap.go(k),k);await page.waitForTimeout(900);
    const state=await page.locator('.slide').last().evaluate(e=>({bad:[...e.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),images:e.querySelectorAll('img').length,text:e.innerText}));
    if(state.bad.length)errors.push(ids[k]+': broken images');if(/NaN|undefined|Infinity/.test(state.text))errors.push(ids[k]+': invalid text');
    if(['cover','stories','posts'].includes(ids[k]))console.log('IMAGES',ids[k],state.images,state.bad.length);
  }
  console.log('RENDER_VIDEO_START');await page.locator('#video').tap();await page.waitForSelector('[data-make]',{timeout:10000});
  const wanted=['likes','year','posts','faces','music'];
  for(const pick of await page.locator('.reel-pick').all()){
    const id=await pick.getAttribute('data-id'),on=await pick.getAttribute('aria-pressed')==='true';if(on!==wanted.includes(id))await pick.tap();
  }
  await page.locator('[data-make]').tap();
  const progress=setInterval(async()=>{try{console.log('VIDEO_PROGRESS',await page.locator('.reel-pct').textContent({timeout:1000}));}catch{}},15000);
  try{await page.waitForSelector('.reel-video, [data-retry]',{timeout:300000});}finally{clearInterval(progress);}
  if(await page.locator('[data-retry]').count())throw new Error('Video render failed: '+await page.locator('.reel-dlg').innerText());
  await page.waitForFunction(()=>document.querySelector('.reel-video')?.readyState>=1,{timeout:30000});
  const metadata=await page.locator('.reel-video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration}));
  console.log('VIDEO_READY',metadata);
  const pending=page.waitForEvent('download');await page.locator('[data-save]').tap();const download=await pending;
  const output=process.env.VIDEO_OUTPUT||'/private/tmp/ember-mobile-alltime.mp4';await download.saveAs(output);
  console.log('VIDEO_SAVED',download.suggestedFilename(),fs.statSync(output).size);
  console.log('RESULT',{errors,external});
  if(errors.length||external.length||metadata.width!==1080||metadata.height!==1920)throw new Error('Mobile QA failed');
}finally{await browser.close();}

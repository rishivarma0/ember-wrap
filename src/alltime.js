import '@fontsource-variable/archivo/wdth.css';
import './style.css';
import './ember.css';
import './alltime.css';
import {zipSource,fileSource} from './ingest/source.js';
import {load} from './ingest/extract.js';
import {alltimeStats} from './alltimeStats.js';
import {prepareAlltimeStory} from './alltimeStory.js';
import {play as playAnimated} from './player.js';
const $=id=>document.getElementById(id),fmt=n=>Number(n||0).toLocaleString(),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
let report=null,cards=[],at=0,busy=false;
let animation=null,stopAnimation=null;
const date=t=>new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeZone:tz}).format(t);
Promise.all([import('@zip.js/zip.js'),import('html-to-image'),import('./reel.js'),import('mediabunny'),import('modern-screenshot'),document.fonts.load('900 32px "Archivo Variable"'),document.fonts.load('500 18px "Instrument Sans Variable"')]).then(()=>{$('offline').textContent='Offline ready — you can disable Wi-Fi/mobile data now, then choose your file. Keep this tab open.';$('offline').dataset.ready='true';}).catch(()=>{$('offline').textContent='Reconnect and reload to prepare offline ZIP tools.';});
const metrics=items=>'<div class="metrics">'+items.map(([n,label])=>`<div class="metric"><strong>${fmt(n)}</strong><span>${esc(label)}</span></div>`).join('')+'</div>';
const list=items=>items.length?items.map(x=>`<div class="row"><span>${esc(x.name)}</span><b>${fmt(x.count)}</b></div>`).join(''):'<p>No matching records in this export.</p>';
function render(r){
  const t=r.totals;
  $('intro').hidden=true;$('results').hidden=false;$('who').textContent=r.name||r.username||'Your Instagram history';$('range').textContent=`${date(r.first)} – ${date(r.last)} · ${r.years.length} recorded year${r.years.length===1?'':'s'} · ${fmt(r.spanDays)} calendar days in the observed span`;
  const max=Math.max(1,...r.timeline.map(x=>x.likes+x.dmTotal+x.saved+x.stories));
  cards=[
    ['Your full history',metrics([[t.likes,'likes'],[t.dmTotal,'messages'],[t.saved,'saved posts'],[t.stories,'stories posted']])+`<p>All dated records in the export, combined across ${r.years.length} recorded years. Missing years are not invented.</p>`],
    ['Every year together',r.timeline.map(y=>`<div class="year"><b>${y.year}</b><span>${fmt(y.likes+y.dmTotal+y.saved+y.stories)} moments</span></div><div class="bar" style="width:${Math.max(1,(y.likes+y.dmTotal+y.saved+y.stories)/max*100)}%"></div><p class="hint">${fmt(y.likes)} likes · ${fmt(y.dmTotal)} messages · ${fmt(y.stories)} stories · ${fmt(y.saved)} saves</p>`).join('')],
    ['Your inbox, across the years',metrics([[t.dmSent,'messages sent'],[t.dmReceived,'messages received'],[t.threads,'conversations'],[t.reelsSent+t.reelsReceived,'reels exchanged']])+`<p>${(t.dmTotal/r.spanDays).toFixed(1)} messages per calendar day across the observed span, including gaps. Export coverage may be incomplete.</p>`],
    ['The people who stayed',list(r.chats)+`<p>Ranked across all years together, not by adding yearly top-ten lists. Counts include messages from both sides.</p>`],
    ['Your emoji signature',list(r.emoji)+`<p>Emoji in your typed messages; system messages and attachment labels are excluded.</p>`],
    ['The words you came back to',list(r.words)+`<p>Common filler words and participants’ names are excluded. These are your words, calculated on this device.</p>`],
    ['Life on your feed',metrics([[t.posts,'posts'],[t.comments,'comments'],[t.musicSaved,'songs saved'],[t.searches,'search records']])+`<p>${fmt(r.followers)} follower records and ${fmt(r.following)} following records in the export snapshot. These are not historical growth totals.</p>`],
    ['Your busiest message days',list(r.busiestMessageDays)+`<p>Your peak messaging hour was ${String(r.hours.indexOf(Math.max(...r.hours))).padStart(2,'0')}:00 in ${esc(r.tz)}.</p>`],
    ['What Instagram kept',metrics([[t.storyViews,'story-view records'],[t.watched,'video-view records'],[t.adsSeen,'ad-view records'],[t.unfollowed,'unfollow records']])+`<p>Instagram may retain only recent windows of these logs. These are observed counts, never extrapolated lifetime totals.</p>`],
  ];
  if(r.firstMessage)cards.push(['The first recorded message you sent',`<p>${esc(date(r.firstMessage.t))}</p><blockquote>${esc(r.firstMessage.text)}</blockquote><p>Earliest typed message present in the export, not necessarily your first-ever Instagram message. Review private text before sharing.</p>`]);
  $('cards').innerHTML=cards.map(([title,body])=>`<article class="card"><h3>${esc(title)}</h3>${body}</article>`).join('');
}
async function processSource(source){
  $('status').textContent='Reading your export on this device…';
  const raw=await load(source,({step,done,total})=>{$('status').textContent=`Reading ${step}: ${fmt(done)} / ${fmt(total)}`;});
  stopAnimation?.();animation?.release();
  report=alltimeStats(raw,tz);animation=await prepareAlltimeStory(raw,report);render(report);$('status').textContent='Your animated all-time Wrapped is ready. Nothing was uploaded.';
}
async function run(getSource){if(busy)return;busy=true;for(const id of ['choose','folder','demo'])$(id).disabled=true;
  try{await processSource(await getSource());}catch(e){$('status').textContent=`Could not read this export: ${e.code==='html'?'Please request JSON format instead of HTML.':e.message||'Try a fresh Instagram JSON export.'}`;}
  finally{busy=false;for(const id of ['choose','folder','demo'])$(id).disabled=false;}
}
$('choose').onclick=()=>$('files').click();$('folder').onclick=()=>$('directory').click();
$('files').onchange=()=>{const files=[...$('files').files];$('files').value='';if(files.length)run(()=>zipSource(files));};
$('directory').onchange=()=>{const files=[...$('directory').files];$('directory').value='';if(files.length)run(()=>fileSource(files.map(file=>({path:file.webkitRelativePath||file.name,file}))));};
$('demo').onclick=()=>run(async()=>{
  const [{fakeExport},{makeSource}]=await Promise.all([import('./dev/fakeExport.js'),import('./ingest/source.js')]);
  return makeSource(fakeExport({seed:37,year:2026,previousYear:0.5,likes:400,threads:4,dms:2500,posts:10}),['fictional-demo']);
});
$('clear').onclick=()=>{stopAnimation?.();stopAnimation=null;animation?.release();animation=null;report=null;cards=[];$('cards').replaceChildren();$('who').textContent='';$('range').textContent='';$('status').textContent='';$('results').hidden=true;$('intro').hidden=false;};
$('play').onclick=()=>{
  if(!animation)return;
  $('player').hidden=false;document.documentElement.className='playing';
  stopAnimation?.();stopAnimation=playAnimated(animation.D,animation.slides,{onExit:()=>{stopAnimation?.();stopAnimation=null;$('player').hidden=true;document.documentElement.className='';}});
  $('stage').focus({preventScroll:true});
};
$('savejson').onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ember-wrap-all-time.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);};

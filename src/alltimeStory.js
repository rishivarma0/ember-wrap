import { summarize, attachMedia } from './ingest/extract.js';
import { derive, slides, esc, fmt } from './slides.js';

export function alltimeStoryData(raw, report) {
  const data=summarize(raw,{year:report.years.at(-1),tz:report.tz,allTime:true,start:report.first,end:report.last});
  data.annualTimeline=report.timeline;
  data.periodRange=`${report.years[0]}–${report.years.at(-1)}`;
  return data;
}

export async function prepareAlltimeStory(raw, report) {
  const source=alltimeStoryData(raw,report);
  // Keep totals for every post, but decode only the recent photo-card candidates.
  source.posts=source.posts.slice(-6);
  const release=await attachMedia(raw,source);
  const D=derive(source);
  D.first && (D.first.label+=`, ${source.firstMessage.year}`);
  // The shared ridge is a chronological year-by-year chart in this edition.
  D.yearlyRidge=report.timeline.map(y=>({m:String(y.year),likes:y.likes,dms:y.dmTotal,saved:y.saved,stories:y.stories,all:y.likes+y.dmTotal+y.saved+y.stories}));
  D.peakMonth=D.yearlyRidge.reduce((a,b)=>b.all>a.all?b:a,D.yearlyRidge[0]);
  const parts=t=>Object.fromEntries(new Intl.DateTimeFormat('en',{timeZone:report.tz,year:'numeric',month:'numeric'}).formatToParts(t).map(p=>[p.type,p.value]));
  const a=parts(report.first),b=parts(report.last);D.monthsCovered=(+b.year-+a.year)*12+(+b.month-+a.month)+1;
  const chosen=slides.filter(s=>s.id==='year' ? D.yearlyRidge.length>=2&&!!D.busiestDay : s.needs(D)).map(s=>({...s,html:data=>adapt(s,data)}));
  return {D,slides:chosen,release};
}

function adapt(s,D) {
  if(s.id==='year')return `<h2 class="h"><span class="reveal"><span>${esc(D.peakMonth.m)} was</span></span><span class="reveal"><span>your loudest year.</span></span></h2><div class="grow"><svg class="fill" data-chart="ridge" role="img" aria-label="Recorded likes, messages, saves and stories by year"></svg></div><p class="p" data-a>Your busiest recorded day: <span class="mark">${esc(D.busiestDay.date)}</span>. ${fmt(D.busiestDay.n)} actions. Counts reflect the export, including any missing history.</p>`;
  if(s.id==='audience')return `<h2 class="h"><span class="reveal"><span>The stories</span></span><span class="reveal"><span>you watched.</span></span></h2><div class="num" data-a><span data-count="${D.totals.storyViews}">${fmt(D.totals.storyViews)}</span></div><div class="grow"><canvas class="fill" data-scene="rings" aria-label="Recorded story views"></canvas></div><p class="p" data-a>Story-view records present in this export. Instagram may retain only a recent window; this is not an estimated lifetime total.</p>`;
  const template=document.createElement('template');template.innerHTML=s.html(D);
  if(s.id==='cover'){
    const y=template.content.querySelector('.cover-year');y.textContent='ALL TIME';y.classList.add('alltime-cover-label');
    template.content.querySelector('.cover-body .p').textContent=`${D.periodRange} · ${fmt(D.days)} calendar days in your recorded history. Every included year, together.`;
  }
  if(s.id==='first'){
    const h=template.content.querySelector('h2');h.textContent='Your first recorded message.';h.setAttribute('data-a','');
    const p=template.content.querySelector('.p');if(p)p.textContent=`Earliest typed message in this export. ${fmt(D.totals.dmSent-1)} more followed across your history.`;
  }
  if(s.id==='stories'){
    const p=template.content.querySelector('.p');if(p)p.textContent=`Stories posted across your recorded history. Month bars combine the same calendar month across years: ${D.storyPeak.month} had ${fmt(D.storyPeak.n)}.`;
  }
  if(s.id==='faces'){const k=template.content.querySelector('.k');if(k)k.textContent='Connections recorded across your history';}
  if(s.id==='summary'){
    template.content.querySelector('.pt-l h2 em').textContent='ALL TIME';
    template.content.querySelector('.sig').textContent='emberwrap.tech';
    const foot=template.content.querySelector('.foot span:last-child');if(foot)foot.textContent=D.periodRange;
  }
  // Change authored temporal copy without rewriting private messages or captions.
  for(const p of template.content.querySelectorAll('p,.k')){
    if(p.closest('figure,.bubble,.thread'))continue;
    const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;
    while((n=walker.nextNode()))n.textContent=n.textContent.replace(/this year/g,'in your recorded history').replace(/all year/g,'across your recorded history').replace(/your full year/g,'your recorded period').replace(/in 20\d\d/g,'across the recorded period').replace(/Your 20\d\d/g,'Your recorded history');
  }
  return template.innerHTML;
}

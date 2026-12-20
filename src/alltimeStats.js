import { summarize } from './ingest/extract.js';
import { emojiIn, emojiKey, wordsIn, SYSTEM_LINE } from './ingest/text.js';

const timestamp = x => {
  for (const v of [x?.timestamp_ms,x?.timestamp,x?.creation_timestamp,x?.string_list_data?.[0]?.timestamp,x?.media?.[0]?.creation_timestamp,...Object.values(x?.string_map_data || {}).map(v=>v?.timestamp)]) {
    if (Number.isFinite(v) && v > 0) return v > 1e11 ? v : v*1000;
  }
  return 0;
};
const top = (m,n=10) => [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,n).map(([name,count])=>({name,count}));
const add = (m,k) => m.set(k,(m.get(k)||0)+1);

export function alltimeStats(raw,tz='UTC') {
  const calendar = new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'});
  const yearOf = t => Number(calendar.formatToParts(t).find(p=>p.type==='year').value);
  const ys=new Set();let first=Infinity,last=0;
  const visit=t=>{if(t>0 && Number.isFinite(t) && t<=Date.now()+864e5){ys.add(yearOf(t));first=Math.min(first,t);last=Math.max(last,t);}};
  for(const [key,items] of Object.entries(raw)) if(Array.isArray(items)&&key!=='threads') for(const x of items)visit(timestamp(x));
  for(const th of raw.threads||[])for(const m of th.messages)visit(m.t);
  if(!ys.size)throw new Error('No dated activity was found. Choose a JSON Instagram export containing activity or messages.');
  const years=[...ys].sort((a,b)=>a-b);if(years.length>150)throw new Error('The export contains an unsupported date range.');
  const timeline=years.map(year=>{const d=summarize(raw,{year,tz});return {year,...d.totals};});
  const totals={};for(const y of timeline)for(const [key,value] of Object.entries(y))if(key!=='year'&&key!=='threads')totals[key]=(totals[key]||0)+value;
  const emoji=new Map(),words=new Map(),days=new Map(),hours=new Array(24).fill(0),skip=new Set();
  const hour=new Intl.DateTimeFormat('en',{timeZone:tz,hour:'numeric',hourCycle:'h23'});
  for(const th of raw.threads||[])for(const n of th.participants||[])for(const w of n.toLocaleLowerCase().split(/[^\p{L}]+/u))skip.add(w);
  const chats=[];let firstMessage=null;
  for(const th of raw.threads||[]){let sent=0,received=0;
    for(const m of th.messages){if(!m.t||m.t>Date.now()+864e5)continue;const mine=m.s===raw.me;mine?sent++:received++;add(days,calendar.format(m.t));hours[Number(hour.format(m.t))%24]++;
      if(mine&&m.c&&!SYSTEM_LINE.test(m.c)&&!(m.att&&/attachment|shared/i.test(m.c))){for(const e of emojiIn(m.c))add(emoji,emojiKey(e));for(const w of wordsIn(m.c,skip))add(words,w);if(!firstMessage||m.t<firstMessage.t)firstMessage={t:m.t,text:m.c.slice(0,200)};}
    }
    if(sent+received)chats.push({name:th.title||'Instagram user',count:sent+received,sent,received});
  }
  chats.sort((a,b)=>b.count-a.count);totals.threads=chats.length;
  // Calendar-day denominator across the observed span, including quiet gaps.
  const dayNumber=t=>{const p=Object.fromEntries(calendar.formatToParts(t).map(x=>[x.type,x.value]));return Date.UTC(+p.year,+p.month-1,+p.day)/864e5;};
  const spanDays=Math.max(1,dayNumber(last)-dayNumber(first)+1);
  return {username:raw.username||'',name:raw.fullName||'',tz,first,last,spanDays,years,timeline,totals,chats:chats.slice(0,10),emoji:top(emoji),words:top(words),busiestMessageDays:top(days,5),hours,firstMessage,followers:(raw.followers||[]).length,following:(raw.following||[]).length};
}

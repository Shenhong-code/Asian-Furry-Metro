'use strict';
const firstYear=2000,lastYear=2015,monthCount=(lastYear-firstYear+1)*12;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const pad=n=>String(n).padStart(2,'0');
const cutOff=()=>state.year+(state.month?'-'+pad(state.month):'');
const monthIndex=()=>12*(state.year-firstYear)+(state.month||12)-1;
// Count credited releases on the historical clock, independent of display and evidence filters.
const activityHistory=new WeakMap();
function inactiveAt(edges,nodes,year,month=0){
 const cutoff=year*12+(month||12)-1;
 let index=activityHistory.get(edges);
 if(!index||index.nodes!==nodes||index.length!==edges.length){
  const releases=new Map();
  for(const e of edges){
   if(e.kind!=='credit'||nodes[e.a]?.kind!=='credit'||nodes[e.b]?.kind!=='work'||
      !['direct','cross','secondary','seed'].includes(e.status))continue;
   const parts=/^(\d{4})(?:-(\d{2})(?:-\d{2})?)?$/.exec(e.date||nodes[e.b].date||'');
   if(!parts)continue;
   const y=Number(parts[1]),m=Number(parts[2]||12);
   if(y<firstYear||y>lastYear||m<1||m>12)continue;
   if(!releases.has(e.a))releases.set(e.a,new Set());
   releases.get(e.a).add(y*12+m-1)
  }
  index={nodes,length:edges.length,releases};activityHistory.set(edges,index)
 }
 if(index.cutoff!==cutoff){
  const hidden=new Set();
  for(const [id,dates] of index.releases){
   let last=-1;
   for(const date of dates)if(date<=cutoff&&date>last)last=date;
   if(last>=0&&cutoff-last>=120)hidden.add(id)
  }
  index.hidden=hidden;index.cutoff=cutoff
 }
 return index.hidden
}
function hiddenByActivity(){
 return hideDormant&&!adminView&&state.mode!=='unknown'?inactiveAt(D.edges,N,state.year,state.month):null
}
function dateFits(raw,mode=state.mode){
 if(mode==='unknown')return !raw;
 if(!raw)return false;
 let [yr,mo]=String(raw).split('-').map(Number);
 if(!yr||yr<firstYear||yr>lastYear)return false;
 let cumulative=mode==='until';
 if(yr!==state.year)return cumulative&&yr<state.year;
 if(!state.month)return true;
 if(!mo)return cumulative&&state.month===12;
 return cumulative?mo<=state.month:mo===state.month
}
function observation(e){
 if(/快照|观察|更新/.test(e.date_kind||'')&&dateFits(e.date,'year'))return true;
 return (e.refs||[]).some(k=>{
  let r=S[k];if(!r||r.status!=='fetched')return false;
  let cap=r.actual?.match(/\/web\/(\d{4})(\d{2})\d{8}/);
  return dateFits(cap?cap[1]+'-'+cap[2]:r.checked,'year')
 })
}
function span(zoom=state.timeZoom){
 const width=[16,96,48,24,12][zoom],max=zoom?monthCount-1:15;
 let value=zoom?monthIndex():state.year-firstYear;
 let start=0;
 if(zoom){
  let bias=zoom===4?0:Math.floor((width-12)/2);
  start=clamp(state.timeStart??((state.year-firstYear)*12-bias),0,max-width+1);
  if(value<start||value>start+width-1)start=clamp(value-Math.floor(width/2),0,max-width+1)
 }
 return {width,max,value,start,end:start+width-1}
}
function datePart(n,month=false,short=false){
 if(uiLanguage==='en')return month?new Intl.DateTimeFormat('en',{month:short?'short':'long'}).format(new Date(2000,n-1,1)):String(n);
 return (short?pad(n):n)+(uiLanguage.startsWith('zh')?' ':'')+T(month?'月':'年')
}
function tickFace(){
 let z=state.timeZoom,{width,max,value,start,end}=span(),pc=100*(value-start)/(width-1),html='';
 let avail=$('.railArea')?.clientWidth||Math.max(220,innerWidth-384);
 let interval=z?([0,12,6,3,1][z]):1;
 if(avail<640)interval*=2;
 if(avail<360)interval*=2;
 let ticks=[];
 for(let i=start;i<=end;i++){
  let mo=i%12,first=i===start,last=i===end;
  let top=z?mo===0:i%5===0,pos=100*(i-start)/(width-1);
  let yr=firstYear+(z?Math.floor(i/12):i);
  let major=!z||mo===0,show=first||last||i%interval===0;
  if(!first&&!last&&((end-i)*avail/(width-1)<46||(i-start)*avail/(width-1)<46))show=false;
  let name=z?(mo===0||first||last?(z===4?datePart(mo+1,true,true):yr+'.'+pad(mo+1)):datePart(mo+1,true,true)):yr;
  if(z&&z<3&&mo===0)name=yr;
  if(show)ticks.push({pos,txt:name});
  html+='<i class="tick '+(top?'long ':major?'primaryTick ':'')+(i===value?'at':'')+'" style="left:'+pos+'%">'+(show?'<span class="'+(first?'first':last?'last':'')+'">'+name+'</span>':'')+'</i>';
 }
 let cap=z?cutOff():datePart(state.year);
 return '<div class="stripe" style="--pct:'+pc+'%"><div class="elapsed"></div>'+html+'<div class="pinTime" title="'+cap+'"><i></i></div></div>'
}
function timeline(){
 let z=state.timeZoom,{max,value}=span(),text=state.mode==='unknown'?T('未注明'):state.year+(z?' · '+pad(state.month):'');
 let period=state.mode==='unknown'?T('日期未知'):({until:T('累计至'),year:z?T('当月新增'):T('当年新增'),seen:z?T('当月有据'):T('当年有据')})[state.mode];
 return '<footer class="timebar" aria-label="'+T('时间轴')+'"><div class="datebox">'+btn('play',timer?T('暂停播放'):T('播放时间轴'),timer?'pause':'play','icon')+
 '<button class="stamp" data-act="date" title="'+T('选择年月与观察方式')+'"><small>'+period+' '+ico('down',13)+'</small><strong class="year">'+text+'</strong></button></div>'+
 '<div class="railArea" id="year" role="slider" tabindex="0" aria-label="'+T(z?T('选择月份'):T('选择年份'))+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+value+'" aria-valuetext="'+cutOff()+'" title="'+T('拖动选择时间，滚轮缩放')+'">'+tickFace()+'</div>'+
 '<div class="timeTools"><div class="zoomset">'+btn('tminus',T('缩小时间轴'),'minus','icon')+'<button class="timeScale" title="'+T('切换年月刻度')+'" data-act="timeScale">'+T(['年',T('8 年'),T('4 年'),T('2 年'),'月'][z])+'</button>'+btn('tplus',T('放大时间轴'),'add','icon')+'</div></div></footer>'
}
function applyTime(value,z=state.timeZoom,mode=state.mode,forceStart,skipMap=false){
 let prev=span(),max=z?monthCount-1:15;
 value=clamp(Math.round(value),0,max);
 state.year=firstYear+(z?Math.floor(value/12):value);
 state.month=z?value%12+1:0;
 state.mode=mode;state.timeZoom=z;
 if(!z)state.timeStart=0;
 else if(forceStart!=null)state.timeStart=clamp(forceStart,0,max-span().width+1);
 else if(value<prev.start||value>prev.end)state.timeStart=clamp(value<prev.start?value:value-prev.width+1,0,max-prev.width+1);
 if(!skipMap)redrawTime()
}
function redrawTime(){
 if(state.page!=='net')return;
 let old=$('.timebar');if(!old)return;
 let focused=document.activeElement===old.querySelector('#year');
 old.outerHTML=timeline();
 bindClock();
 if(focused)$('#year').focus({preventScroll:true});
 if(!sheetOpen()&&!state.pair.length&&!state.path.length){
  let g=filteredGraph(),es=g.edges,exists=i=>g.graph.has(i);
  if(!exists(state.focus)&&es.length){
   state.focus=[state.preferred,'n3','n331','audie','fox','n344','aero','aur','n351'].find(exists)||es[0].a;state.anchor='';
  }else if(state.preferred&&exists(state.preferred)&&state.preferred!==state.focus){
   state.focus=state.preferred;state.anchor=''
  }
 }
 updateCanvas(true)
}
function zoomTime(inc,ratio){
 let z=clamp(state.timeZoom+inc,0,4);
 if(z===state.timeZoom)return;
 pause();
 let now=span(),pos=ratio??((now.value-now.start)/(now.width-1)),value=z?monthIndex():state.year-firstYear;
 let point=ratio==null?value:state.timeZoom===0?Math.round(15*pos)*12+11:Math.round(now.start+(now.width-1)*pos);
 let extent=span(z).width;
 let start=z===4?Math.floor(value/12)*12:clamp(Math.round(point-(extent-1)*pos),value-extent+1,value);
 applyTime(value,z,state.mode,start)
}
function stepClock(by){
 let t=span(),next=t.value+by;
 applyTime(next,state.timeZoom,state.mode==='unknown'?'until':state.mode)
}
function bindClock(){
 let r=$('#year');if(!r)return;
 r.innerHTML=tickFace();
 $('[data-act=tminus]').disabled=state.timeZoom===0;
 $('[data-act=tplus]').disabled=state.timeZoom===4;
 let ratio=e=>{let box=r.getBoundingClientRect();return clamp((e.clientX-box.left)/box.width,0,1)};
 r.onwheel=e=>{e.preventDefault();if(Math.abs(e.deltaY)<1)return;
  if(e.shiftKey){stepClock(e.deltaY>0?1:-1);return}
  zoomTime(e.deltaY>0?-1:1,ratio(e))
 };
 r.onkeydown=e=>{
  const n=e.key==='Home'?-1000:e.key==='End'?1000:['ArrowLeft','ArrowDown'].includes(e.key)?-1:['ArrowRight','ArrowUp'].includes(e.key)?1:0;
  if(n||['+','=','-'].includes(e.key)){e.preventDefault();pause();commit();n?stepClock(n):zoomTime(e.key==='-'?-1:1)}
 };
 r.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();pause();commit();
  let rect=r.getBoundingClientRect(),original=span(),z=state.timeZoom;
  let end=false,raf,client=e.clientX;
  let scrub=()=>{
   if(end||state.page!=='net')return;
   let frac=clamp((client-rect.left)/rect.width,0,1);
   let v=Math.round(original.start+frac*(original.width-1));
   if(v!==span().value||state.mode==='unknown')applyTime(v,z,state.mode==='unknown'?'until':state.mode,original.start)
  };
  function move(x){if(x.pointerId!==e.pointerId)return;client=x.clientX;cancelAnimationFrame(raf);raf=requestAnimationFrame(scrub)}
  function done(x){
   if(x.pointerId!==e.pointerId)return;
   if(x.type!=='pointercancel'){client=x.clientX;scrub()}
   end=true;window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',done);window.removeEventListener('pointercancel',done);
   $('#year')?.focus({preventScroll:true})
  }
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',done);window.addEventListener('pointercancel',done);scrub()
 }
}
function openDate(){
 let list=(a,b,post)=>Array.from({length:b-a+1},(_,i)=>[i+a,datePart(i+a,post===' '+T('月')+'')]);
 let missing=D.edges.filter(e=>e.date===String(state.year)&&nodeAllowed(N[e.a])&&nodeAllowed(N[e.b]));
 modal(T('时间与精度'),'<div class="row dateselect"><div><label for="yr">'+T('观察年份')+'</label>'+select('yr',state.year,list(firstYear,lastYear,' '+T('年')+''))+'</div><div><label for="mo">'+T('月份')+'</label>'+select('mo',state.month,[[0,T('全年')],...list(1,12,' '+T('月')+'')])+'</div></div><label for="time">'+T('时间范围')+'</label>'+select('time',state.mode,[['until',T('截至所选时点')],['year',T('所选年或月新增')],['seen',T('所选年或月有观察记录')],['unknown',T('日期未知')]])+
 '<p class="hint">'+T('滚轮或加减键缩放刻度，拖动标记选时间。方向键逐格移动。只记年份的资料列入全年，查单月时单独保留。')+'</p>'+
 (missing.length?'<details><summary>'+T('{0} 年 · 月份待考的关系 {1} 条',state.year,missing.length)+'</summary>'+missing.map(e=>entry(e.a,e.b,[e])).join('')+'</details>':'')+
 '<div class="row space">'+btn('applyDate',T('确定'),'','btn primary')+'</div>')
}
function setDate(){
 let y=+$('#yr').value,m=+$('#mo').value,mode=$('#time').value;
 commit();closeModal();applyTime(m?(y-firstYear)*12+m-1:y-firstYear,m?4:0,mode,(y-firstYear)*12)
}
function pause(){
 if(!timer)return;clearInterval(timer);timer=null;
 let button=$('[data-act=play]');if(button)button.outerHTML=btn('play',T('播放时间轴'),'play','icon')
}
function play(){
 if(timer){pause();return}
 commit();
 if(span().value===span().max||state.mode==='unknown')applyTime(0,state.timeZoom,'until',0);
 timer=setInterval(()=>{
  let t=span();if(t.value+1>=t.max)pause();
  stepClock(1)
 },state.timeZoom?650:1250);
 let button=$('[data-act=play]');if(button)button.outerHTML=btn('play',T('暂停播放'),'pause','icon')
}

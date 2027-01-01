'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safe=u=>/^https?:\/\/[^\s<>"]+$/i.test(u||'')?esc(u):'';
const out=(u,t)=>safe(u)?'<a href="'+safe(u)+'" target="_blank" rel="noreferrer noopener">'+esc(t)+' ↗</a>':esc(t);
const imageFile=a=>esc(a.file)+(a.sha?'?v='+esc(a.sha):'');
const dico=rows=>Object.fromEntries(rows.map(x=>[x.id,x]));
const glyphs={random:'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.4-1.8 4.7-3.5M14 9.5C15.3 7.7 16.5 6 18 6h3m-3-3 3 3-3 3',search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',net:'M7 6h10M6 8l5 9m7-9-5 9M8 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M14.5 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',route:'M5 5h8l6 6v8M3 3h4v4H3zM17 17h4v4h-4zM11 3v4',career:'M3 17h5l9-9h4M3 7h5l9 10h4M3 12h18',list:'M4 5h1m3 0h12M4 12h1m3 0h12M4 19h1m3 0h12',filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',back:'M19 12H4m6-6-6 6 6 6',close:'M5 5l14 14M19 5 5 19',more:'M4 12h.2M12 12h.2M20 12h.2',pin:'M9 3h6l1 7 3 4H5l3-4zM12 14v7',add:'M12 4v16M4 12h16',minus:'M4 12h16',play:'M7 4l12 8-12 8z',pause:'M8 5v14M16 5v14',save:'M6 4h12v17l-6-5-6 5z',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',path:'M5 5h11a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h11M3 3h4v4H3zM17 17h4v4h-4z',forward:'M4 12h16m-6-6 6 6-6 6',book:'M12 6C8 3 4 4 3 4v14c4-1 6 0 9 2 3-2 6-3 9-2V4c-4-1-6 0-9 2v14'};
function ico(k,size=17){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.5:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[k]+'"/></svg>'}
function btn(act,t,g='',cl='btn',beta=false){
 t=T(t);
 const label=esc(t+(beta?' Beta':''));
 return '<button data-act="'+act+'" class="'+cl+'" title="'+label+'" aria-label="'+label+'">'+(g?ico(g):'')+
  (cl==='icon'?'':'<span>'+esc(t)+'</span>')+(beta?'<small class="betaFlag">Beta</small>':'')+'</button>'
}
function seg(key,val,opts){
 return '<div class="seg">'+opts.map(([id,t,g])=>{
  const beta=key==='view'&&id==='metro';
  return '<button data-'+key+'="'+id+'" class="'+(val===id?'on':'')+'" aria-pressed="'+(val===id)+'">'+(g?ico(g,16):'')+
   '<span>'+esc(T(t))+'</span>'+(beta?'<small class="betaFlag">Beta</small>':'')+'</button>'
 }).join('')+'</div>'
}
function select(id,val,opts){return '<select aria-label="'+esc(T(opts[0][1]))+'" id="'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'" '+(v===val?'selected':'')+'>'+esc(T(t))+'</option>').join('')+'</select>'}
const kind=k=>T(({credit:'署名',circle:'社团',work:'作品',event:'场次',site:'站点',world:'世界观',series:'系列',page:'网页'})[k]||k);
const status=k=>T(({direct:'原页直载',cross:'跨页互证',seed:'种子待复核',secondary:'二手线索',candidate:'候选',unknown:'暂未找到',conflict:'有冲突',rejected:'已否定'})[k]||k);
const strength=s=>'<span class="tag '+(['direct','cross'].includes(s)?'':s==='seed'?'dimtag':'warm')+'">'+status(s)+'</span>';
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s·・\-～。_]/g,'');
const rawTitle=i=>N[i]?.label||i;
const translated=i=>language!=='original'&&localNames[i]&&localNames[i]!==rawTitle(i);
const title=i=>translated(i)?localNames[i]:rawTitle(i);
const isNsfw=i=>N[i]?.age==='成人指定'||N[i]?.adult===true;
const nsfw=i=>markedNsfw(i)?'<span class="nsfw" aria-label="'+T('成人分级书目')+'">NSFW</span>':['AGE 15+','15岁以上'].includes(N[i]?.age)?'<span class="age15">15+</span>':N[i]?.age==='12岁以上'?'<span class="age15">12+</span>':'';
const altTitle=i=>translated(i)?'<div class="titleOriginal">'+(N[i].kind==='credit'?T('原署名'):T('原题'))+'　'+esc(rawTitle(i))+'</div>':'';
const artistNames=i=>[...new Set([rawTitle(i),localNames[i]].filter(Boolean))].join(' · ');
function nameDetails(i){
 const entry=D.nameNotes?.[i];
 if(!entry)return;
 const method=entry.method==='保留'?T('保留原署名'):entry.method==='原字'?T('沿用原字'):''+T('建议译名')+' · '+entry.method;
 modal(T('署名对照'),'<div class="nameProof"><span class="eyebrow">'+esc(method)+'</span><h3>'+esc(localNames[i])+'</h3><p lang="ja">'+esc(entry.original)+'</p><p>'+esc(T(entry.note))+'</p></div><h3>'+T('原署名出处')+'</h3>'+src(entry.ref,true))
}
const goLink=(i,t,cl='routepill')=>'<button class="'+cl+'" data-go="'+esc(i)+'">'+nsfw(i)+esc(t||title(i))+'</button>';
Object.assign(glyphs,{
 target:'M12 1v5m0 12v5M1 12h5m12 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 metro:'M3 6h5l6 6h7M3 18h5l6-6M7 6a2 2 0 1 0-4 0 2 2 0 0 0 4 0m0 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0m14-6a2 2 0 1 0-4 0 2 2 0 0 0 4 0',
 down:'M6 9l6 6 6-6',auto:'M3 6h18M7 12l5 5 5-5M4 21h16',flip:'M3 5h7l3 2h8v13h-8l-3-2H3zM12 7v12M6 10h3M6 13h2',
 fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',fold:'M6 4v16m12-16v16M2 12l4-4m-4 4 4 4m16-4-4-4m4 4-4 4M2 12h20',
 unpin:'M4 4l16 16M8 4h9l-1 8 3 3h-4M9 9l-3 6h6v6'
});
let D,N,E,S,P,searchIndex,model,visible=[],archive,mapProofs=[],timer,toastTimer,historyStack=[],resizeTimer;
const adminView=false;
const initial={anchor:'',page:'net',focus:'n3',preferred:'n3',card:false,view:'net',year:2015,month:0,timeZoom:0,timeStart:0,mode:'until',strength:'browse',minRelation:2,core:false,adult:true,occasions:false,candidates:false,pins:[],excluded:[],path:[],pair:[],via:'credits',expand:false,story:0,shelf:'refs',q:'',limit:32};
let state=structuredClone(initial),autoClock=false;
let hideDormant=!adminView&&preference('atlas-hide-dormant','0')==='1';
let showEdge=preference('atlas-show-edge','0')==='1';
const edgeHidden=id=>!adminView&&!showEdge&&isEdgeCreator(id);
try{autoClock=localStorage.getItem('atlas-clock-auto')==='1'}catch{}
function nodeAllowed(n){
 return !!n&&!edgeHidden(n.id)&&!state.excluded.includes(n.id)&&(state.adult||!isNsfw(n.id))&&(!state.core||n.scope!=='related')
}
function passes(e,profile=false){
 if(!nodeAllowed(N[e.a])||!nodeAllowed(N[e.b])||((e.kind==='bookmark'||e.work&&N[e.work])&&!nodeAllowed(N[e.work])))return false;
 if(['rejected','unknown','conflict'].includes(e.status))return false;
 if(e.status==='candidate'&&!state.candidates)return false;
 if(state.strength==='strict'&&e.status!=='direct')return false;
 if(state.strength==='checked'&&!['direct','cross','candidate'].includes(e.status))return false;
 if(profile&&state.mode!=='unknown')return dateFits(e.date,'until');
 if(state.mode==='seen')return observation(e);
 return dateFits(e.date)
}
function allowed(id){return nodeAllowed(N[id])&&(!N[id].date||within(N[id].date))}
function hasStart(id){
 return state.mode==='until'&&state.strength==='browse'&&!!D.artistStarts?.[id]&&isArtist(id)&&nodeAllowed(N[id])&&within(D.artistStarts[id])
}
function filteredGraph(){
 const hidden=hiddenByActivity();
 const g=graphOf(D.edges.filter(e=>(!hidden||(!hidden.has(e.a)&&!hidden.has(e.b)))&&passes(e)));
 // A dated, reviewed signature can stand alone after its last visible work is filtered out.
 if(state.mode==='until' && state.strength==='browse'){
  for(const id of Object.keys(D.artistStarts||{})){
   if(!hidden?.has(id)&&!g.graph.has(id)&&hasStart(id))g.graph.set(id,new Map())
  }
 }
 if(adminView&&state.view==='net'&&window.atlasReview?.filterGraph)return window.atlasReview.filterGraph(g);
 return g
}
function chooseArtist(g,previous='',area='all'){
 const ids=[];
 for(const id of g.graph.keys()){
  if(isArtist(id)&&nodeAllowed(N[id])&&(area==='all'||areaFor(id)===area))ids.push(id)
 }
 if(ids.length<2)return ids[0];
 const index=ids.indexOf(previous);
 if(index>=0){ids[index]=ids.at(-1);ids.pop()}
 return ids[Math.floor(Math.random()*ids.length)]
}
function rememberDraw(id){
 if(!adminView)try{sessionStorage.setItem('atlas-last-draw',id)}catch{}
}
function startMap(area=''){
 state=structuredClone(initial);
 let previous='';
 if(!area)try{previous=sessionStorage.getItem('atlas-last-draw')||''}catch{}
 const g=filteredGraph();
 const englishHome=!area&&uiLanguage==='en'&&g.graph.has('n3')&&isArtist('n3')&&nodeAllowed(N.n3);
 const id=englishHome?'n3':chooseArtist(g,previous,area||'all');
 if(id){
  state.focus=state.preferred=id;
  if(!area)rememberDraw(id)
 }
}
function shuffleArtist(){
 const current=model.social?model.root:state.focus;
 const id=chooseArtist(model.g,current);
 if(!id)return toast(T('当前时间和筛选条件下暂无创作者'));
 if(id===current&&state.focus===id){recenter();return toast(T('当前范围内只有这一位创作者'))}
 rememberDraw(id);
 sheetStack=[];sheetMode='front';sheetCat='全部';
 change({anchor:'',focus:id,preferred:id,card:false,path:[],pair:[]});
 if(model.metro)recenter(false);
 $('[data-act=random]')?.focus({preventScroll:true})
}
function compute(){
 let g=filteredGraph(),path=[],why='';
 if(!adminView&&!showEdge){
  // Preferences also apply to deep links, saved paths and the Back button.
  if(edgeHidden(state.focus)){
   if(sheetOpen())closeSheet();
   state.card=false;sheetStack=[];sheetMode='front';sheetCat='全部';
   state.focus=state.preferred=[state.anchor,initial.focus].find(id=>g.graph.has(id)&&isArtist(id))||chooseArtist(g)||initial.focus;
   state.anchor=''
  }
  if(edgeHidden(state.anchor))state.anchor='';
  if(edgeHidden(state.preferred))state.preferred=state.focus;
  if(state.path.some(edgeHidden)||state.pair.some(edgeHidden)){state.path=[];state.pair=[]}
  sheetStack=sheetStack.filter(t=>!edgeHidden(t.id))
 }
 visible=g.edges;
 if(state.pair.length){
  let [a,b]=state.pair;
  // Shared-credit routes must project to actual person-to-person links.
  const people=state.via==='credits'&&isArtist(a)&&isArtist(b);
  const eligible=people?visible.filter(e=>e.kind==='credit'&&isArtist(e.a)&&N[e.b]?.kind==='work'):visible;
  const routes=displayPreferences.links?eligible:eligible.filter(e=>!adultConnection(e));
  path=shortest(routes,a,b,state.via);
  if(path.length&&state.strength!=='strict'){
   let direct=shortest(routes.filter(e=>e.status==='direct'),a,b,state.via);
   if(direct.length===path.length)path=direct
  }
  if(!path.length)why=!displayPreferences.links&&shortest(eligible,a,b,state.via).length?
   T('这条路线经过已隐藏的 NSFW 连线。可在「筛选与显示」中打开。'):T('所选时点与筛选条件下，两个节点之间没有相通的记录。');
 }else if(state.path.length){
  if(connected(visible,state.path))path=state.path;
  else why=T('所选时点尚未连通整条路线。')
 }
 let base=state.anchor&&g.degree(state.anchor)?state.anchor:state.focus;
 if(hiddenByActivity()?.has(base)){
  const alternative=artistOf(g,base);
  if(alternative)base=alternative
 }
 if(!why&&state.view==='metro'&&!g.degree(base)&&!path.length)why=T('这个时点暂未见相关记录');
 let draw=state.view==='metro'?metro:network;
 let m=state.view==='metro'?draw(g,base,state.expand,path):draw(g,base,state.expand,state.pins,path);
 if(m.metro&&!m.points.has(state.focus)&&g.degree(state.focus)&&!path.length&&base!==state.focus){
  state.anchor='';m=state.view==='metro'?metro(g,state.focus,state.expand,[]):network(g,state.focus,state.expand,state.pins,[])
 }
 if(m.social&&!m.points.size&&!why)why="这个时点还没有可画出的创作者";
 m.why=why;
 m.route=path;
 m.stations=path.filter(isArtist);
 if(m.stations.length<2)m.stations=m.path;
 for(const [i,id] of m.stations.entries()){
  const p=m.points.get(id);if(p){p.stepNumber=i+1;p.onPath=true}
 }
 return m
}
function commit(save=true){
 if(save){if(historyStack.length>=50)historyStack.shift();historyStack.push(structuredClone(state))}
}
function closeModal(){if($('#modal').open)$('#modal').close()}
function change(x,back=true){
 closeModal();commit(back);pause();
 Object.assign(state,x);
 if('page'in x&&x.page!=='net')state.card=false;
 render()
}
function go(id,keep=false){
 if(!N[id]||!nodeAllowed(N[id]))return toast(T('该对象在筛选范围以外'));
 if(keep&&state.page==='net')return showSheet(id);
 if(sheetOpen())return showSheet(id);
 let samePlace=state.page==='net'&&board?.nodes.has(id);
 if(samePlace){showSheet(id);return}
 commit();
 let rows=D.edges.filter(e=>(e.a===id||e.b===id)&&nodeAllowed(N[e.a])&&nodeAllowed(N[e.b]));
 if(!rows.some(e=>passes(e))){
  let first=rows.map(e=>e.date).filter(Boolean).sort()[0];
  if(first){state.year=clamp(+first.slice(0,4),firstYear,lastYear);state.month=0;state.timeZoom=0;state.mode='until'}
  else if(rows.length)state.mode='unknown'
 }
 state.focus=state.preferred=id;state.page='net';state.path=[];state.pair=[];state.anchor='';state.card=true;
 sheetStack=[];sheetMode='front';sheetCat='全部';closeModal();render()
}

function toast(t){t=T(t);clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').style.display='block';toastTimer=setTimeout(()=>$('#toast').style.display='none',3000)}
function modal(t,body){
 t=T(t);
 const d=$('#modal');d.innerHTML='<div class="dialogtop between"><h2>'+esc(t)+'</h2>'+btn('close',T('关闭'),'close','icon')+'</div><div class="dialogbody">'+body+'</div>';if(!d.open)d.showModal();d.scrollTop=0;
}
function recordRefs(row){
 return [row.ref,...(row.refs||[])].filter(Boolean)
}
function src(k,full=false){
 let r=S[k];if(!r)return '';
 const a=r.actual||r.url||'';
 if(r.status==='manual'&&!a){
  const loc=r.loc;
  return '<div class="proof paperSource"><div class="eyebrow">'+T('纸本文献')+' · '+esc(k)+'</div><p>'+esc(r.title||r.id)+'</p>'+
   (loc?'<small>'+esc(T(loc))+'</small>':'')+'</div>'
 }
 const cap=a.match(/\/web\/(\d{14})\w*\/(.+)$/),asked=(r.url||'').match(/\/web\/(\d{14})/);
 let name=(r.title||r.id).replace(/\s+/g,' ').slice(0,105);
 const manual=r.status==='manual';
 const statusText=manual?T('人工核实'):r.status==='fetched'?T('已取页'):T('未取到');
 const info=r.loc?T(r.loc):manual?(k.startsWith('jp12-face-')?T('已核对个人账号与头像'):T('详见核查记录')):([r.http||T('连接失败'),r.encoding].filter(Boolean).join(' · '));
 return '<div class="proof"><div class="eyebrow">'+esc(k)+' · '+statusText+'</div><p>'+out(a,name)+'</p><small>'+esc(info)+'</small>'+
 (cap?'<p class="hint">'+T('请求')+' '+esc(asked?.[1])+' → '+T('实际')+' '+esc(cap[1])+' UTC<br>'+T('原址')+' '+esc(cap[2])+'</p>':'')+
 (full&&(!manual||r.reason||r.sha)?'<details><summary>'+T('核查记录')+'</summary><small>'+(manual?'':(''+T('请求')+' '+esc(r.url)+'<br>'+T('响应')+' '+esc(a)+'<br>'))+esc(r.reason||(r.sha?'SHA-256 '+r.sha:''))+'</small></details>':'')+'</div>';
}
function proof(es,info=''){
 let refs=new Set(),extras=new Set();
 let body=es.map(e=>{
  const keys=recordRefs(e);
  const history=(e.history||[]).filter(v=>within(v.date)).map(v=>{
   keys.push(...recordRefs(v));
   return '<p class="hint"><time>'+dateText(v.date)+'</time>　'+esc(v.signature)+' · '+esc(T(v.label))+' <button class="inlineRef" data-src="'+esc(v.ref)+'">'+T('出处')+' ↗</button></p>'
  }).join('');
  keys.forEach(k=>refs.add(k));
  for(let u of [e.source,e.other])if(u&&!keys.some(k=>S[k]?.url===u||S[k]?.actual===u))extras.add(u);
  return '<div class="block"><div class="row">'+strength(e.status)+' <span class="tagline">'+esc(e.id)+'</span></div><div class="routebar">'+goLink(e.a)+' → '+goLink(e.b)+'</div><h3>'+esc(T(e.label))+'</h3><p class="hint">'+(e.signature?esc(signatureHeading(e))+' '+esc(e.signature)+'　':'')+esc(e.date||T('日期待查'))+' '+esc(T(e.date_kind||''))+'</p><p>'+esc(T(e.loc||e.evidence||'原始种子制作记录，待回页复核'))+'</p>'+history+'<small>'+esc(e.context||'')+'</small></div>'
 }).join('');
 modal(T('关系依据'),(info?'<div class="lead">'+esc(info)+'</div>':'')+body+'<h3>'+T('查阅出处')+'</h3>'+[...refs].map(k=>src(k,true)).join('')+[...extras].map(u=>'<p class="space">'+out(u,u)+'</p>').join(''));
}
function getSearch(q,cap=50){
 const s=norm(q);
 const score=x=>!s?0:x.name===s||x.cn===s?3:x.aliases.includes(s)?2:x.name.includes(s)||x.cn.includes(s)?1:0;
 return searchIndex.filter(x=>x.text.includes(s)&&nodeAllowed(N[x.id])).sort((a,b)=>score(b)-score(a)||b.rank-a.rank).slice(0,cap)
}
function search(q){
 let list=getSearch(q);$('#hits').hidden=false;
 $('#hits').innerHTML='<div class="hint" style="padding:3px 10px">'+(q?T('搜索档案 · 只列观察期内的记录'):T('常用入口'))+'</div>'+(list.map(x=>{let n=N[x.id];return '<button class="hit" data-go="'+esc(n.id)+'">'+shape(n.kind)+'　'+nsfw(n.id)+esc(title(n.id))+altTitle(n.id)+'<small>'+kind(n.kind)+'　'+esc(T(n.media)||(x.context?briefTitle(x.context,20):''))+' · '+esc(n.id)+'</small></button>'}).join('')||'<p class="empty">'+T('未找到匹配项')+'</p>')
}
// A link or a mention may quote the other person. Only work credits carry bylines.
function isWorkByline(e,id){
 return e.a===id&&N[e.b]?.kind==='work'&&
  ((e.kind==='credit'&&N[id]?.kind==='credit')||(e.kind==='circle'&&N[id]?.kind==='circle'))
}
function signatureHeading(e){
 if(isWorkByline(e,e.a))return T('原署名');
 if(e.kind==='link')return T('友链原文');
 if(e.kind==='public_remark')return T('提及原文');
 return T('原文写法')
}
function buildIndex(){
 const byId=new Map(D.nodes.map(n=>[n.id,[]]));
 for(const e of D.edges){
  byId.get(e.a)?.push(e);
  if(e.a!==e.b)byId.get(e.b)?.push(e)
 }
 searchIndex=D.nodes.map(n=>{
  const es=byId.get(n.id);
  const sample=n.kind==='credit'&&es.find(e=>e.kind==='credit'&&e.a===n.id&&!isNsfw(e.b));
  const aliases=[...suggestedNames(n.id),...(n.aliases||[]),...(P[n.id]?.aliases||[])].map(norm);
  const terms=[n.label,D.regions?.[n.id]?.region,D.regions?.[n.id]?.cluster==='cn'?'中国':'',T(D.regions?.[n.id]?.region),localNames[n.id],n.id,n.date,n.media,T(n.media),n.catalog_id,aliases,n.original,
    ...(P[n.id]?.fields||[]).flatMap(f=>[f.site,f.domain]),
    ...es.filter(e=>e.a===n.id).map(e=>isWorkByline(e,n.id)?[e.signature,e.body_signature,e.tag_signature,e.date]:e.date)];
  return {id:n.id,context:sample?.b,name:norm(n.label),cn:norm(localNames[n.id]),aliases,rank:es.length+(P[n.id]?40:0),text:norm(terms.flat(3).join('|'))}
 });
}
function hideHits(){$('#hits').hidden=true;$('#search').value=''}

function listEdges(es,id){
 return groupEdges(es.filter(e=>e.a===id||e.b===id),id).map(({key,edges})=>entry(id,key,edges)).join('')||'<div class="empty">'+T('当前范围内没有相邻记录')+'</div>';
}
function entry(id,key,es){
 let e=es[0];
 return '<div class="entry"><div>'+goLink(key,(e.a===id?'→ ':'← ')+title(key),'textlink')+'<small>'+esc(e.date||T('年待查'))+'　'+esc([...new Set(es.map(v=>T(v.label)))].join('、'))+'</small></div><button class="linkout" data-edges="'+es.map(x=>x.id).join(',')+'">'+esc(status(e.status))+' ↗</button></div>'
}
function media(n,es){
 let signed=es.filter(e=>e.kind==='credit'&&isArtist(e.a));
 if(signed.length){
  let named=[...new Set(signed.flatMap(explicitRoles))];
  return named.length?named:mediumRoles(n)
 }
 let r=es.map(e=>e.label).join('|'),t=n.media||'',a=[];
 if(/音楽|音乐|编曲|曲|专辑|演唱|和声|混音|BMS/.test(t+r))a.push('音乐');
 if(/插画|插图|图像|画师|背景图|壁纸|封面|影像|图画|图像|视觉/.test(t+r))a.push('图像');
 if(/游戏|ゲーム|MUGEN/.test(t))a.push('游戏');
 if(/漫画/.test(t+r))a.push('漫画');
 if(/小说|文字/.test(t+r))a.push('文字');
 if(/Flash|动画/.test(t+r))a.push('动画');
 if(/语言|字体/.test(t+r))a.push('语言工具');
 if(/场景/.test(t))a.push('场景');
 if(/设计|盘面/.test(r))a.push('装帧');
 if(/同人誌|同人志|グッズ|合志|杂志/.test(t))a.push('出版与周边');
 return a.length?a:['其他'];
}

function version(v){
 const edition=v.label?' · '+esc([T(v.media),v.label].filter(Boolean).join(' · ')):'';
 return '<div class="entry"><div><span class="date">'+esc(v.date)+'</span>'+edition+'<p>'+esc(T(v.kind))+'</p>'+
  (v.detail?'<p>'+esc(T(v.detail))+'</p>':'')+'</div><button class="linkout" data-src="'+v.ref+'">'+T('出处')+' ↗</button></div>'
}
function updateCanvas(preserve=false){
 let old=model;
 model=compute();
 let changed=old?.metro!==model.metro||(model.metro&&old?.root!==model.root);
 let stage=$('.mapwrap'),msg=$('.missingGraph');
 if(!stage)return;
 if(!adminView)syncFilterButton();
 if(!stage.querySelector('.world')){
  stage.innerHTML='<svg id="chart" aria-label="'+T('创作关系')+'" width="100%" height="100%"><g class="world"></g></svg><div class="mapTip" id="mapHint" role="tooltip" hidden></div>';
  bindPan(stage)
 }
 $('.mapTip').hidden=true;
 msg.hidden=!model.why;
 msg.innerHTML=model.why?'<span>'+esc(model.why)+'</span>'+(state.path.length||state.pair.length?btn('clearpath',T('退出路线'),'','chip'):btn('date',T('选择时间'),'','chip')):'';
 stage.classList.toggle('isolated',!!model.why&&!model.g.degree(model.root));
 const crumb=$('.pathCrumb'),onRoute=model.path.length>1;
 if(crumb){
  const stops=model.stations.map((id,i)=>'<button type="button" data-route-stop="'+esc(id)+'" title="'+esc(title(id))+'"><b>'+(i+1)+'</b><span>'+esc(briefTitle(id,16))+'</span></button>');
  crumb.innerHTML=onRoute?'<div class="routeStrip">'+stops.join('<i aria-hidden="true">→</i>')+'</div>'+btn('fitPath',T('查看整条路线'),'fit','icon')+btn('clearpath',T('退出路线'),'close','icon'):'';
  crumb.hidden=!onRoute
 }
 if(onRoute&&model.path.join('~')!==old?.path?.join('~'))preserve=false;
 drawMap(model,visible,preserve&&!changed);
 if(requestedArea){const area=requestedArea;requestedArea='';visitGroup(area)}
 if(preserve&&model.social&&old?.root!==model.root&&model.root)ensureArtistInView();
 if(state.card)drawSheet()
}
function pinTimeControl(){
 return '<button class="pinClock" data-act="pinClock" aria-label="'+(autoClock?T('固定时间轴'):T('自动隐藏时间轴'))+'" title="'+(autoClock?T('固定时间轴'):T('自动隐藏时间轴'))+'" aria-pressed="'+(!autoClock)+'">'+ico(autoClock?'auto':'pin',18)+'</button>'
}
let barDelay;
function revealClock(on=true){
 let w=$('.workspace');if(!w||!autoClock)return;
 clearTimeout(barDelay);w.classList.toggle('clockUp',on)
}
function delayClock(ms=1100){
 clearTimeout(barDelay);
 if(autoClock)barDelay=setTimeout(()=>{if(!$('.timebar')?.matches(':hover')&&!$('.shelfClock :focus-visible'))revealClock(false)},ms)
}
function bindAutoClock(){
 let w=$('.workspace'),s=$('.shelfClock'),edge=$('.wakeEdge');
 if(!s||!w)return;
 s.onpointerup=e=>{if(e.pointerType==='touch')delayClock(1600)};
 w.classList.toggle('autoClock',autoClock);
 s.onpointerenter=()=>revealClock();
 s.onpointerleave=()=>delayClock(410);s.onfocusin=()=>revealClock();s.onfocusout=()=>delayClock(430);
 edge.onpointerenter=()=>revealClock();edge.onpointerdown=()=>revealClock();edge.onfocus=()=>revealClock();
 edge.onclick=e=>{revealClock();if(!e.detail)$('#year')?.focus({preventScroll:true})};
 if(autoClock)delayClock(1300)
}
function toggleClock(){
 autoClock=!autoClock;
 try{localStorage.setItem('atlas-clock-auto',autoClock?'1':'0')}catch{}
 $('.workspace').classList.toggle('clockUp',!autoClock);
 $('.pinClock').outerHTML=pinTimeControl();
 bindAutoClock();
 if(autoClock)revealClock(false);
 setTimeout(()=>{if(state.page==='net')updateCanvas(true)},250)
}
function hasFilters(){
 return !!(state.excluded.length||state.candidates||state.occasions||state.core||!state.adult||state.strength!=='browse'||
  (!adminView&&(showEdge||hideDormant||state.view==='net'&&state.minRelation>2)))
}
function renderNet(preserve=false){
 let filt=state.strength==='strict'?T('仅原页'):state.strength==='checked'?T('已核'):T('筛选');
 let extra=hasFilters();
 $('#main').innerHTML='<div class="workspace"><div class="canvas">'+
  '<div class="mapwrap" tabindex="0" aria-label="'+T('拖拽平移，滚轮缩放，Home 回到选中节点')+(state.view==='net'?' '+T('按住右键绕画布中心拖动，也可按住 Ctrl 用左键拖动。点击右下角的角度可回正。'):'')+'"></div>'+
 '<div class="canvasTop"><div class="row">'+seg('view',state.view,[['net',T('关系网'),'net'],['metro',T('地铁线'),'metro']])+
 regionTools()+'<div class="histBack">'+btn('back',T('上一步'),'back','icon')+'</div></div>'+
 '<div class="mapActions">'+btn('random',T('随机'),'random')+(adminView?btn('filter',filt,'filter',extra?'btn on':'btn'):'')+btn('compare',T('找路径'),'path','btn',true)+btn('expand',state.view==='net'?(state.expand?T('精简连线'):T('展开选中人的连线')):(state.expand?T('收起支线'):T('展开支线')),state.expand?'fold':'net','icon')+btn('fit',T('查看全图'),'fit','icon')+btn('more',T('收藏与导出'),'more','icon')+'</div></div>'+
 networkOptions()+'<div class="pathCrumb" role="group" aria-label="'+esc(T('发现线'))+'" hidden></div><div class="areaPins" hidden></div><div class="missingGraph" hidden></div><div class="keyBox"></div>'+
  '<div class="cameraTools"><button type="button" class="levelMap" data-act="levelMap" hidden title="'+esc(T('回正关系网'))+'" aria-label="'+esc(T('回正关系网'))+'"><span aria-hidden="true">↺</span><b></b></button>'+
  '<div class="zoomset">'+btn('out',T('缩小地图'),'minus','icon')+'<button data-act="fit" class="zoomPct" title="'+T('显示整幅图')+'">100%</button>'+btn('in',T('放大地图'),'add','icon')+'</div>'+
 btn('center',T('回到选中节点'),'target','icon')+'</div>'+
 '<aside id="sheet" aria-label="'+T('档案')+'" hidden></aside></div>'+
 '<div class="shelfClock">'+timeline()+pinTimeControl()+'</div><button class="wakeEdge" aria-label="'+T('唤出时间轴')+'"><i></i></button></div>';
 let back=$('[data-act=back]');if(back)back.disabled=!historyStack.length;
 bindClock();bindAutoClock();updateCanvas(preserve)
}
function render(){
 hideHits();
 $$('nav button').forEach(el=>el.classList.toggle('on',el.dataset.page===state.page));
 document.body.classList.toggle('mapping',state.page==='net');
 if(!adminView)syncFilterButton();
 if(state.page==='net')renderNet();
 if(state.page==='about')aboutProject();
 if(state.page==='notes')notes();
 if(state.page==='archive')showArchive();
 if(state.page!=='net')window.scrollTo(0,0);

}
function viewSwitch(view){
 if(!['net','metro'].includes(view)||view===state.view)return;
 commit();state.view=view;state.card=false;
 if(state.anchor&&state.focus!==state.anchor&&!state.path.length&&!state.pair.length){
  if(view==='metro'&&['credit','circle'].includes(N[state.focus].kind))state.anchor=''
 }
 render()
}

// One reader entry point. Map filters travel with a saved view, preferences stay on this device.
function syncFilterButton(){
 $('#displaySettings')?.classList.toggle('filterActive',hasFilters())
}
function prefSelect(id,label,items,current){
 return '<div class="prefSelect"><label for="'+id+'">'+esc(T(label))+'</label><select id="'+id+'">'+items.map(([key,text])=>
  '<option value="'+key+'"'+(key===current?' selected':'')+'>'+esc(T(text))+'</option>').join('')+'</select></div>'
}
function nodeSizeSelect(){
 return prefSelect('sizeMetric','节点大小',[['equal','全部等大'],...Object.entries(sizeMetrics).map(([key,label])=>[key,T('按{0}',T(label))])],sizeNodes?sizeMetric:'equal')
}
function mapPreferences(tab='display'){
 const tabs=[['display','显示'],['filters','筛选'],['adult','NSFW']];
 const group=body=>'<div class="prefGroup">'+body+'</div>';
 const display=group(prefSwitch('showEdge','显示边缘创作者',showEdge,'打开后显示灰边节点和相关连线，地区人数也会计入这些创作者。')+activitySwitch())+
  group(nodeSizeSelect()+prefSwitch('netNames','显示译名',showTranslations,'切换建议译名和原署名，悬停可同时查看')+
   prefSwitch('selectedFace','选中头像常显',keepSelectedFace,'始终显示选中头像，缩小时仍显示。没有头像时保留首字。')+
   prefSwitch('dragNodes','拖动节点',dragNodes,'开启后可单独移动节点。关闭时，从节点或空白处拖动都能平移画布。'));
 const relation=prefSelect('minRelation','关系网连线',[[4,'仅往来与友链'],[3,'含共同创作'],[2,'含共同参与和关注'],[1,'也看当年同场发行']],state.occasions?1:state.minRelation||2);
 const level=prefSelect('strength','证据范围',[['browse','探索 · 含原图及二手线索'],['checked','已核 · 原页及跨页互证'],['strict','严格 · 只留原页直载']],state.strength);
 const filters=group(relation+'<p id="tieHint" class="prefSub">'+esc(T('前两档显示所有符合条件的连线。档案保留各条联系及出处。'))+'</p>')+
  group(level+prefSwitch('candidates','显示候选身份连线',state.candidates,'严格模式始终排除候选。',true)+
        prefSwitch('core','收起标为关联创作的外围作品',state.core,'',true))+
  '<form class="excludeForm"><label for="exclude">'+esc(T('临时排除（署名、作品或编号，用逗号分隔）'))+'</label>'+
  '<div class="excludeLine"><input class="input" id="exclude" list="names" autocomplete="off" aria-describedby="error">'+
  '<button type="submit" class="btn">'+esc(T('排除'))+'</button></div><datalist id="names"></datalist>'+
  '<div id="error" class="accent" role="alert"></div><div class="excludedList"></div></form>';
 const adult=group(prefSwitch('adult','显示标有 NSFW 的成人作品和封面',state.adult,'',true))+nsfwRows();
 const contents={display,filters,adult};
 modal(T('筛选与显示'),'<section class="prefsPanel mapPrefs"><div class="prefTabs" role="group" aria-label="'+esc(T('筛选与显示'))+'">'+
  tabs.map(([name,label])=>'<button type="button" data-pref-tab="'+name+'" aria-pressed="'+(tab===name)+'" aria-controls="pref-'+name+'">'+esc(T(label))+'</button>').join('')+
  '</div><div class="prefContents">'+tabs.map(([name])=>'<div id="pref-'+name+'"'+(tab===name?'':' hidden')+'>'+contents[name]+'</div>').join('')+
  '</div><div class="prefFooter"><button type="button" class="textlink" data-restore-group>'+T('恢复本组默认值')+'</button>'+btn('close','完成','','btn primary')+'</div></section>');
 const panel=$('#modal .mapPrefs'),ex=panel.querySelector('#exclude');
 panel.querySelector('#minRelation').setAttribute('aria-describedby','tieHint');
 panel.querySelector('#sizeMetric').title=T('关系网显示');
 let committed=false;
 function sync(){
  for(const row of panel.querySelectorAll('[data-filter]')){
   const key=row.dataset.filter;
   row.disabled=key==='candidates'&&state.strength==='strict';
   row.setAttribute('aria-checked',String(state[key]))
  }
  panel.querySelector('.excludedList').innerHTML=state.excluded.map(id=>'<button type="button" class="chip" data-unexclude="'+esc(id)+'" title="'+esc(T('移除'))+'">'+esc(briefTitle(id,19))+' ×</button>').join('');
  syncFilterButton();syncNSFW()
 }
 function apply(changes){
  if(!committed){commit();committed=true;const back=$('[data-act=back]');if(back)back.disabled=false}
  Object.assign(state,changes);
  const excluded=id=>!!id&&!nodeAllowed(N[id]);
  if(excluded(state.focus)){
   if(sheetOpen())closeSheet();
   state.card=false;state.anchor='';
   state.focus=state.preferred=[initial.focus,...Object.keys(D.artistStarts||{})].find(id=>isArtist(id)&&nodeAllowed(N[id]))||initial.focus
  }
  if(excluded(state.anchor))state.anchor='';
  if(excluded(state.preferred))state.preferred=state.focus;
  if([...state.pair,...state.path].some(excluded)){state.path=[];state.pair=[]}
  sheetStack=sheetStack.filter(x=>!excluded(x.id));
  hideHits();sync();refreshPreferences();
  if(state.page==='about')aboutProject();
  if(state.page==='archive'&&archive)archiveList();
  if(state.page==='notes')notes()
 }
 function reset(){
  if(tab==='display'){
   setNetNames(true);setSelectedFace(true);setSizing(false,'both');setShowEdge(false,false);
   dragNodes=false;savePreference('atlas-drag-nodes','0');
   hideDormant=false;savePreference('atlas-hide-dormant','0');
   for(const act of ['netNames','selectedFace','dragNodes','activity'])panel.querySelector('[data-act='+act+']').setAttribute('aria-checked',String(['netNames','selectedFace'].includes(act)));
   panel.querySelector('#sizeMetric').value='equal';sync();refreshPreferences();
   if(state.page==='about')aboutProject()
  }else if(tab==='filters'){
   panel.querySelector('#strength').value='browse';panel.querySelector('#minRelation').value='2';
   ex.value='';panel.querySelector('#error').textContent='';
   apply({strength:'browse',candidates:false,core:false,occasions:false,minRelation:2,excluded:[]})
  }else{
   Object.assign(displayPreferences,nsfwDefaults(uiLanguage));savePreference(nsfwKey(uiLanguage),JSON.stringify(displayPreferences));
   apply({adult:true})
  }
 }
 panel.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b||b.disabled)return;
  const data=b.dataset;
  if(data.prefTab){
   tab=data.prefTab;
   for(const el of panel.querySelectorAll('[data-pref-tab]')){
    const visible=el.dataset.prefTab===tab;
    el.setAttribute('aria-pressed',String(visible));
    panel.querySelector('#'+el.getAttribute('aria-controls')).hidden=!visible
   }
   panel.querySelector('.prefContents').scrollTop=0
  }else if(data.filter)apply({[data.filter]:!state[data.filter]});
  else if(data.unexclude)apply({excluded:state.excluded.filter(x=>x!==data.unexclude)});
  else if(data.restoreGroup!==undefined)reset()
 });
 panel.addEventListener('change',event=>{
  const {id,value}=event.target;
  if(id==='sizeMetric'){
   setSizing(value!=='equal',value);
   if(state.page==='net'&&board?.model.social){
    for(const p of board.nodes.values())p.r=creatorRadius(p);
    $('.mapTip').hidden=true;paintBoard()
   }
  }
  if(id==='strength')apply({strength:value});
  if(id==='minRelation')apply({minRelation:Math.max(2,Number(value)),occasions:value==='1'})
 });
 ex.addEventListener('input',()=>{
  const q=ex.value.trim();
  panel.querySelector('#error').textContent='';
  panel.querySelector('#names').innerHTML=q?getSearch(q,16).map(x=>'<option value="'+esc(x.id)+'">'+esc(title(x.id))+'</option>').join(''):''
 });
 panel.querySelector('form').addEventListener('submit',event=>{
  event.preventDefault();
  const ids=ex.value.split(/[,，]/).filter(x=>x.trim()).map(lookup);
  if(!ids.length)return;
  if(ids.some(x=>!x)){panel.querySelector('#error').textContent=T('有名称无法唯一定位，请选择候选或填写编号。');return}
  apply({excluded:[...new Set([...state.excluded,...ids])]});
  ex.value='';panel.querySelector('#names').innerHTML='';ex.focus()
 });
 sync()
}
function filterBox(){
 if(!adminView)return mapPreferences('filters');
 const check=(id,t)=>'<label><input type="checkbox" id="'+id+'" '+(state[id]?'checked':'')+'> '+T(t)+'</label>';
 modal(T('筛选关系与时间'),'<label for="strength">'+T('证据范围')+'</label>'+select('strength',state.strength,[['browse',T('探索 · 含原图及二手线索')],['checked',T('已核 · 原页及跨页互证')],['strict',T('严格 · 只留原页直载')]])+
 '<p class="hint">'+T('原页证实当次列名。署名沿原图分组，身份判断另列于档案。虚线表示二手或候选。严格模式始终排除候选。')+'</p>'+check('candidates',T('显示候选身份连线'))+check('occasions',T('显示同场发行的不同作品所关联的创作者'))+check('core',T('收起标为关联创作的外围作品'))+check('adult',T('显示标有 NSFW 的成人作品和封面'))+
 (state.view==='net'?'<label for="sizeMetric">'+T('节点大小')+'</label><select id="sizeMetric"><option value="equal"'+(!sizeNodes?' selected':'')+'>'+T('全部等大')+'</option>'+Object.entries(sizeMetrics).map(([key,label])=>'<option value="'+key+'"'+(sizeNodes&&key===sizeMetric?' selected':'')+ '>'+T('按{0}',T(label))+'</option>').join('')+'</select>':'')+
 '<label for="exclude">'+T('临时排除（署名、作品或编号，用逗号分隔）')+'</label><input class="input" id="exclude" value="'+esc(state.excluded.map(title).join('，'))+'" list="names">'+namesList()+
 '<p class="hint">'+T('点击底部日期选择观察方式。按月查看时，只有年份的记录保留在全年和月份待考栏。')+'</p><div class="row">'+btn('setfilters',T('应用筛选'),'','btn primary')+btn('reset',T('恢复默认'))+'</div><div id="error" class="accent"></div>')
}
function namesList(){
 let options=new Map();
 for(let n of D.nodes){
  if(!state.adult&&isNsfw(n.id))continue;
  for(let text of new Set([title(n.id),...suggestedNames(n.id)])){
   if(!options.has(text))options.set(text,[]);
   options.get(text).push(n.id)
  }
 }
 return '<datalist id="names">'+[...options].map(([name,ids])=>ids.map(id=>'<option value="'+esc(ids.length>1?id:name)+'">'+esc((ids.length>1?name+' · ':'')+(markedNsfw(id)?'NSFW · ':'')+id)+'</option>').join('')).join('')+'</datalist>'
}
function lookup(s){
 let raw=s.trim();if(Object.hasOwn(N,raw))return raw;
 let same=D.nodes.filter(n=>suggestedNames(n.id).includes(raw));if(same.length===1)return same[0].id;
 s=norm(s);
 if(!s)return;
 let exact=D.nodes.filter(n=>norm(n.id)===s||suggestedNames(n.id).some(t=>norm(t)===s)||n.aliases?.some(a=>norm(a)===s)||P[n.id]?.aliases?.some(x=>norm(x)===s));
 if(exact.length===1)return exact[0].id;
 let approx=D.nodes.filter(n=>suggestedNames(n.id).some(t=>norm(t).includes(s)));
 return approx.length===1?approx[0].id:null;
}
const pathExamples=[['n344','n3'],['n331','s-cc47609e507e8058']];
const routeName=id=>localNames[id]||rawTitle(id);
function setRouteEndpoints(a,b){
 for(const [key,id] of [['from',a],['to',b]]){
  const field=$('#'+key);
  field.value=id?routeName(id):'';
  field.dataset.endpoint=id||''
 }
 $('#error').textContent='';
 $('#names').innerHTML=''
}
function routeEndpoint(key){
 const field=$('#'+key),id=field.dataset.endpoint;
 return id&&field.value===routeName(id)?id:lookup(field.value)
}
function compare(){
 const examples=pathExamples.map(([a,b],i)=>N[a]&&N[b]?
  '<button type="button" data-preset="'+i+'" class="chip" title="'+esc(rawTitle(a)+' → '+rawTitle(b))+'">'+esc(routeName(a))+' → '+esc(routeName(b))+'</button>':'').join('');
 const field=(id,label)=>'<label for="'+id+'">'+T(label)+'</label><input class="input" list="names" autocomplete="off" id="'+id+'">';
 modal(T('找一条可查的路径'),'<div class="routeFinder">'+
  (examples?'<div class="routeExamples"><b>'+T('示例路线')+'</b><div class="tags">'+examples+'</div></div>':'')+
  field('from','起点')+field('to','终点')+'<datalist id="names"></datalist>'+
  '<p class="hint">'+T('沿共同署名查找最短路径。可用底部时间轴调整年份。')+'</p>'+
  '<div class="row">'+btn('find',T('计算路径'),'path','btn primary')+'</div><div id="error" class="accent" role="alert"></div></div>');
 setRouteEndpoints(...(state.pair.length?state.pair:[state.focus,'']));
 for(const field of $$('.routeFinder input')){
  field.addEventListener('input',()=>{
   field.dataset.endpoint='';$('#error').textContent='';
   const q=field.value.trim();
   $('#names').innerHTML=q?getSearch(q,16).map(x=>'<option value="'+esc(routeName(x.id))+'">'+esc(rawTitle(x.id))+'</option>').join(''):''
  });
  field.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('[data-act=find]').click()}
  })
 }
}
function storage(){try{return JSON.parse(localStorage.getItem('kemono-saved-v2')||'[]').filter(x=>validState(restoreIds(x?.state)))}catch{return []}}
function correction(){return ''}
function more(){
 let saved=storage();
 modal(T('观察路线'),'<div class="row">'+btn('save',T('保存当前观察'),'save','btn primary')+btn('export',T('导出子图与证据'),'download')+btn('share',T('复制本地链接'),'path')+'</div><p class="hint">'+T('记录焦点、线路、年份、筛选和固定入口。收藏保存在此浏览器。导出使用 JSON，不含私人笔记。')+'</p><section class="space"><h3>'+T('已保存')+'</h3>'+
 (saved.map((x,i)=>'<div class="entry"><button data-load="'+i+'">'+esc(x.name)+'</button><button data-remove="'+i+'">'+T('移除')+'</button></div>').join('')||'<p class="hint">'+T('还没有收藏。')+'</p>')+'</section><div class="row">'+(adminView?btn('settings',T('显示设置')):'')+btn('help',T('图例与读法'),'book')+btn('reset',T('恢复默认'))+'</div>')
}
function exportPrintedData(nodes,profiles,edges){
 // Keep print records attached to a visible credit in this export only.
 const works=new Map();
 for(const e of edges){
  if(!['credit','circle','creator','feature'].includes(e.kind)||!passes(e,true))continue;
  if(!works.has(e.a))works.set(e.a,new Set());
  works.get(e.a).add(e.b)
 }
 return {
  nodes:nodes.map(n=>n.quotes?.length?{...n,quotes:authorNoteRows(n.id,'',edges).map(r=>r.printed).filter(Boolean)}:n),
  profiles:profiles.map(p=>({...p,fields:(p.fields||[]).filter(x=>x.kind!=='刊载联络'||(contactVisible(x)&&works.get(p.id)?.has(x.work)))}))
 }
}
function exportData(){
 let ids=new Set(exportSelection()),nodes=D.nodes.filter(x=>ids.has(x.id)),edges=visible.filter(e=>ids.has(e.a)&&ids.has(e.b)),es=new Set(edges.map(e=>e.id));
 let profiles=D.profiles.filter(p=>ids.has(p.id)),identity=D.identity.filter(x=>ids.has(x.target)),sources=new Set();
 ({nodes,profiles}=exportPrintedData(nodes,profiles,edges));
 let samples=D.samples.filter(x=>ids.has(x.target)&&(!x.other||ids.has(x.other)));
 let urls=new Set([...nodes,...edges].flatMap(r=>[r.source,r.other]).filter(Boolean));
 for(let r of [...nodes,...edges,...identity,...samples]){
  for(let k of [...recordRefs(r),...(r.alternates||[]),...(r.versions||[]).flatMap(recordRefs),...(r.quotes||[]).flatMap(recordRefs)])if(k)sources.add(k)
 }
 for(let p of profiles){for(let k of [...p.fields,...(p.history||[])].flatMap(recordRefs))sources.add(k);if(p.avatar)sources.add(p.avatar.ref)}
 let bundle={format:'kemono-atlas/1',edition:D.edition,nodes,edges,occurrences:D.occurrences.filter(r=>es.has(r.edge)),sources:D.sources.filter(x=>sources.has(x.id)||urls.has(x.url)),profiles,identity,samples,changes:D.changes.filter(x=>x.bag==='edges'&&es.has(x.target)||x.bag==='nodes'&&ids.has(x.target))};
 let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
 a.href=u;a.download='atlas-'+state.focus+'-'+state.year+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),6000);closeModal();toast(T('已导出 {0} 个节点与 {1} 条关系',nodes.length,edges.length))
}
function intro(eyebrow,t,p){return '<div class="eyebrow">'+eyebrow+'</div><h1>'+T(t)+'</h1><p class="intro">'+T(p)+'</p>'}

const projectMailbox='kemonoatlas@outlook.com';
function projectContact(id){
 const label=T('项目反馈与补充');
 const subject=['Kemono Atlas',label];
 if(id)subject.push(rawTitle(id)+' ['+id+']');
 const mailto='mailto:'+projectMailbox+'?subject='+encodeURIComponent(subject.join(' · ').replace(/[\r\n]+/g,' '));
 const link='<a class="projectEmail" href="'+esc(mailto)+'" dir="ltr">'+projectMailbox+'</a>';
 if(id)return '<div class="projectContact"><span>'+esc(label)+'</span>'+link+'</div>';
 return '<section class="projectContact"><h2>'+esc(label)+'</h2><div><p>'+
  esc(T('发现署名有误，或想补充创作者、作品和旧站资料？欢迎来信。如果有原始链接、书影或其他出处，也请一并附上。'))+
  '</p>'+link+'</div></section>'
}
function aboutProject(){
 const published=new Set([...Object.keys(D.artistStarts||{}),...D.edges.filter(e=>e.date&&e.date.slice(0,4)<='2015'&&!['rejected','unknown','conflict','candidate'].includes(e.status)).flatMap(e=>[e.a,e.b])]);
 const count=k=>D.nodes.filter(n=>k==='credit'?isArtist(n.id)&&published.has(n.id)&&!edgeHidden(n.id):n.kind===k).length.toLocaleString(uiLanguage);
 const route='jp13-c86-seiga';
 $('#main').innerHTML='<article class="aboutPage"><div class="aboutLead"><span class="liveTag"><i></i>'+T('持续更新中')+'</span>'+
  '<h1>'+T('从一个署名，走进当年的创作网络。')+'</h1>'+
  '<p>'+T('一册合志的封底、一张唱片的制作名单、一排个人网站的横幅，都可能是今天还能找到某位创作者的地方。我们把这些散落的名字和作品放在同一张图上，试着还原亚洲兽圈早期的创作往来。')+'</p></div>'+
  (['cn','kr','other'].every(k=>D.collectingRegions?.includes(k))?'<p class="collectionNote">'+T('目前开放日本篇。中国、韩国和其他地区的资料仍在收集中。')+'</p>':'')+
  '<div class="aboutStats">'+[['2000 — 2015','创作年份'],[count('credit'),'署名节点'],[count('work'),'收录作品']].map(([value,key])=>'<div><strong>'+value+'</strong><span>'+T(key)+'</span></div>').join('')+'</div>'+
  [['一条线能告诉我们什么？','实线连接在同一部作品中署名的人。点开连线可以核对分工。箭头标出公开提及、友链、作品收藏和平台关注的方向。快照日期表示当天已能看到这条记录。'],
   ['这里的时间','时间轴从 2000 年到 2015 年，默认累计显示。选一个月份，看看当时已经发表了什么。头像用一张有代表性的图，可能拍摄或绘制于更晚的年份。'],
   ['记录的空白','只在会场分发的漫画、亲手缝制的兽装、已经关闭的个人站，留下的痕迹尤其少。图上记录的是能找到出处的创作与往来。有人只为一件兽人作品供过稿，署名本身无法说明他如何看待自己的身份。']].map(([heading,body])=>'<section><h2>'+T(heading)+'</h2><p>'+T(body)+'</p></section>').join('')+
  projectContact()+
  '<div class="row">'+(N[route]?'<a class="btn primary" href="#works/'+route+'/2015">'+T('从《Animato sinfonia》开始')+' ↗</a>':'')+'<button class="btn" data-page="notes">'+T('研究札记')+'</button></div></article>'
}
function notes(){
 let x=D.essays[state.story]||D.essays[0];
 if(!x){$('#main').innerHTML='<p class="empty">'+T('当前没有完整的阅读路线。')+'</p>';return}
 let html=intro('FIELD NOTES　 /　 '+T('日本'),T('研究札记'),T('从一处原始署名或一个旧地址出发。每篇附上观察路线和可以回去复核的页面。'));
 html+='<div class="tools">'+btn('increment',T('增量记录'),'book')+'</div><div class="spread"><div class="sidemenu noteindex">'+D.essays.map((v,i)=>'<button data-story="'+i+'" class="'+(v===x?'on':'')+'">'+esc(T(v.title))+'<small>'+esc(T(v.subtitle))+'</small></button>').join('')+'</div><div class="prose"><div class="eyebrow">'+esc(T(x.subtitle))+'</div><h2>'+esc(T(x.title))+'</h2><p>'+esc(T(x.body))+'</p><div class="routebar">'+x.path.map(i=>goLink(i)).join('→')+'</div>'+btn('walk',T('沿这条路线走'),'route','btn primary')+'<section><h3>'+T('查阅记录')+'</h3>'+x.refs.map(k=>src(k,true)).join('')+'</section></div></div>';
 $('#main').innerHTML='<article class="page">'+html+'</article>'
}
async function showArchive(){
 $('#main').innerHTML='<div class="page">'+T('读取索引…')+'</div>';
 if(!archive)archive=await fetch('./data/archive.json?v=a9dfb8e7a0fb6802').then(r=>r.json());
 if(state.page!=='archive')return;
 $('#main').innerHTML='<article class="page">'+intro('WEB ARCHIVE　 /　 AEROGRYPH',T('旧站档案'),T('本期收录 {0} 个地址，去重后有 {1} 组地址与时间。文件清单有 {2} 条记录，对应 {3} 个不同摘要。',...[0,2,5,6].map(i=>archive.counts[i])))+
 '<div class="tools">'+goLink('mem',T('《记忆》'),'btn')+goLink('pbbs',T('画板规则'),'btn')+goLink('question',T('读者问答'),'btn')+goLink('aero',T('站址变迁'),'btn')+'</div>'+
 '<div class="tools">'+seg('shelf',state.shelf,[['refs',''+T('阅读索引')+' '+archive.counts[3]],['captures',''+T('快照索引')+' '+archive.counts[0]],['files',''+T('原件清单')+' '+archive.counts[5]],['visits',T('查阅日志')]])+'</div><input class="input" id="query" value="'+esc(state.q)+'" placeholder="'+T('检索中文标签、旧地址、年份、文件或摘要…')+'" aria-label="'+T('在档案中检索')+'"><div class="archive"></div></article>';archiveList()
}
function archiveList(){
 let rows=(state.shelf==='visits'?D.sources:archive[state.shelf]).filter(r=>norm(JSON.stringify(r)).includes(norm(state.q)));
 $('.archive').innerHTML='<p class="hint">'+T('匹配 {0} 条。快照链接会打开外部档案馆，回放可能转至临近日期。',rows.length)+'</p>'+rows.slice(0,state.limit).map((x,i)=>{
  if(state.shelf==='visits')return src(x.id,true);
  if(state.shelf==='files')return '<div class="entry"><div><span class="tag dimtag">'+T('仅有清单')+'</span> '+esc(x['文件路径'])+'<small>'+esc(x['归档时间_UTC'])+' UTC · '+esc(x['字节数'])+' B · '+esc(x['文本编码推定'])+'</small><small>SHA-256　'+esc(x.SHA256)+'</small></div>'+out(x['取回网址'],T('快照'))+'</div>';
  if(state.shelf==='refs')return '<div class="entry"><span class="date">'+String(x.position).padStart(2,'0')+'</span><div>'+esc(x.label)+'<small>'+esc(x.url)+'</small></div>'+out(x.url,T('参考页'))+'</div>';
  let ts=[...new Set(x.capture_times_utc)];
  return '<div class="entry"><div><span class="tag">'+esc(x.media)+'</span> '+esc(x.url)+'<details><summary>'+ts.length+' 次观察 · '+ts[0].slice(0,4)+'—'+ts.at(-1).slice(0,4)+'</summary><div class="routebar">'+ts.map(t=>out('https://web.archive.org/web/'+t+'/'+x.url,t)).join(' ')+'</div></details></div></div>'
 }).join('')+(rows.length>state.limit?btn('loadmore',T('再读 32 条')):'')
}
function increment(){
 let ns=D.nodes.filter(x=>x.origin!=='seed'),fresh=k=>ns.filter(n=>n.kind===k&&nodeAllowed(n));
 modal(T('观察期资料 · 创作者网络'),'<p>观察期内有 '+D.nodes.length+' 节点、'+D.edges.length+' 条关系，'+D.occurrences.length+' 次分工署名。新增署名按原文索引，含异写待核。清单遵循当前分级和研究范围。</p>'+['credit','work','site'].map(k=>'<h3 class="space">'+kind(k)+' · '+fresh(k).length+'</h3><div class="routebar">'+fresh(k).map(n=>goLink(n.id)).join('')+'</div>').join(''))
}
function invoke(a){
 let id=state.focus;
 if(['dismiss','previousSheet','flip','nearby','sources','homeList','contact','portrait'].includes(a))return profileAction(a);
 if(a==='tminus'||a==='tplus'||a==='timeScale'){
  commit();zoomTime(a==='tminus'?-1:a==='tplus'?1:state.timeZoom?-state.timeZoom:4);return
 }
 if(a==='date')return openDate();
 if(a==='applyDate')return setDate();
 if(a==='pinClock')return toggleClock();
 if(a==='random')return shuffleArtist();
 if(a==='center'){closeSheet();recenter();return}
 if(a==='levelMap')return turnNetwork(-networkAngle);
 if(a==='in'||a==='out')return scaleMap(a==='in'?1.24:1/1.24);
 if(a==='fitPath')return fitPath();
 if(a==='fit')return resetMap();
 if(a==='netNames')return toggleNetNames();
 if(a==='sizeNodes')return toggleSizing();
 if(a==='selectedFace')return toggleSelectedFace();
 if(a==='dragNodes')return toggleDragNodes();
 if(a==='activity')return toggleActivity();
 if(a==='showEdge')return setShowEdge(!showEdge);
 if(a==='legend')return artistLegend();
 if(a==='foldKey')return foldKey();
 if(a==='contacts')return showContacts();
 if(a==='fieldStats')return roleBreakdown(state.focus);
 if(a==='language')return languages();
 if(a==='settings')return displaySettings();
 if(a==='suggested')return setLanguage(uiLanguage);
 if(a==='resetDisplay')return updateDisplay('reset');
 if(a==='close')return closeModal();
 if(a==='play')return play();
 if(a==='back'){if(historyStack.length){state=historyStack.pop();render()}else toast(T('这里是起点'));return}
 if(a==='compare')return compare();
 if(a==='filter')return filterBox();
 if(a==='more')return more();

 if(a==='pin'){change({pins:state.pins.includes(id)?state.pins.filter(i=>id!==i):[...state.pins,id].slice(-5)});return}
 if(a==='reset'){setNetNames(true);setSizing(false,'both');setSelectedFace(true);setShowEdge(false,false);networkAngle=0;movedNodes.clear();sheetMode='front';return change(structuredClone(initial))}
 if(a==='clearpath')return change({path:[],pair:[],anchor:'',card:false});
 if(a==='expand'){
  if(state.view==='net'){
   commit();state.expand=!state.expand;
   let b=$('[data-act=expand]');b.outerHTML=btn('expand',state.expand?T('精简连线'):T('展开选中人的连线'),state.expand?'fold':'net','icon');
   updateCanvas(true);return
  }
  return change({expand:!state.expand})
 }
 if(a==='save'){
  let arr=storage();arr.unshift({name:title(id)+' · '+state.year+' · '+({net:T('关系网'),metro:T('地铁线')})[state.view],state});localStorage.setItem('kemono-saved-v2',JSON.stringify(arr.slice(0,50)));more();return
 }
 if(a==='share'){
  let u=location.origin+location.pathname+'#'+encodeURIComponent(JSON.stringify(state));
  navigator.clipboard.writeText(u).then(()=>{closeModal();toast(T('已复制本地观察链接'))}).catch(()=>modal(T('复制本地链接'),'<input class="input" value="'+esc(u)+'">'));return
 }
 if(a==='export')return exportData();
 if(a==='help')return modal(T('如何读图'),'<p>'+T('拖动画布可平移，双指或滚轮可缩放。在「筛选与显示」中打开「拖动节点」可单独移动节点。点右下角准星回到选中节点，点百分比查看全图。')+'</p>'+rotationGuide()+'<p class="block">'+T('关系网只画创作者。实线连接共同署名者，箭头指向被提及者和友链的目标站主。地铁线以创作者为线、作品为站，支线溯到合作者。点击线段查看原始署名。')+'</p><p>'+T('点节点打开档案。底部时间轴可以拖动、滚轮缩放和按月观察。点击图钉切换自动隐藏。使用 Tab 和回车键也可选择节点。')+'</p>');
 if(a==='find'){
  let from=routeEndpoint('from'),to=routeEndpoint('to');
  if(!from||!to||from===to){$('#error').textContent=T('请选择两个不同的唯一署名或编号。');return}
  if(state.excluded.includes(from)||state.excluded.includes(to)){$('#error').textContent=T('起点或终点在排除名单中。');return}
  return change({focus:from,preferred:from,anchor:'',card:false,pair:[from,to],path:[],via:'credits',view:isArtist(from)&&isArtist(to)?state.view:'metro',expand:false,page:'net'});
 }
 if(a==='setfilters'){
  let excluded=$('#exclude').value.split(/[,，]/).filter(t=>t.trim()).map(lookup);
  if(excluded.some(x=>!x)){$('#error').textContent=T('有名称无法唯一定位，请选择候选或填写编号。');return}
  const metric=$('#sizeMetric')?.value;
  if(metric)setSizing(metric!=='equal',metric);
  let opts={excluded,occasions:$('#occasions').checked,strength:$('#strength').value,adult:$('#adult').checked,candidates:$('#candidates').checked,core:$('#core').checked};
  if(excluded.includes(id)||(!opts.adult&&isNsfw(id))||(opts.core&&N[id].scope==='related'))opts.focus=['n3','n331','fox','n344','n14'].find(k=>N[k]&&!excluded.includes(k))||initial.focus;
  return change(opts)
 }

 if(a==='walk'){
  let path=D.essays[state.story].path;
  let y=firstYear;
  for(let i=1;i<path.length;i++){
   let es=pairEdges(D.edges,path[i-1],path[i]).filter(e=>!['link','move','response','bookmark','follow'].includes(e.kind)||e.a===path[i-1]);
   y=Math.max(y,Math.min(...es.filter(e=>e.date).map(e=>+e.date.slice(0,4))))
  }
  return change({...structuredClone(initial),year:clamp(y,firstYear,lastYear),story:state.story,view:'metro',path,focus:path[0],preferred:path[0]});
 }

 if(a==='increment')return increment();
 if(a==='loadmore'){state.limit+=32;archiveList();return}
}
document.addEventListener('click',ev=>{
 let b=ev.target.closest('button,[data-proof],[data-node]');
 if(!ev.target.closest('.search'))$('#hits').hidden=true;
 if(!b)return;
 let d=b.dataset;
 if(d.act!=='play')pause();
 if(d.routeStop)return visitStep(d.routeStop);
 if(d.cluster)return visitGroup(d.cluster);
 if(d.cover)return showCover(d.cover);
 if(d.byname)return nameDetails(d.byname);
 if(d.language)return setLanguage(d.language);
 if(d.nsfw)return updateDisplay(d.nsfw);
 if(d.act)return invoke(d.act);
 if(d.contactFilter)return showContacts(d.who,d.contactFilter);
 if(d.connection||d.duo)return showConnection(d.connection||d.duo,d.duo?mapProofs[Number(d.proof)]?.pair:null);
 if(d.table)return evidenceTable(d.table);
 if(d.page){
  const hash=d.page==='net'?'':'#'+d.page;
  history.replaceState(null,'',location.pathname+location.search+hash);
  return change({page:d.page})
 }
 if(d.node)return go(d.node,true);
 if(d.go||d.jump)return go(d.go||d.jump);
 if(d.view)return viewSwitch(d.view);
 if(d.cat){sheetCat=d.cat;drawSheet();return}
 if(d.proof!==undefined){let r=mapProofs[+d.proof];return proof(r.es,r.info)}
 if(d.edges)return proof(d.edges.split(',').map(i=>E[i]));
 if(d.src)return modal(T('来源记录'),src(d.src,true));
 if(d.preset!==undefined){
  const ids=pathExamples[Number(d.preset)];
  if(ids)setRouteEndpoints(...ids);
  return
 }
 if(d.common){
  let theirs=visible.filter(e=>e.a===d.common&&e.kind==='credit').map(e=>e.b);
  return proof(visible.filter(e=>[d.common,state.focus].includes(e.a)&&theirs.includes(e.b)&&visible.some(x=>x.a===state.focus&&x.b===e.b)),T('同作署名 · 按作品回查'))
 }
 if(d.story!==undefined)return change({story:+d.story});

 if(d.shelf)return change({shelf:d.shelf,q:'',limit:32});
 if(d.load!==undefined)return change(storage()[+d.load].state);
 if(d.remove!==undefined){let arr=storage();arr.splice(+d.remove,1);localStorage.setItem('kemono-saved-v2',JSON.stringify(arr));more()}
});
document.addEventListener('input',ev=>{
 if(ev.target.id==='search')search(ev.target.value);
 if(ev.target.id==='query'){state.q=ev.target.value;state.limit=32;archiveList()}
});
$('#search').addEventListener('focus',()=>{if(D)search($('#search').value)});
document.addEventListener('keydown',ev=>{
 if($('#modal').open)return;
 if(ev.key==='Escape'){if(!$('#hits').hidden)hideHits();else closeSheet();$('#search').blur()}
 if(ev.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){ev.preventDefault();$('#search').focus()}
 if(ev.target.id==='search'&&['Enter','ArrowDown'].includes(ev.key)){ev.preventDefault();let el=$('#hits button');if(el){if(ev.key==='Enter'){el.click();$('#search').blur()}else el.focus()}}
 else if(ev.target.closest?.('#hits')&&ev.key==='ArrowDown'){ev.preventDefault();ev.target.nextElementSibling?.focus()}
 else if(ev.target.closest?.('#hits')&&ev.key==='ArrowUp'){ev.preventDefault();(ev.target.previousElementSibling?.matches('button')?ev.target.previousElementSibling:$('#search')).focus()}
});
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(model&&state.page==='net'){bindClock();drawMap(model,visible,true)}},130)});
function validState(o){
 return o&&Object.hasOwn(N,o.focus)&&['net','metro'].includes(o.view)&&['net','archive','notes','about'].includes(o.page)&&
  Number.isInteger(o.year)&&o.year>=firstYear&&o.year<=lastYear&&Number.isInteger(o.month)&&o.month>=0&&o.month<=12&&
  Number.isInteger(o.timeZoom)&&o.timeZoom>=0&&o.timeZoom<=4&&Number.isInteger(o.timeStart)&&o.timeStart>=0&&o.timeStart<monthCount&&
  ['until','year','seen','unknown'].includes(o.mode)&&(o.minRelation===undefined||[2,3,4].includes(o.minRelation))&&['browse','checked','strict'].includes(o.strength)&&
  ['pair','path','excluded','pins'].every(k=>Array.isArray(o[k])&&o[k].every(v=>typeof v==='string'&&Object.hasOwn(N,v)))&&
  (o.adult||!isNsfw(o.focus))&&(!o.anchor||Object.hasOwn(N,o.anchor))
}
let requestedArea='';
// Preserve links to earlier bylines and work editions.
function creditedId(id){
 if(id==='a07-86de2ac3dfb71')return 's-cae3fed8bf9468f9';
 if(id==='jp25-p-da0ad6c3133fc906')return 'n40';
 if(id==='s-dddafca34c768c95')return 's-512d4026a8550cc6';
 if(id==='li08-beastory')return 'li08-lintgame';
 if(id==='li08-konza'||id==='cat21-p-44e4b9c3fb1aba1a')return 'n344';
 if(id==='cat21-w-1407010')return 'la07-104-4';
 if(id==='cat21-w-700690')return 'cat21-w-1046913';
 if(id==='cat21-w-2923506')return 'cat21-w-2929204';
 if(id==='cat21-p-813d6490cf6dec81')return 'n190';
 if(id==='cat21-p-3b86d7a1a7947686')return 'jp20-q-ruritsubame';
 if(id==='cat21-p-ad66d8d37e32ba52')return 'a07-760802da07b42';
 if(id==='cat21-p-0daeca60442d9e85')return 'jp13-c87-sakura';
 if(id==='cat21-p-3f76a8289d866a73')return 'n51';
 if(id==='cat21-p-533aa34ce1e8b46d'||id==='cat21-p-2547ed21a0d5713b')return 's-d4ffc3106ba06e27';
 if(id==='cat21-p-4331555d7540e0f7')return 's-964c257d91a70d9d';
 if(id==='cat21-p-72a703740e7797c5')return 's-6f1fd65c028d88c9';
 if(id==='cat21-p-25678742afb50d81')return 's-41bc692568f17a70';
 if(id==='cat21-p-f60196ecc6b26e91')return 's-3599ed9feeb9cdba';
 if(id==='cat21-p-2f10f36c8602bbf7')return 'la07-961388e6810a5b';
 if(id==='cat21-p-63364d89ceb6d7c2')return 'cat21-p-9d23ae2268b1d952';
 if(id==='n224'||id==='solo-913a7a218aa9')return 's-c260bea68ef8fc11';
 if(id==='asia14-cnworks-ray')return 'asia14-cnworks-ray2';
 return id==='asia14-samples89-keiji'?'jp13-c88-sojin':id
}
function restoreIds(obj){
 if(!obj||typeof obj!=='object')return obj;
 for(const k of ['focus','preferred','anchor'])if(obj[k])obj[k]=creditedId(obj[k]);
 for(const k of ['path','pair','excluded','pins'])if(Array.isArray(obj[k])){
  const old=obj[k],next=old.map(creditedId);
  obj[k]=old.some((id,i)=>id!==next[i])?[...new Set(next)]:next
 }
 return obj
}
function restore(){
 requestedArea='';
 if(location.hash.length<=1){
  if(!adminView)startMap();
  return
 }
 try{
  const value=decodeURIComponent(location.hash.slice(1));
  const area=/^area\/(all|jp|cn|kr|other)\/2015$/.exec(value);
  if(area&&!adminView){requestedArea=area[1];startMap(D.collectingRegions?.includes(requestedArea)?'':requestedArea);return}
  if(['about','archive','notes'].includes(value)){state={...initial,page:value};return}
  const direct=/^(profile|net|metro|works|review)\/([\w.-]+)\/(20\d{2})(?:-(0[1-9]|1[0-2]))?$/.exec(value);
  let obj;
  if(direct){
   const [,mode,linked,y,m]=direct,focus=creditedId(linked),month=Number(m||0),year=Number(y);
   if(mode==='review'&&!adminView)return;
   obj={...initial,preferred:focus,focus,year,month,view:mode==='metro'||(mode==='review'&&N[focus]?.kind==='work')?'metro':'net',card:!['net','metro'].includes(mode),timeZoom:m?4:0,timeStart:m?(year-firstYear)*12:0};
   if(validState(obj)){
    sheetStack=[];sheetMode=mode==='works'?'works':'front';sheetCat='全部'
   }
  }else{
   obj=restoreIds(JSON.parse(value));
  }
  if(validState(obj)){
   state={...initial,...obj};if(obj.reviewBack)sheetMode='works';
   if(edgeHidden(obj.focus))toast('这位创作者暂列为边缘。可在「筛选与显示」中打开「显示边缘创作者」。')
  }
 }catch{}
}
window.addEventListener('hashchange',()=>{restore();render()});
let readSequence=0,reviewTimer;
async function readGraph(){
 const seq=++readSequence;
 const [next,names,dict]=await Promise.all([
  fetch('./data/data.json?v=d7dae1ca0070ad2f').then(r=>{if(!r.ok)throw Error(T('无法读取图谱'));return r.json()}),
  fetch('./data/zh-Hans.json?v=918c0a74764fc8f7').then(r=>r.ok?r.json():{}).catch(()=>({})),
  fetch('./data/i18n.json?v=cd0d89ae7413ecd4').then(r=>{if(!r.ok)throw Error('Language data unavailable');return r.json()})
 ]);
 if(seq!==readSequence)return false;
 D=next;N=dico(D.nodes);E=dico(D.edges);S=dico(D.sources);P=dico(D.profiles);hansNames=names;atlasTexts=dict;
 Object.defineProperty(D,'networkJobs',{value:indexNetworkJobs(D.edges)});
 const home=N.n3||D.nodes.find(n=>isArtist(n.id)&&D.edges.some(e=>e.a===n.id&&e.date&&e.date<'2010'))||D.nodes[0];
 initial.focus=initial.preferred=home.id;
 readNames();
 return true
}
async function boot(){
 if(!await readGraph())return;
 state.focus=state.preferred=initial.focus;
 applyLocale();
 $('#magnify').innerHTML=ico('search',19);restore();render();
}
boot().catch(e=>{$('#main').textContent=''+T('载入失败')+' · '+e.message;console.error(e)});

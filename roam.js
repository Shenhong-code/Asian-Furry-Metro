'use strict';
// Each visible person is a historical creative signature. Keep collective attributions in the ledger.
const groupSignatures=new Set(['n13','s-6b50d2ef56002ad3']);
const isArtist=id=>N[id]?.kind==='credit'&&!N[id].collective&&!N[id].unresolved_credit&&!groupSignatures.has(id);
const portraitFor=id=>D.portraits?.[id]||P[id]?.avatar||null;
// Visual fields share a warm family. The legend order is independent of the tie-break order.
const specialties={
 '图像':'#d23d28','漫画':'#941d38','动画':'#e8694f','装帧':'#bb416d',
 '音乐':'#325fc7','音声':'#544a9f','游戏':'#8146b8','工具':'#334c65','文字':'#be7300',
 '兽装':'#a65311','造型':'#7a3340','周边':'#885332','其他':'#634354'
};
const roleOrder=['音乐','图像','游戏','漫画','装帧','文字','动画','周边','工具','音声','兽装','造型','其他'];
const edgeOutline='#747680';
function outlineFor(id,role){
 if(D.outlines?.[id]==='edge')return edgeOutline;
 return specialties[role]||'transparent'
}
function explicitRoles(r){
 let s=r.label||'',list=[];
 if(/音乐|作词|编曲|配乐|演唱|混音|主唱|和声|作曲|演奏|歌唱|乐曲|作編曲|调声|音频母带|补词|译词|填词|声源提供|声源（本版|声库发布|声库制作|声库企划|原音设定|(?:UST|MIDI) 工程/.test(s))list.push('音乐');
 if(/^画$|^彩色扉页$|插画|插图|画师|图像|绘画|绘制|绘图|壁纸|背景图|图画|原画|绘本|角色设定图|立绘(?:绘制|设计|$)|角色设计|线稿|社团目录图|上色|贺图|卷首彩页|^封面$/.test(s))list.push('图像');
 if(/^游戏(?:$|制作|数据|谱面|导演|设计|平衡|企划|开发)|プログラム|程序|角色制作|场景制作|RPG 制作|谱面制作/.test(s))list.push('游戏');
 if(/漫画/.test(s)||(/编绘/.test(s)&&/漫画/.test(N[r.b]?.media||'')))list.push('漫画');
 if(/小说|短篇文字|诗歌|诗作|脚本|剧本|编剧|剧情事件文本|故事原作|续写.*对白|界面翻译|中文翻译/.test(s))list.push('文字');
 if(/配音|旁白|声优|声演|音声剧制作|广播制作/.test(s))list.push('音声');
 // Credit makers separately from photographers, illustrators and performers.
 if(/(?:兽装|着ぐるみ)(?:面具|头部|道具|原型)?(?:自制|制作|製作|造型)/.test(s))list.push('兽装');
 if(/三维建模|角色建模|场景造型|原型制作|模型制作|羊毛毡制作|立体造型|手办制作|木制造型|木雕|纸模型|黏土|布偶制作|手偶制作|毛线钩织|折纸制作/.test(s)&&!list.includes('兽装'))list.push('造型');
 if(/转换器开发|恒星系设定|字体设计与修订|工具开发/.test(s))list.push('工具');
 if(/动画|映像制作|影像制作|影像 · movie|视频制作|制作视频(?!原创配乐)/.test(s))list.push('动画');
 if(/兽装设计草图|角色草图/.test(s)&&!list.includes('图像'))list.push('图像');
 if(/设计|标志|装帧|排版|书衣|碟面像素图案/.test(s)&&!list.some(k=>['图像','工具','造型','兽装'].includes(k)))list.push('装帧');
 if(/徽章|其他周边|团扇|实体周边/.test(s))list.push('周边');
 return list
}
function mediumRoles(work){
 const t=work?.media||'';
 if(/音乐|音楽|曲目|楽曲|编曲|原声|BMS|UTAU|配乐/.test(t))return ['音乐'];
 if(/漫画|マンガ|コミック/.test(t))return ['漫画'];
 if(/小说|小説|文字|文章|散文|诗歌|剧本/.test(t)&&!/视觉小说/.test(t))return ['文字'];
 if(/^(?:兽装|着ぐるみ)(?:$|制作| · 制作|穿戴指南)/.test(t))return ['兽装'];
 if(/三维模型|立体造型|羊毛毡|手办|实体模型|手作布偶|纸模型/.test(t))return ['造型'];
 if(/广播剧|音声/.test(t))return ['音声'];
 if(/图鉴|绘画教程|角色立绘素材|设定资料集/.test(t))return ['图像'];
 if(/动画|アニメ|動画|影片|映像|Flash/.test(t))return ['动画'];
 if(/游戏|ゲーム|MUGEN|RPG|视觉小说/.test(t))return ['游戏'];
 if(/语言|工具|字体|转换器|软件/.test(t))return ['工具'];
 if(/周边|グッズ|挂画|挂历|日历|台历|明信片|徽章|海报|抱枕|挂件|卡片|钥匙扣/.test(t))return ['周边'];
 if(/插画|画像|图像|插图|角色设定|图集|图包|画集|画册|设定集|绘本|壁纸|イラスト|\bCG\b/i.test(t))return ['图像'];
 if(/同人誌|同人志|合志|合誌|刊物|杂志|合辑|刊本|本子/.test(t))return ['漫画'];
 return ['其他']
}
function roleStats(rows){
 // A specific job takes priority over the medium for the same work.
 const workRoles=new Map(),byRole=new Map(),specific=new Map(),inferred=new Set();
 for(const e of rows){
  if(e.kind!=='credit'||N[e.b]?.kind!=='work')continue;
  if(!workRoles.has(e.b))workRoles.set(e.b,new Set());
  for(const k of explicitRoles(e))workRoles.get(e.b).add(k)
 }
 for(const [id,roles] of workRoles){
  if(!roles.size)inferred.add(id);
  for(const k of roles.size?roles:mediumRoles(N[id])){
   if(!byRole.has(k))byRole.set(k,[]);
   byRole.get(k).push(id);
   if(roles.size)specific.set(k,(specific.get(k)||0)+1)
  }
 }
 const fields=roleOrder.filter(k=>byRole.has(k)).map(k=>[k,byRole.get(k)])
   .sort(([a,aa],[b,bb])=>bb.length-aa.length||(specific.get(b)||0)-(specific.get(a)||0));
 return {fields,main:fields.length?[fields[0][0]]:[],inferred,count:workRoles.size}
}
function specialtyPanel(c){
 if(!isArtist(c.id))return '';
 let stats=roleStats(c.es.filter(e=>e.a===c.id));
 if(!stats.count)return '';
 let items=stats.fields.map(([label,ids])=>'<span class="fieldChip"><i style="--field:'+specialties[label]+'"></i>' +T(label)+' <b>'+ids.length+'</b></span>').join('');

 return '<section class="bioItem fieldList"><div class="between"><h3>'+T('分工统计')+'</h3><button class="textlink" data-act="fieldStats">'+T('按作品核对')+' ↗</button></div><div class="fieldRow">'+items+'</div></section>'
}
function roleBreakdown(id){
 const rows=dataFor(id).es.filter(e=>e.a===id&&e.kind==='credit'),stats=roleStats(rows);
 const sections=stats.fields;
 modal(''+T('分工统计')+' · '+title(id),'<p>'+T('同一作品每类只计一次。分工明确时按分工统计，其余按作品类型统计。并列时优先采用分工明确的作品较多的一类。')+'</p>'+
 sections.map(([r,ids])=>'<details '+(stats.main.includes(r)?'open':'')+'><summary><span class="fieldChip"><i style="--field:'+specialties[r]+'"></i>'+T(r)+' · '+ids.length+'</span></summary>'+
 ids.map(k=>entry(id,k,rows.filter(e=>e.b===k&&(stats.inferred.has(k)||explicitRoles(e).includes(r))))).join('')+'</details>').join(''))
}
function artistOf(g,id,prefer=''){
 if(isArtist(id)&&g.graph.has(id))return id;
 let one=g.near(id).filter(isArtist);
 if(one.includes(prefer))return prefer;
 if(one.length)return one.sort((a,b)=>g.degree(b)-g.degree(a))[0];
 if(prefer&&isArtist(prefer)&&g.degree(prefer))return prefer;
 for(let k of g.near(id)){let next=g.near(k).find(isArtist);if(next)return next}
 if(g.degree('n3'))return 'n3';
 return [...g.graph.keys()].find(isArtist)||''
}
const duoKey=(a,b)=>a<b?a+'~'+b:b+'~'+a;
function socialGraph(g,withEvents=false){
 let people=new Map(),pairs=new Map(),works=new Map(),members=new Map(),events=new Map(),owners=new Map();
 function record(a,b){
  let key=duoKey(a,b);
  if(!pairs.has(key)){
   let x={a,b,key,shared:[],statements:[],occasions:[]};
   pairs.set(key,x);people.get(a).contacts.push(x);people.get(b).contacts.push(x)
  }
  return pairs.get(key)
 }
 function add(dict,id,k,v){if(!dict.has(id))dict.set(id,new Map());let m=dict.get(id);if(!m.has(k))m.set(k,[]);m.get(k).push(v)}
 for(let k of g.graph.keys())if(isArtist(k))people.set(k,{rows:[],contacts:[],id:k});
 for(let e of g.edges){
  if(people.has(e.a))people.get(e.a).rows.push(e);
  if(e.kind==='credit'&&people.has(e.a)&&N[e.b].kind==='work')add(works,e.b,e.a,e);
  if(e.kind==='owner'&&people.has(e.a))add(owners,e.b,e.a,e);
  if(e.kind==='event'&&withEvents)add(events,e.a,e.b,e)
 }
 for(let [work,participants]of works){
  let ids=[...participants.keys()];
  for(let j=1;j<ids.length;j++)for(let i=0;i<j;i++){
   let a=ids[i],b=ids[j];
   record(a,b).shared.push({work,size:ids.length,a:participants.get(a),b:participants.get(b)})
  }
 }
 for(let e of g.edges){
  if(e.a===e.b)continue;
  if((e.kind==='bookmark'||e.kind==='follow')&&people.has(e.a)&&people.has(e.b)){
   const type=e.kind==='bookmark'?T('公开收藏作品'):T('平台关注');
   record(e.a,e.b).statements.push({a:e.a,b:e.b,entry:e,type,rows:[e]})
  }
  if(e.kind==='public_remark'&&people.has(e.a)&&people.has(e.b)){
   record(e.a,e.b).statements.push({a:e.a,b:e.b,entry:e,type:/感谢|致谢/.test(e.label)?T('公开致谢'):T('公开提及'),rows:[e]})
  }
  if(e.kind==='link'&&people.has(e.a)&&people.has(e.b)){
   record(e.a,e.b).statements.push({a:e.a,b:e.b,entry:e,type:T('站主友链'),rows:[e]})
  }
  if(e.kind==='link'&&owners.get(e.a)?.size===1&&owners.get(e.b)?.size===1){
   let [a]=owners.get(e.a).keys(),[b]=owners.get(e.b).keys();
   if(a!==b)record(a,b).statements.push({a,b,entry:e,type:T('站主友链'),rows:[...owners.get(e.a).get(a),e,...owners.get(e.b).get(b)]})
  }
 }
 for(let [event,books]of events){
  members.clear();
  for(let [k,ev]of books)for(let [id,es]of works.get(k)||[])add(members,id,k,[...ev,...es]);
  let ids=[...members.keys()];
  for(let j=1;j<ids.length;j++)for(let i=0;i<j;i++){
   let a=ids[i],b=ids[j];
   let ma=members.get(a),mb=members.get(b);
   if([...ma.keys()].some(k=>mb.has(k)))continue;
   record(a,b).occasions.push({event,rows:[...ma.values(),...mb.values()].flat(2)})
  }
 }
 return {people,pairs}
}
// Bound both contributions independently so a large anthology cannot dwarf solo work.
const sizeMetrics={both:'连接人数与作品数',people:'连接人数',works:'作品数'};
let sizeNodes=false,sizeMetric='both';
try{
 sizeNodes=localStorage.getItem('atlas-size-nodes')==='1';
 const stored=localStorage.getItem('atlas-size-metric');
 if(Object.hasOwn(sizeMetrics,stored))sizeMetric=stored
}catch{}
function creatorRadius(p){
 if(!sizeNodes)return 26;
 const a=p.links/(p.links+22),b=p.stats.count/(p.stats.count+5);
 const share=sizeMetric==='people'?a:sizeMetric==='works'?b:(a+b)/2;
 return Math.round((14+46*Math.pow(share,1.55))*10)/10
}
let showTranslations=true,keepSelectedFace=true;
let dragNodes=preference('atlas-drag-nodes','0')==='1';
try{
 showTranslations=localStorage.getItem('atlas-net-names')!=='0';
 keepSelectedFace=localStorage.getItem('atlas-selected-face')!=='0'
}catch{}
function networkName(id,max=17){
 const raw=rawTitle(id).split(' / ')[0],t=showTranslations&&localNames[id]||raw;
 return [...t].length>max?[...t].slice(0,max).join('')+'…':t
}
const activityLabel='隐藏十年无新作的创作者';
const activityHint='从时间轴所选月份回看，满十年没有新作记录的创作者会从图中隐藏。有新作时重新出现。档案和作品始终保留。';
function activitySwitch(compact=false){
 if(adminView)return '';
 const label=T(activityLabel),beta='<small class="betaFlag">Beta</small>';
 const caption=compact?'<span>'+esc(T('隐藏停更者'))+'<small>'+esc(T('10 年'))+' '+beta+'</small></span>':'<span>'+esc(label)+' '+beta+'</span>';
 return '<button class="'+(compact?'mapSwitch':'prefRow')+' activitySwitch" type="button" role="switch" data-act="activity" aria-checked="'+hideDormant+'" aria-label="'+esc(label)+' · Beta" title="'+esc(T(activityHint))+'">'+caption+'<i aria-hidden="true"></i></button>'
}
function toggleActivity(){
 if(adminView)return;
 hideDormant=!hideDormant;
 savePreference('atlas-hide-dormant',hideDormant?'1':'0');
 for(const el of $$('[data-act="activity"]'))el.setAttribute('aria-checked',String(hideDormant));
 if(state.page==='net')redrawTime()
}
function networkOptions(){
 const row=(key,label,enabled,desc)=>'<button class="mapSwitch" type="button" role="switch" data-act="'+key+'" aria-checked="'+enabled+'" aria-label="'+esc(label)+'" title="'+esc(desc)+'"><span>'+esc(label)+'</span><i aria-hidden="true"></i></button>';
 const network=state.view==='net';
 return '<div class="networkOptions" role="group" aria-label="'+(network?T('关系网显示'):T('地铁线'))+'">'+(network?
 row('netNames',T('显示译名'),showTranslations,T('切换建议译名和原署名，悬停可同时查看'))+
 row('sizeNodes',T('节点大小'),sizeNodes,T('按{0}调整大小，可在筛选中更换依据',T(sizeMetrics[sizeMetric])))+
 row('selectedFace',T('选中头像常显'),keepSelectedFace,T('始终显示选中头像，缩小时仍显示。没有头像时保留首字。')):'')+
 row('dragNodes',T('拖动节点'),dragNodes,T('开启后可单独移动节点。关闭时，从节点或空白处拖动都能平移画布。'))+activitySwitch(true)+'</div>'
}
function toggleDragNodes(){
 dragNodes=!dragNodes;
 savePreference('atlas-drag-nodes',dragNodes?'1':'0');
 $('[data-act=dragNodes]').setAttribute('aria-checked',String(dragNodes))
}
function setNetNames(value){
 showTranslations=value;
 try{localStorage.setItem('atlas-net-names',value?'1':'0')}catch{}
}
function toggleNetNames(){
 if(!board?.model.social)return;
 setNetNames(!showTranslations);
 $('[data-act=netNames]').setAttribute('aria-checked',String(showTranslations));
 $('.mapTip').hidden=true;paintBoard()
}
function setSelectedFace(value){
 keepSelectedFace=value;
 try{localStorage.setItem('atlas-selected-face',value?'1':'0')}catch{}
}
function toggleSelectedFace(){
 if(!board?.model.social)return;
 setSelectedFace(!keepSelectedFace);
 $('[data-act=selectedFace]').setAttribute('aria-checked',String(keepSelectedFace));
 $('.mapTip').hidden=true;
 paintBoard()
}
function setSizing(value,metric=sizeMetric){
 sizeNodes=value;
 if(Object.hasOwn(sizeMetrics,metric))sizeMetric=metric;
 try{localStorage.setItem('atlas-size-nodes',value?'1':'0');localStorage.setItem('atlas-size-metric',sizeMetric)}catch{}
}
function toggleSizing(){
 if(!board?.model.social)return;
 setSizing(!sizeNodes);
 const b=$('[data-act=sizeNodes]');
 if(b)b.setAttribute('aria-checked',String(sizeNodes));
 for(const p of board.nodes.values())p.r=creatorRadius(p);
 $('.mapTip').hidden=true;paintBoard();
 toast(sizeNodes?''+T('节点大小')+' · '+T(sizeMetrics[sizeMetric]):T('节点恢复等大'))
}
// Reserve each portrait's largest footprint. Zooming and panning then leave the map still.
const artistScaleLimit=1.24, artistCell=184;
const packedBoards=new WeakMap();
function artistCellKey(x,y){return Math.floor(x/artistCell)*65537+Math.floor(y/artistCell)}
function insertArtist(grid,p){
 const key=artistCellKey(p.x,p.y);
 let row=grid.get(key);
 if(row)row.push(p);else grid.set(key,[p])
}
const neighbourCells=[0,-1,1,-65537,-65536,-65538,65537,65536,65538];
function nearArtists(grid,p,x,y,visit){
 const cell=artistCellKey(x,y);
 for(const offset of neighbourCells){
  const row=grid.get(cell+offset);if(!row)continue;
  for(const q of row){
   if(q===p)continue;
   const dx=x-q.x,dy=y-q.y,r=p.space+q.space,d2=dx*dx+dy*dy;
   if(d2<r*r&&visit(q,dx,dy,r,d2))return true
  }
 }
 return false
}
// The cursor may land exactly on a centre. Project onto the closest open arc.
function openArtistPoint(grid,p,x,y){
 const taken=()=>true;
 let obstacles=[];
 nearArtists(grid,p,x,y,(q,dx,dy,r,d2)=>{
  obstacles.push({q,r:r+.15,t:d2>.0001?Math.atan2(dy,dx):Math.atan2(p.y-q.y,p.x-q.x)})
 });
 if(!obstacles.length)return {x,y}
 let nearest=Infinity,best=null;
 function tryPoint(u,v){
  let cost=(x-u)**2+(y-v)**2;
  if(cost>=nearest||nearArtists(grid,p,u,v,taken))return;
  best={x:u,y:v};nearest=cost
 }
 for(const {q,r,t} of obstacles){
  for(let k=0;k<32;k++){
   let a=t+Math.ceil(k/2)*(k%2?-1:1)*Math.PI/16;
   tryPoint(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r)
  }
 }
 if(best)return best;
 // A completely filled neighbourhood is possible after importing coincident positions.
 for(let i=1;i<=grid.size*6+120;i++){
  let d=Math.sqrt(i)*(p.space+18),angle=i*2.39996323;
  tryPoint(x+d*Math.cos(angle),y+d*Math.sin(angle));
  if(best)return best
 }
 let u=x;
 while(nearArtists(grid,p,u,y,taken))u+=artistCell;
 return {x:u,y}
}
function constrainArtist(p,x,y){
 const grid=packedBoards.get(board.nodes)?.grid;
 return grid?openArtistPoint(grid,p,x,y):{x,y}
}
function settleBoard(nodes,model,level,fixedId=''){
 if(!model.social)return;
 const key=String(sizeNodes)+sizeMetric+'|'+state.pins.join('|');
 const packed=packedBoards.get(nodes);
 if(packed?.key===key){
  if(!fixedId)return;
  // constrainArtist already found an open spot. Only its old and new cells
  // can change. Repacking everyone would move unrelated nodes on release.
  const p=nodes.get(fixedId),next=artistCellKey(p.x,p.y);
  if(next!==p.cell){
   const old=packed.grid.get(p.cell);
   old.splice(old.indexOf(p),1);
   if(!old.length)packed.grid.delete(p.cell);
   insertArtist(packed.grid,p);p.cell=next
  }
  return
 }
 const rows=[...nodes.values()];
 for(const p of rows){
  const delta=movedNodes.get(state.view+'-'+p.id);
  p.x=p.origin[0]+(delta?.[0]||0);p.y=p.origin[1]+(delta?.[1]||0);
  p.emphasized=!!(p.active||p.onPath||state.pins.includes(p.id));
  p.space=(p.r+(p.emphasized?10:4))*artistScaleLimit+1.5;
  p.flex=p.active||p.id===fixedId?0:(delta?0.16:1)/p.space
 }
 // Project penetrating pairs apart, sharing movement inversely with their diameters.
 // Rebuild only when radii or manual anchors change. This never runs on a frame timer.
 const grid=new Map();
 for(let pass=0;pass<16;pass++){
  let depth=0;grid.clear();
  for(const p of rows){
   nearArtists(grid,p,p.x,p.y,(q,dx,dy,r,d2)=>{
    const total=p.flex+q.flex;if(!total)return;
    let d=Math.sqrt(d2);
    const gap=r-d;if(gap<.02)return;
    if(d<.0001){
     const t=hashText(p.id+'~'+q.id)*.01;dx=Math.cos(t);dy=Math.sin(t);d=1
    }
    const move=(gap+.1)/(total*d);
    p.x+=dx*move*p.flex;p.y+=dy*move*p.flex;
    q.x-=dx*move*q.flex;q.y-=dy*move*q.flex;
    depth=Math.max(depth,gap)
   });
   insertArtist(grid,p)
  }
  if(depth<.02)break
 }
 // Guarantee separation even in a dense imported cluster. Keep manual anchors first.
 grid.clear();
 rows.sort((a,b)=>Number(b.active)-Number(a.active)||a.flex-b.flex);
 for(const p of rows){
  const pt=openArtistPoint(grid,p,p.x,p.y);
  p.x=pt.x;p.y=pt.y;insertArtist(grid,p);p.cell=artistCellKey(p.x,p.y)
 }
 packedBoards.set(nodes,{key,grid})
}
function artistLayout(social,active,path){
 let out=new Map(),occupied=[];
 let first=[...social.people.values()].sort((a,b)=>Number(!!atlasPositions[b.id])-Number(!!atlasPositions[a.id])||b.rows.length-a.rows.length);
 for(let person of first){
  let k=person.id,place=atlasPositions[k];
  if(!place){
   let connected=person.contacts.map(c=>out.get(other(c,k))).filter(Boolean);
   let avg=axis=>connected.length?connected.reduce((s,p)=>s+p[axis],0)/connected.length:0;
   let x=avg('x'),y=avg('y');
   for(let i=0;i<3000;i++){
    let t=hashText(k)*.03+i*2.39996,r=Math.sqrt(i)*87;
    let trial=[x+Math.cos(t)*r*1.45,y+Math.sin(t)*r];
    if(occupied.every(([xx,yy])=>Math.abs(xx-trial[0])>137||Math.abs(yy-trial[1])>109)){place=trial;break}
   }
  }
  if(!place)place=[0,occupied.length*103];
  occupied.push(place);
  let stats=roleStats(person.rows);
  out.set(k,point(k,place[0],place[1],{stats,links:person.contacts.length,outline:outlineFor(k,stats.main[0]),color:D.outlines?.[k]==='edge'?edgeOutline:(specialties[stats.main[0]]||'#3d4664'),onPath:path.includes(k),photo:portraitFor(k)}))
 }
 return out
}
function linkReading(pair){
 let es=[];
 for(let s of pair.statements)es.push(...s.rows);
 for(let w of pair.shared)es.push(...w.a,...w.b);
 for(let e of pair.occasions)es.push(...e.rows);
 return [...new Map(es.map(x=>[x.id,x])).values()]
}
function routeRelation(pair){
 let direction=pair.statements[0],one=!!direction;
 let a=one?direction.a:pair.a,b=one?direction.b:pair.b;
 let mutual=one&&pair.statements.some(s=>s.a===b&&s.b===a);
 let mode=one?'directed':pair.shared.length>1?'repeat':pair.shared.length?'shared':'occasion';
 return {a,b,mode,mutual}
}
function selectSocialLinks(social,points,root,path,expanded){
 let edges=[],count=new Map(),parent=new Map(),rails=[];
 let stepKeys=new Set(path.slice(1).map((k,i)=>duoKey(k,path[i])));
 for(let c of social.pairs.values()){
  let {a,b,mode,mutual}=routeRelation(c),p=points.get(a),q=points.get(b);
  let distance=Math.hypot(p.x-q.x,p.y-q.y),single=c.shared.length===1;
  let rarity=single?Math.min(2.1,1+4/c.shared[0].size):1;
  let score=(distance+45)/(Math.pow(1+c.shared.length,.68)*rarity);
  if(mode==='occasion')score*=3.8;
  let item={a,b,mode,score,distance,mutual,pair:c,step:stepKeys.has(c.key),priority:a===root||b===root};
  edges.push(item)
 }
 edges.sort((a,b)=>a.score-b.score||a.pair.key.localeCompare(b.pair.key));
 const group=k=>{let j=k;while(parent.has(j))j=parent.get(j);while(parent.has(k)){let v=parent.get(k);parent.set(k,j);k=v}return j};
 const degree=k=>count.get(k)||0;
 const insert=r=>{
  if(r.keep)return;
  let u=group(r.a),v=group(r.b);if(u!==v)parent.set(v,u);
  for(let k of [r.a,r.b])count.set(k,degree(k)+1);
  r.keep=true;r.es=linkReading(r.pair);rails.push(r)
 };
 for(let r of edges)if(r.mode==='directed'||r.step)insert(r);
 if(state.occasions){
  let linked=new Set();
  for(let r of edges)if(r.mode==='occasion'&&(r.priority||!linked.has(r.a)||!linked.has(r.b))){
   insert(r);linked.add(r.a);linked.add(r.b)
  }
 }
 for(let r of edges)if(group(r.a)!==group(r.b))insert(r);
 for(let r of edges){
  let {a,b,mode,priority,distance}=r;
  if(priority&&(expanded||distance<354||r.pair.shared.length>=5||portraitFor(a)&&portraitFor(b)&&distance<570))insert(r);
  else if(expanded&&distance<350&&degree(a)<6&&degree(b)<6)insert(r);
  else if(mode==='repeat'&&distance<259&&degree(a)<4&&degree(b)<4)insert(r);
  else if(mode==='shared'&&distance<235&&Math.max(degree(a),degree(b))<3&&Math.min(degree(a),degree(b))<2)insert(r)
 }
 rails.sort((a,b)=>Number(a.priority)-Number(b.priority)||Number(a.step)-Number(b.step));
 return rails
}
function network(g,requested,expanded,pins,path){
 let root=artistOf(g,state.focus,requested);
 let peoplePath=path.filter(isArtist);
 let social=socialGraph(g,state.occasions);
 let points=artistLayout(social,root,peoplePath);
 // A mixed pair keeps all its non-adult evidence, including independent site links.
 // Profile facts and the node count/size are unaffected by this drawing preference.
 let links=displayPreferences.links?social:socialGraph({...g,edges:g.edges.filter(e=>!adultConnection(e))},state.occasions);
 let rails=selectSocialLinks(links,points,root,peoplePath,expanded);
 return {root,path:peoplePath,g,social,points,rails,ids:[...points.keys()],total:social.people.get(root)?.contacts.length||0}
}
function pairSummary(c){
 let d=routeRelation(c),s=[];
 if(c.statements.length)s.push(...contactTypes(c,d.a));
 if(c.shared.length)s.push(T('共同署名')+' · '+c.shared.length);
 if(c.occasions.length)s.push(T('同场书目')+' · '+c.occasions.length);
 return title(d.a)+(d.mode==='directed'?(d.mutual?' ↔ ':' → '):' · ')+title(d.b)+'\n'+s.join('　')+
  (c.shared.length?'\n'+c.shared.slice(0,3).map(w=>(markedNsfw(w.work)?'NSFW · ':'')+briefTitle(w.work,24)).join(' / '):'')
}
function showConnection(key,drawnPair=null){
 let p=drawnPair||contactGraph()?.pairs.get(key);
 if(!p)return;
 let d=routeRelation(p);
 let html='<div class="pairIntro">'+goLink(d.a)+'<span>'+(d.mode==='directed'?(d.mutual?'↔':'→'):T('与'))+'</span>'+goLink(d.b)+'</div>';
 const evidence=(es,label=T('核对出处'))=>'<button class="textlink" data-edges="'+esc(es.map(x=>x.id).join(','))+'">' +T(label)+' ↗</button>';
 for(let x of p.statements){
  const r=x.entry,link=r.kind==='link',source=S[r.refs?.[0]],href=source?.actual||source?.url;
  const stamps=href?.match(/\/web\/(\d{4})(\d\d)(\d\d)\d{6}/);
  const day=stamps?.slice(1,4).join('-');
  const original=id=>rawTitle(id)===title(id)?title(id):title(id)+'（'+rawTitle(id)+'）';
  const names=esc(original(x.a))+' → '+esc(original(x.b));
  const item=link?'<p class="siteDirection">'+esc(rawTitle(r.a))+' → '+esc(rawTitle(r.b))+'</p>':'';
  const stamp=[dateText(r.date),esc(T(r.date_kind||'')),day&&day!==r.date?''+T('存档于')+' '+dateText(day):''].filter(Boolean).join(' · ');
  const platform=r.kind==='bookmark'||r.kind==='follow';
  const direct=(link||platform)&&href?out(href,stamps?T('打开原站快照'):T('原始链接页')):'';
  const work=r.kind==='bookmark'&&N[r.work];
  const detail=work?goLink(r.work,title(r.work),'textlink')+' · '+dateText(work.date):
   platform?esc(r.platform):esc(T(r.label));
  html+='<div class="block directionNote"><h3>'+T(x.type)+'</h3><p>'+names+'</p>'+item+
   '<p>'+detail+'</p><small>'+(work?esc(r.platform)+' · ':'')+stamp+'</small><div class="row">'+evidence(x.rows)+(direct?' '+direct:'')+'</div></div>'
 }
 if(p.shared.length){
  html+='<h3 class="space">'+T('共同署名')+' · '+p.shared.length+'</h3><p class="hint">'+T('同一部作品的制作名单可以核对两人的分工。合志、合辑还会列出各自独立完成的部分。')+'</p>';
  for(let row of [...p.shared].sort((a,b)=>ordered(a.work,b.work))){
   const id=row.work;
   const editionRole=e=>e.editionDate?[T(e.editionDate===N[id].date?'初版':'网页版'),T(e.label),dateText(e.date)].join(' · '):T(e.label);
   const roles=es=>'<p class="pairRole"><b>'+esc(title(es[0].a))+'</b>　'+esc([...new Set(es.map(editionRole))].join('、'))+'</p>';
   let parts=(D.samples?.find(x=>x.id==='parts-'+id)?.pieces||[]).filter(x=>x.people.includes(d.a)&&x.people.includes(d.b));
   let joint=parts.length?'<p class="hint pairPart">'+T('同项署名')+' · '+esc(parts.map(x=>x.label).join('、'))+'</p>':'';
   const scope=row.a[0].editionDate||row.b[0].editionDate?T('同一作品，按版本列出署名'):T('这份名单中有 {0} 个个人署名',row.size);
   html+='<div class="block pairWork">'+goLink(id,title(id),'textlink')+roles(row.a)+roles(row.b)+joint+'<div class="between"><small>'+esc(scope)+'</small>'+evidence([...row.a,...row.b],T('两份署名'))+'</div></div>'
  }
 }
 if(p.occasions.length){
  html+='<h3 class="space">'+T('同场书目')+'</h3><p class="hint">'+T('两人署名的不同作品列于同一场次。实际到场情况待核。')+'</p>';
  for(let x of p.occasions)html+='<div class="entry">'+goLink(x.event,title(x.event),'textlink')+evidence(x.rows,T('核查两件作品'))+'</div>'
 }
 modal(T('两人的联系'),html+'<p class="space">'+correction('relation','',rawTitle(d.a)+' ↔ '+rawTitle(d.b),T('补充信息 / 关系勘误'))+'</p>')
}
// The metro map can open the same dated evidence without changing the current drawing.
const contactModels=new WeakMap();
function contactGraph(){
 if(!model?.g)return null;
 if(model.social)return model.social;
 if(!contactModels.has(model))contactModels.set(model,socialGraph(model.g,state.occasions));
 return contactModels.get(model)
}
function webDirection(pair,id){
 let send=false,receive=false;
 for(const s of pair.statements)if(s.entry.kind==='link'){
  if(s.a===id)send=true;
  if(s.b===id)receive=true
 }
 return {send,receive,mutual:send&&receive}
}
function contactTypes(p,id){
 const dir=webDirection(p,id),s=[];
 if(dir.mutual)s.push(T('↔ 互链'));
 else if(dir.send)s.push(T('→ 链向对方'));
 else if(dir.receive)s.push(T('← 对方链入'));
 for(const t of p.statements)if(t.entry.kind!=='link')s.push((t.a===id?'→ ':'← ')+T(t.type));
 return [...new Set(s)]
}
function showContacts(id=state.focus,filter='all'){
 let list=contactGraph()?.people.get(id)?.contacts;
 if(!list)return;
 const groups={all:T('全部'),send:T('链出'),receive:T('链入'),mutual:T('互链'),
  bookmark:T('公开收藏作品'),follow:T('平台关注')};
 const counts={all:list.length,send:0,receive:0,mutual:0,bookmark:0,follow:0};
 let items=[];
 for(const p of list){
  let dir=webDirection(p,id);
  for(const k of ['bookmark','follow'])dir[k]=p.statements.some(x=>x.entry.kind===k);
  for(let k of Object.keys(dir))if(dir[k])counts[k]++;
  if(filter==='all'||dir[filter])items.push(p)
 }
 items.sort((a,b)=>b.statements.length-a.statements.length||b.shared.length-a.shared.length||title(other(a,id)).localeCompare(title(other(b,id))));
 const nav=counts.send||counts.receive||counts.bookmark||counts.follow?'<div class="contactFilters" role="group" aria-label="'+T('按关系筛选')+'">'+
  Object.entries(groups).filter(([k])=>counts[k]).map(([k,label])=>'<button class="chip" data-contact-filter="'+k+'" data-who="'+esc(id)+'" aria-pressed="'+(k===filter)+'"'+(counts[k]?'':' disabled')+'>' +T(label)+' '+counts[k]+'</button>').join('')+'</div>':'';
 modal(T('与 {0} 相连的创作者',title(id)),'<p class="hint">'+(counts.send||counts.receive?T('以 {0} 的站点为准。链出和链入都包含互链。',esc(title(id))):T('当前范围共 {0} 位。',list.length))+'</p>'+nav+items.map(p=>{
  let k=other(p,id),s=[...contactTypes(p,id),...(p.shared.length?[T('共同署名')+' · '+p.shared.length]:[]),...(p.occasions.length?[T('同场书目')+' · '+p.occasions.length]:[])];
  return '<div class="entry contactEntry"><div>'+goLink(k,title(k),'textlink')+'<small>'+esc(s.join(' · '))+'</small></div><button data-connection="'+esc(p.key)+'" class="linkout">'+T('查看联系')+' ↗</button></div>'
 }).join(''))
}
function prettyScale(z){
 let v=100*z;
 return v>=10000?(v/100).toFixed(0)+'×':v>=1?Math.round(v)+'%':v>=.01?v.toFixed(2)+'%':'<.01%'
}
let relabelTimer;
function mapLevel(){return Math.round(Math.log2(camera.z)*5)}
function scheduleLabels(){
 clearTimeout(relabelTimer);
 relabelTimer=setTimeout(()=>{if(board?.model.social&&!board.interacting&&board.level!==mapLevel()&&state.page==='net')paintBoard()},110)
}
// Label coordinates are in text pixels. Index footprints once instead of scanning the map per word.
function labelIndex(){
 const grid=new Map();
 function cells(a,test,pad){
  let x0=Math.floor((a.x-a.w/2-pad)/96),x1=Math.floor((a.x+a.w/2+pad)/96);
  let y0=Math.floor((a.y-a.h/2-pad)/96),y1=Math.floor((a.y+a.h/2+pad)/96);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
   const k=x*65537+y,group=grid.get(k);
   if(test){
    if(group)for(const b of group)if(overlap(a,b,pad))return true
   }else if(group)group.push(a);else grid.set(k,[a])
  }
  return false
 }
 return {add:a=>cells(a,false,0),hit:(a,pad)=>cells(a,true,pad)}
}
const nameWidths=new Map();
document.fonts?.addEventListener('loadingdone',()=>nameWidths.clear());
function artistWidth(label,size,bold){
 const key=size+(bold?'!':' ')+label;
 let value=nameWidths.get(key);
 if(!value){
  value=labelWidth(label,size,bold)+5;
  nameWidths.set(key,value)
 }
 return value
}
function arrangeLabels(nodes,m,width,height){
 const z=Math.pow(2,(board?.level||0)/5);
 if(m.metro)return arrangeMetroLabels(nodes,m,width,height);
 const labels=new Map(),seen=labelIndex(),squares=labelIndex(),rows=[];
 const markerScale=z<1?Math.min(artistScaleLimit,Math.pow(z,-.35)):Math.pow(z,-.86);
 const textScale=z<1?Math.min(18,Math.pow(z,-.94)):1/z;
 for(const p of nodes.values()){
  p.ratio=markerScale;p.labelScale=textScale;
  const screenRadius=p.r*markerScale*z;
  // Only the explicit portrait preference can override the shared detail thresholds.
  p.detail=(p.active&&keepSelectedFace)||screenRadius>=12?2:screenRadius>=10?1:0;
  const size=(p.r+(p.emphasized?10:3))*2*markerScale/textScale+2;
  squares.add(rect(p.x/textScale,p.y/textScale,size,size));
  p.rank=10000*Number(p.active)+2200*Number(state.pins.includes(p.id))+500*Number(!!p.onPath)+Math.min(17,p.links/5)+Math.sqrt(p.stats.count)*8+(p.photo?22:0);
  if(!p.emphasized&&(z<.08||z<.2&&p.rank<31||z<.4&&p.rank<26||z<.6&&p.rank<16))continue;
  rows.push(p)
 }
 rows.sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id));
 for(const p of rows){
  const ls=[networkName(p.id,z<.55?10:17)],size=p.active?18:p.photo?16:z<.65?14:15,bold=!!(p.active||p.photo||p.onPath||p.stats.count>=5);
  const w=artistWidth(ls[0],size,bold),h=size+8;
  const x=p.x/textScale,y=p.y/textScale,r=(p.r+(p.emphasized?10:3))*markerScale/textScale+4;
  const places=[[0,r+h/2],[0,-r-h/2],[w/2+r,0],[-r-w/2,0],[w/2+r,r*.62+h/2],[-w/2-r,r*.62+h/2],[w/2+r,-r*.62-h/2],[-w/2-r,-r*.62-h/2]];
  let best=null;
  for(const [ox,oy] of places){
   const candidate=rect(x+ox,y+oy,w,h);
   if(seen.hit(candidate,8)||squares.hit(candidate,3))continue;
   best=candidate;break
  }
  if(!best&&p.active){
   for(let step=r+h/2+8;step<=220&&!best;step+=11)for(const angle of [-1,1,-.70,.70,-1.28,1.28,0,2]){
    const candidate=rect(x+Math.cos(angle*Math.PI/2)*step,y+Math.sin(angle*Math.PI/2)*step,w,h);
    if(!squares.hit(candidate,6)&&!seen.hit(candidate,7)){best={...candidate,leader:true};break}
   }
  }
  if(!best)continue;
  seen.add(best);
  labels.set(p.id,{x:best.x*textScale,y:best.y*textScale,w,h,size,bold,ls,leader:best.leader})
 }
 return labels
}
function artistLabel(p){
 const l=board.labels.get(p.id),c=p.c,scale=p.ratio,r=p.r;
 let text='';
 if(l){
  let t=p.labelScale,x=XY((l.x-p.x)/t),y=XY((l.y-p.y)/t+l.size*.35);
  let line='';
  if(l.leader){
   let atY=y-l.size*.35,d=Math.hypot(x,atY),u=(r+7)*scale/t/d;
   line='<path d="M'+XY(x*u)+' '+XY(atY*u)+' L'+x+' '+XY(atY)+'" fill="none" stroke="'+c+'" stroke-dasharray="3 3" stroke-width="1.2"/>'
  }
  text='<g transform="scale('+t+')">'+line+'<text class="stopName" font-size="'+l.size+'" font-weight="'+(l.bold?600:400)+'" text-anchor="middle" x="'+x+'" y="'+y+'">'+esc(l.ls[0])+'</text></g>'
 }
 return text
}
function artistBody(p){
 let id=p.id,focus=p.active,r=p.r,c=p.c,photo=p.photo,stats=p.stats,scale=p.ratio,letter=[...networkName(id)][0];
 let core='',text='',w=r-3.2,ring=p.outline||'transparent';
 if(focus||p.onPath||state.pins.includes(id))core+='<circle r="'+(r+9)+'" class="personHalo"/><circle r="'+(r+5)+'" class="personTrace"/>';
 if(p.detail===0){
  core+='<circle r="'+(r+1)+'" fill="'+c+'" stroke="transparent" stroke-width="6" class="mapDot"/>'
 }else{
 core+='<circle r="'+r+'" class="faceBase'+(photo&&p.detail===2?'':' initialDisc')+'" stroke="'+ring+'"/>';

 if(photo&&p.detail===2){
  let clip='crop-'+id.replace(/[^\w-]/g,'_'),pos=Number.parseFloat(photo.position||50)/100;
  let extra=Math.max(0,(photo.aspect||1)-1);
  core+='<clipPath id="'+clip+'"><circle r="'+w+'"/></clipPath><image href="./portrait/'+imageFile(photo)+'" x="'+XY(-w-2*w*extra*pos)+'" y="'+XY(-w)+'" width="'+XY(2*w*(1+extra))+'" height="'+XY(2*w)+'" clip-path="url(#'+clip+')" preserveAspectRatio="xMidYMid slice"/>'
 }else if(p.detail===2){
  core+='<text aria-hidden="true" class="personInitial" text-anchor="middle" y="'+(r*.32)+'" font-size="'+Math.round(r*.92)+'">'+esc(letter)+'</text>'
 }
 core+='<circle r="'+(r+4)+'" class="spotHit"/>';
 }
 text=artistLabel(p);
 return '<g transform="scale('+scale+')">'+core+'</g>'+text
}
function parkedDot(p){
 return '<circle r="'+p.r+'" fill="'+p.c+'"/>'
}
function artistStop(p){
 let id=p.id,focus=p.active,stats=p.stats,c=p.c;
 let cl='stop person credit'+(focus?' selected':'')+(p.onPath?' onRoute':'');
 return '<g class="'+cl+'" data-node="'+esc(id)+'" data-category="'+esc(stats.main.join(' / '))+'" tabindex="0" role="button" aria-label="'+esc(artistNames(id)+' · '+stats.main.map(k=>T(k)).join(' / '))+'" style="--point:'+c+'" transform="translate('+XY(p.x)+' '+XY(p.y)+')">' + (p.parked?parkedDot(p):artistBody(p))+'</g>'
}
function socialWireGeometry(r,a,b){
 let dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
 let bend=(hashText(r.a+r.b)%2?-1:1)*Math.min(32,d*.087);
 let x=(a.x+b.x)/2-dy/d*bend,y=(a.y+b.y)/2+dx/d*bend;
 let path='M'+XY(a.x)+' '+XY(a.y)+' Q'+XY(x)+' '+XY(y)+' '+XY(b.x)+' '+XY(b.y);
 function head(p){
  let t=Math.atan2(p.y-y,p.x-x),radius=(p.r+3)*p.ratio;
  return 'translate('+XY(p.x-Math.cos(t)*radius)+' '+XY(p.y-Math.sin(t)*radius)+') rotate('+XY(t*180/Math.PI)+') scale('+Math.min(p.labelScale,p.ratio*1.8)+')'
 }
 let heads=r.mode==='directed'?(r.mutual?[head(b),head(a)]:[head(b)]):[];
 return {path,heads}
}
function socialWire(i,r,a,b){
 const {path,heads}=socialWireGeometry(r,a,b);
 const tip=heads.map(t=>'<path class="arrowHead" d="M0 0l-10 -4.2 2.3 4.2 -2.3 4.2Z" transform="'+t+'"/>').join('');
 let cls='wire artistWire '+r.mode+(r.priority?' primaryWire':'')+(r.step?' stepWire':'')+(r.distance>600?' longWire':'');
 let summary=pairSummary(r.pair);
 return '<g data-proof="'+i+'" data-duo="'+esc(r.pair.key)+'" class="'+cls+'" role="button" aria-label="'+esc(summary)+'" tabindex="0"><path class="railStroke" d="'+path+'"/>'+tip+'<path d="'+path+'" class="hitWire"/></g>'
}
let keyCollapsed=matchMedia('(max-width: 650px), (max-height: 540px)').matches;
try{
 const pref=localStorage.getItem('atlas-key-collapsed');
 if(pref!==null)keyCollapsed=pref==='1';
}catch{}
function keyPanel(m){
 const host=$('.keyBox');if(!host||!m)return;
 host.classList.toggle('keyClosed',keyCollapsed);
 host.classList.toggle('metroKey',!!m.metro);
 host.setAttribute('aria-label',m.metro?T('地铁线图例'):T('关系网图例'));
 const h=keyCollapsed?T('展开图例'):T('收起图例');
 const header='<div class="legendHead"><button class="keyFold" type="button" data-act="foldKey" aria-label="'+h+'" title="'+h+'" aria-expanded="'+(!keyCollapsed)+'" aria-controls="legendBody">'+
  ico('list',16)+''+T('图例')+'<svg class="keyChevron" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
  (m.metro||keyCollapsed?'':'<button type="button" class="keyHelp" data-act="legend">'+T('查看说明')+' ↗</button>')+'</div>';
 let rows=m.metro?m.lines.map((l,i)=>'<button data-go="'+esc(l.id)+'" class="lineKey" style="--t:'+l.color+'"><b>'+pad(i+1)+'</b>'+nsfw(l.id)+esc(l.name)+'</button>').join(''):socialLegend(m);
 host.innerHTML=header+'<div id="legendBody"'+(keyCollapsed?' hidden':'')+'>'+rows+'</div>'
}
function foldKey(){
 keyCollapsed=!keyCollapsed;
 try{localStorage.setItem('atlas-key-collapsed',keyCollapsed?'1':'0')}catch{}
 keyPanel(board?.model);$('.keyFold')?.focus({preventScroll:true})
}
// The key and guide read the same samples in the same order, including filtered views.
const legendConnections=[
 ['shared','共同署名','两人列在同一件作品的名单里。点线看作品和各自分工。'],
 ['repeat','多次共同署名','能核对两件或更多作品。'],
 ['directed','箭头方向','箭头从留下记录的人指向对方。公开收藏作品指向该作的作者，平台关注指向被关注者。点线查看提及、友链、收藏或关注的各自出处。'],
 ['occasion','同场书目','可在筛选里开启，指不同作品列于同一场次。']
];
function legendFields(m){
 const fields=new Set([...m.points.values()].filter(t=>D.outlines?.[t.id]!=='edge').flatMap(t=>t.stats.main));
 const samples=Object.entries(specialties).filter(([k])=>fields.has(k))
  .map(([k,color])=>[k,color,'fieldDot']);
 samples.push(['边缘',edgeOutline,'legendRing']);
 return samples.map(([label,color,style])=>'<span class="legendItem"><i aria-hidden="true" class="'+style+'" style="--t:'+color+'"></i>'+esc(T(label))+'</span>').join('')
}
function legendLine(mode,label){
 return '<span class="legendItem"><i aria-hidden="true" class="lineSample '+mode+'"></i>'+esc(T(label))+'</span>'
}
function socialLegend(m){
 return '<button type="button" class="categoryLegend" data-act="legend" title="'+T('查看头像描边与连线含义')+'">'+legendFields(m)+'</button>'+
 '<button type="button" data-act="legend" class="lineLegend" aria-label="'+T('连线图例')+'">'+legendConnections.map(([mode,label])=>legendLine(mode,label)).join('')+'</button>'
}
function artistLegend(){
 const fields=legendFields(board.model);
 const rows=legendConnections.map(([mode,label,detail])=>'<div>'+legendLine(mode,label)+'<p>'+esc(T(detail))+'</p></div>').join('');
 modal(T('头像与连线'),'<div class="legendGuide"><section><h3>'+T('头像轮廓')+'</h3><div class="guideFields">'+fields+'</div>'+
  '<p>'+T('头像轮廓取当前作品数最多的类别。打开档案中的「按作品核对」可查看统计依据。')+T('同人志和漫画合并计数。')+'</p>'+
  '<p>'+T('灰边表示手动标记的边缘创作者。')+'</p>'+
  '<p class="hint">'+T('有署名图、个人站图标或插画横幅时优先显示。首字表示代表图待核。可在右侧切换建议译名和原署名。悬停头像可查看两种写法。')+'</p></section>'+
  '<section><h3>'+T('连线图例')+'</h3><div class="guideLines">'+rows+'</div>'+
  '<p class="hint">'+T('总览优先保留能连起各组的关系。点头像，再点「相关创作者」展开全部可核查的联系人。')+'</p></section>'+
  '<section><h3>'+T('节点大小')+'</h3><p>'+T('打开开关，头像会随时间和筛选条件变化。连接人数按相邻创作者去重，作品数按有个人署名的作品去重。两项默认各占一半，数量越大，继续增加时尺寸变化越小。可在筛选中单选一项。')+'</p>'+
  '<h3>'+T('选中头像常显')+'</h3><p>'+T('缩小后，较小的头像简化为分类色点。打开此项可在任意比例下保留当前选中者的头像，缺图时保留首字。切换选中者时跟随移动。')+'</p></section></div>')
}

function ensureArtistInView(){
 let p=board?.nodes.get(model.root);if(!p)return;
 let x=p.x*camera.z+camera.x,y=p.y*camera.z+camera.y;
 if(Math.abs(x)>board.width/2-75||Math.abs(y)>board.height/2-90)recenter(false)
}
function exportSelection(){
 if(!board)return model.ids;
 let selected=new Set([state.focus,...state.pins,...state.path,...state.pair,...model.path]);
 for(let p of board.nodes.values()){
  if(Math.abs(p.x*camera.z+camera.x)<=board.width/2&&Math.abs(p.y*camera.z+camera.y)<=board.height/2)selected.add(p.id)
 }
 if(model.root)selected.add(model.root);
 for(let r of model.rails){
  if(!selected.has(r.a)||!selected.has(r.b))continue;
  for(let e of r.es){selected.add(e.a);selected.add(e.b)}
 }
 if(model.social)for(let e of visible)if(e.kind==='credit'&&selected.has(e.a))selected.add(e.b);
 return selected
}


const areaGroups=[
 ['jp','日本','日本篇及原有署名'],
 ['cn','中国','大陆、香港、澳门、台湾'],
 ['kr','韩国','韩国创作与出版记录'],
 ['other','其他地区','东南亚及其他地区']
];
function areaFor(id){return D.regions?.[id]?.cluster||'jp'}
function regionTools(){
 if(state.view!=='net'||!Object.keys(D.regions||{}).length)return '';
 return '<details class="areaNav"><summary aria-label="'+T('地区漫游')+'" title="'+T('选择地区')+'">'+
 '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2.2 5.2-5.2 2.2 2.2-5.2z"/></svg>'+T('地区')+''+
 '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg></summary>'+
 '<div class="areaList" role="group" aria-label="'+T('选择地区')+'"></div></details>'
}
function regionBoard(){
 const menu=$('.areaList'),pins=$('.areaPins');
 if(!menu||!board?.model.social||!pins)return;
 const collecting=new Set(D.collectingRegions||[]);
 const data=new Map(areaGroups.map(([id,label,description])=>[id,{id,label:T(label),description:T(description),collecting:collecting.has(id),points:[]}]));
 for(const point of board.nodes.values())data.get(areaFor(point.id))?.points.push(point);
 board.areas=data;
 const rows=[...data.values()];
 menu.innerHTML=rows.map(r=>r.collecting?
  '<button type="button" class="collectingRegion" disabled><span>'+r.label+'</span><small>'+T('资料收集中')+'</small></button>':
  '<button type="button" data-cluster="'+r.id+'"'+(r.points.length?'':' disabled')+'><span>'+r.label+'<small>'+r.description+'</small></span><b>'+r.points.length+'</b></button>').join('')+
 (rows.filter(r=>!r.collecting).length>1?'<button type="button" data-cluster="all">'+T('全部地区')+'<b>'+board.nodes.size+'</b></button>':'');
 pins.innerHTML=rows.filter(r=>!r.collecting&&r.points.length).map(r=>'<button type="button" data-cluster="'+r.id+'" title="'+T('移到{0}',r.label)+'">'+r.label+' <small>'+r.points.length+'</small></button>').join('');
 for(let el of pins.children){
  let r=data.get(el.dataset.cluster);
  r.el=el;
 }
 board.areaPins=pins;
 positionAreas()
}
function measureArea(r){
 if(!r?.points.length)return;
 let x0=Infinity,x1=-Infinity,top=Infinity,caption=Infinity;
 for(const point of r.points){
  x0=Math.min(x0,point.x);x1=Math.max(x1,point.x);top=Math.min(top,point.y);
  const name=board.labels.get(point.id);
  if(name)caption=Math.min(caption,name.y-name.h*point.labelScale/2)
 }
 r.x=(x0+x1)/2;r.y=top;r.caption=caption;r.labels=board.labels
}
function positionAreas(){
 if(!board?.areaPins)return;
 let show=camera.z<=.19&&board.width>0;
 if(board.areaPins.hidden===show)board.areaPins.hidden=!show;
 if(!show)return;
 for(let r of board.areas.values()){
  if(!r.el)continue;
  // Reuse the bounds while panning. A new label layout follows each zoom level or node drag.
  if(r.labels!==board.labels)measureArea(r);
  const x=board.width/2+camera.x+r.x*camera.z;
  const y=board.height/2+camera.y+Math.min(r.y*camera.z-29,r.caption*camera.z-20);
  r.el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)';
  const hidden=x<0||x>board.width||y<8||y>=board.height-5;
  if(r.el.hidden!==hidden)r.el.hidden=hidden
 }
}
function visitGroup(group){
 if(D.collectingRegions?.includes(group)){
  const row=areaGroups.find(([id])=>id===group);
  return toast((row?T(row[1])+' · ':'')+T('资料收集中'))
 }
 const menu=$('.areaNav');
 if(menu?.open){menu.open=false;menu.firstElementChild.focus({preventScroll:true})}
 if(!board?.areas||!board.model.social)return;
 const pts=group==='all'?[...board.nodes.values()]:board.areas.get(group)?.points;
 if(!pts?.length)return;
 const w=board.width,h=board.height,compact=w<820;
 const px=pts.map(p=>p.x),py=pts.map(p=>p.y);
 const x0=Math.min(...px),x1=Math.max(...px),y0=Math.min(...py),y1=Math.max(...py);
 const all=group==='all',overview=all||group==='jp';
 const top=compact?105:90,bottom=compact?76:88;
 const l=compact?(group==='cn'?54:34):100,rt=compact?(group==='cn'?54:40):overview?85:190;
 let z=clamp(Math.min(Math.max(110,w-l-rt)/(x1-x0+154),Math.max(110,h-top-bottom)/(y1-y0+152)),.003,1.15);
 if(h<310)z=Math.min(z,Math.max(70,h-76)/(y1-y0+120));
 const nx=(l-rt)/2,ny=h<310?12:(top-bottom)/2;
 flyCamera({x:nx-(x0+x1)*z/2,y:ny-(y0+y1)*z/2,z})
}
document.addEventListener('click',e=>{
 const menu=$('.areaNav');
 if(menu?.open&&!menu.contains(e.target))menu.open=false
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  const picker=$('.areaNav[open]');
  if(picker){picker.open=false;picker.firstElementChild.focus();e.stopImmediatePropagation()}
 }
},true);


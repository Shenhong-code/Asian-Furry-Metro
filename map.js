'use strict';
const colors=['#c46232','#b54655','#88526d','#d19526','#865134','#c97a55','#8b5c88','#a15137'];
const colorOf=k=>({credit:'#c14e25',work:'#3965b3',circle:'#83439f',site:'#b43c69',event:'#a46a0a'})[k]||colors[3];
function other(e,id){return e.a===id?e.b:e.a}
function shape(k){return '<i class="shape '+(k==='world'?'worldkind':k)+'" style="--c:'+colorOf(k)+'"></i>'}
function groupEdges(list,id){
 const g=new Map();for(let e of list){let k=other(e,id);if(!g.has(k))g.set(k,[]);g.get(k).push(e)}
 return [...g].map(([key,edges])=>({key,edges}));
}
function shortest(edges,start,end,via='all'){
 const g=new Map();
 function add(a,b,e){if(!g.has(a))g.set(a,[]);g.get(a).push([b,e])}
 for(let e of edges){
  if(['event','listing','public_remark'].includes(e.kind))continue;
  if(via==='credits'&&!['credit','candidate'].includes(e.kind))continue;
  if(via==='links'&&!['link','move','bookmark','follow'].includes(e.kind))continue;
  add(e.a,e.b,e);
  if(!['link','move','response','bookmark','follow'].includes(e.kind))add(e.b,e.a,e);
 }
 let q=[[start]],seen=new Set([start]);
 for(let p of q){let a=p.at(-1);if(a===end)return p;
  for(let [b] of g.get(a)||[])if(!seen.has(b)){seen.add(b);q.push([...p,b])}}
 return [];
}
function pairEdges(edges,a,b){return edges.filter(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a))}
function connected(edges,ids){return ids.every((id,i)=>i===0||pairEdges(edges,ids[i-1],id).some(e=>!['link','move','response','bookmark','follow'].includes(e.kind)||e.a===ids[i-1]))}

const shortLabels={n3:'四葉かげろう',n331:'Teaf',n330:'も～っと！かげろーまっしぐら。',n104:'Re:SPEC',n333:'Ferir',n334:'☆をかけるアドベンチャー',
 n8:'クロノアファンディスク',n32:'クロノアファンディスク 2',n57:'クロノアファンディスク 3',
 r14:'こどものころ、きいたことあるね',r16:'ざんねん!! わたしのCD…',n106:'かげろーまっしぐら。総集篇',n349:'リスパーク',
 'f-old':'ファナテイル',ruche:'ルシェカ',wood:'ファナテイルの森',griz:'グリゼラ',shart:'シャルティル',mem:'ウインザーの記憶…',
 win:'冬風書館',wold:'冬風書館 · 旧址',aero:'Aerogryph',grimoire:'GRIMOIRE',zodiac:'十二支ノ章',school:'THE SCHOOL LIFE!',thegame:'THE GAME',
 journey:'JOURNEY',anniv:'The Anniversary'};
function briefTitle(id,len=16){
 let t=translated(id)?title(id):shortLabels[id]||title(id).replace(/^\s*【価格改定版】/,'').split(' / ')[0];
 return [...t].length>len?[...t].slice(0,len).join('')+'…':t
}
function graphOf(edges){
 let graph=new Map(),pairs=new Map();
 function add(a,b,e){if(!graph.has(a))graph.set(a,new Map());let g=graph.get(a);if(!g.has(b))g.set(b,[]);g.get(b).push(e)}
 for(let e of edges){
  if(e.a===e.b)continue;
  add(e.a,e.b,e);add(e.b,e.a,e);
  let key=[e.a,e.b].sort().join('~');
  if(!pairs.has(key))pairs.set(key,[]);
  pairs.get(key).push(e)
 }
 const near=id=>[...(graph.get(id)?.keys()||[])];
 const between=(a,b)=>graph.get(a)?.get(b)||[];
 const degree=k=>graph.get(k)?.size||0;
 return {near,between,degree,pairs,graph,edges}
}
function rankNeighbor(g,id,k){
 let e=g.between(id,k);
 return (state.pins.includes(k)?1e3:0)+(e.some(x=>x.status==='direct')?12:0)+(P[k]?9:0)+Math.min(18,g.degree(k))-
  (N[k].kind==='event'?15:0)-(e.some(x=>x.kind==='public_remark')?25:0)
}
function nearSort(g,id){
 return g.near(id).sort((a,b)=>rankNeighbor(g,id,b)-rankNeighbor(g,id,a)||a.localeCompare(b))
}
function hashText(v){let x=5381;for(let i=0;i<v.length;i++)x=((x<<5)+x+v.charCodeAt(i))|0;return Math.abs(x)}
const point=(id,x,y,opts={})=>({id,x,y,...opts});
const ordered=(a,b)=>(N[a].date||'9999').localeCompare(N[b].date||'9999')||a.localeCompare(b);
function thin(arr,max,need=[]){
 if(arr.length<=max)return arr;
 let order=new Set(need.filter(k=>arr.includes(k)).slice(0,max));
 for(let n=0;n<max&&order.size<max;n++)order.add(arr[Math.round(n*(arr.length-1)/(max-1))]);
 for(let k of arr)if(order.size<max)order.add(k);
 return arr.filter(k=>order.has(k))
}
function metro(g,root,expanded,path){
 let points=new Map(),rails=[],lines=[];
 let put=(k,x,y,extra={})=>{if(!points.has(k))points.set(k,point(k,x,y,extra));return points.get(k)};
 let route=path.length>1;
 const vertical=route&&!expanded&&typeof innerWidth!=='undefined'&&innerWidth<=680;
 let all=g.near(root),works=all.filter(k=>N[k].kind==='work'&&g.between(root,k).some(e=>e.a===root&&['credit','circle','creator'].includes(e.kind))).sort(ordered);
 let byWorks=!route&&works.length>0&&['credit','circle'].includes(N[root].kind);
 let stations=route?path:byWorks?works:nearSort(g,root);
 const fav=root==='n3'?['n8','n328','n57','n330','r12','r16','r15','n254','n334']:[root];
 let show=route||expanded?stations:thin(stations,9,[state.focus,...fav,stations.at(-1)].filter(Boolean));
 let horizon=route?[...show]:[root,...show];
 let width=clamp(1120/Math.max(1,horizon.length-1),130,213);
 let start=-width*(Math.min(10,horizon.length)-1)/2;
 let up=horizon.length>6?Math.floor(horizon.length*.51):-6;
 let lineColor='#c44d27';
 let mainName=route?T('发现线'):byWorks?briefTitle(root,17):T('相邻记录');
 lines.push({id:root,color:lineColor,name:mainName,count:show.length,total:stations.length});
 for(let i=0;i<horizon.length;i++){
  let k=horizon[i],x=start+width*i,y=(i===up||i===up+1)?-58:18;
  if(vertical){x=0;y=(i-(horizon.length-1)/2)*85}
  put(k,x,y,{main:true,badge:i===0&&!route,ls:[0],color:lineColor,heading:i%2===0?-1:1,onPath:route,vertical});
  if(!i)continue;
  let prev=horizon[i-1],es=route?g.between(prev,k):byWorks?[...(i>1?g.between(root,prev):[]),...g.between(root,k)]:g.between(root,k);
  let skip=i>1?stations.indexOf(k)-stations.indexOf(prev)-1:0;
  let info=route?'按选定路线换乘，原始方向见下方。':byWorks?mainName+'的作品按资料日期排列。'+(skip>0?'此段另有 '+skip+' 站，可展开全部。':''):mainName+' · 以'+title(root)+'为共同入口。';
  rails.push({a:prev,b:k,es,color:lineColor,info,metro:true,step:route})
 }
 let used=new Set(horizon),branches=0;
 let goals=horizon.length>=8?[2,4,7,8]:horizon.length>4?[1,3,horizon.length-1]:[1,2,0];
 if(expanded)goals=Array.from({length:Math.ceil(horizon.length/2)},(_,j)=>j*2+1);
 if(root==='n3'&&!route&&!expanded){
  let taken=['n328','n330','r15','n8','r16','n57'].map(k=>horizon.indexOf(k)).filter(i=>i>0);
  goals=[...new Set([...taken,...goals])]
 }
 let wished={n328:'amane',n330:'n331',r15:'shig',n57:'n9',r16:'midori',n8:'n9'};
 let intervals=[],maxBranches=expanded?9:route?0:3;
 for(let i of [...new Set([...goals,...horizon.map((_,j)=>j)])]){
  if(branches===maxBranches)break;
  if(i<0||i>=horizon.length||(!i&&!route))continue;
  let hub=horizon[i],at=points.get(hub),options=nearSort(g,hub).filter(k=>!used.has(k)&&N[k].kind!=='event');
  let valid=k=>g.near(k).filter(v=>!used.has(v)&&N[v].kind!=='event'&&(!byWorks||N[v].kind==='work'));
  if(byWorks)options=options.filter(k=>['credit','circle'].includes(N[k].kind));
  options.sort((a,b)=>Number(wished[hub]===b)-Number(wished[hub]===a)||Number(valid(b).length>0)-Number(valid(a).length>0)||Number(!!P[b])-Number(!!P[a]));
  let driver=options[0];if(!driver)continue;
  let side=branches%2===0?-1:1,dir=i>=horizon.length*.6?-1:1;
  let collide=s=>intervals.some(([x,sign])=>sign===s&&Math.abs(x-at.x)<370);
  if(collide(side))side=-side;
  if(collide(side))continue;
  let ls=lines.length,color=['','#426cc1','#7b4d9e','#bd375d','#cc851a','#874078','#874523','#85597c','#d06d39','#5a4c85'][ls];
  let more=valid(driver).sort(ordered);
  let chosen=thin(more,expanded?5:2,['n333','ruche','r10','r09'].filter(k=>more.includes(k)));
  let y=side<0?-183:194;
  let branchWorks=byWorks?[...chosen,hub].sort(ordered):[hub,...chosen];
  let prev=hub,upward=byWorks?branchWorks.indexOf(hub):0;
  let info='由 '+title(hub)+' '+T('换乘')+' '+title(driver)+'，'+(byWorks?'各站保留该署名在对应作品中的职责。':'支线按共同入口排列。');
  let seq=[...branchWorks.slice(0,upward).reverse(),...branchWorks.slice(upward+1)];
  // On a branch, the station nearest the interchange precedes the name plaque.
  if(upward===seq.length)seq=branchWorks.slice(0,-1).reverse();
  let badgeX=at.x-dir*77;
  put(driver,badgeX,y,{badge:true,ls:[ls],color,branch:true});used.add(driver);
  rails.push({a:driver,b:hub,es:g.between(driver,hub),color,metro:true,info});
  for(let t=0;t<seq.length;t++){
   let k=seq[t],x=at.x+dir*(98+140*t);
   put(k,x,y,{ls:[ls],color,heading:side,branch:true});
   used.add(k);
   rails.push({a:prev,b:k,es:[...g.between(driver,prev),...g.between(driver,k)],color,metro:true,info});prev=k;
  }
  at.ls.push(ls);at.heading=-side;at.interchange=true;
  lines.push({id:driver,color,name:briefTitle(driver),hub,total:more.length+1,count:seq.length+1});
  intervals.push([at.x,side]);branches++
 }
 // Keep every station browsable. Hidden segments must not leave click targets.
 if(!displayPreferences.links){
  rails=rails.filter(r=>!isNsfw(r.a)&&!isNsfw(r.b)).map(r=>({...r,es:r.es.filter(e=>!adultConnection(e))})).filter(r=>r.es.length);
  for(const p of points.values())if(p.interchange){
   p.ls=p.ls.filter(i=>i===0||rails.some(r=>r.color===lines[i].color&&(r.a===p.id||r.b===p.id)));
   p.interchange=p.ls.length>1
  }
 }
 return {root,path,g,points,rails,lines,ids:[...points.keys()],total:stations.length,metro:true}
}


let camera={x:0,y:0,z:1},motion=null,board=null,movedNodes=new Map(),labelContext;
// Store layout and manual offsets in the original frame. Only the network
// has a bearing. Its camera and point positions turn around the screen centre.
let networkAngle=0;
function wrapAngle(angle){
 const r=angle%360;
 return r>180?r-360:r<=-180?r+360:r
}
function rotatePoint(x,y,degrees){
 const radians=degrees*Math.PI/180,c=Math.cos(radians),s=Math.sin(radians);
 return [c*x-s*y,s*x+c*y]
}
// Signed sweep in screen coordinates. Inside a small central circle use
// tangential travel instead of angle so crossing the pivot cannot flip the map.
function turnSweep(ax,ay,bx,by){
 const cross=ax*by-ay*bx;
 if(!cross)return 0;
 const dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy;
 const radius2=64*64,dot=ax*bx+ay*by;
 const disc=radius2*len2-cross*cross;
 if(disc>0){
  const mid=-(ax*dx+ay*dy),half=Math.sqrt(disc);
  const enter=Math.max(0,(mid-half)/len2),leave=Math.min(1,(mid+half)/len2);
  if(enter<leave){
   const first=enter?Math.atan2(enter*cross,ax*(ax+dx*enter)+ay*(ay+dy*enter)):0;
   const last=leave<1?Math.atan2((1-leave)*cross,bx*(ax+dx*leave)+by*(ay+dy*leave)):0;
   return (first+cross*(leave-enter)/radius2+last)*180/Math.PI
  }
 }
 return Math.atan2(cross,dot)*180/Math.PI
}
function orientNodes(nodes,degrees,grid){
 if(!degrees)return;
 grid.clear();
 for(const p of nodes.values()){
  [p.x,p.y]=rotatePoint(p.x,p.y,degrees);
  insertArtist(grid,p);p.cell=artistCellKey(p.x,p.y)
 }
}
function angleReadout(angle){
 const button=$('[data-act="levelMap"]');
 if(!button)return;
 button.hidden=!angle||!board?.model.social;
 if(!button.hidden)button.lastElementChild.textContent=Math.round(angle)+'°'
}
function turnNetwork(delta){
 if(!board?.model.social)return;
 stopMotion();
 networkAngle=wrapAngle(networkAngle+delta);
 [camera.x,camera.y]=rotatePoint(camera.x,camera.y,delta);
 orientNodes(board.nodes,delta,packedBoards.get(board.nodes).grid);
 board.viewport=null;
 paintBoard();angleReadout(networkAngle)
}
const XY=v=>Number(v.toFixed(2));
function labelWidth(s,size,bold){
 if(!labelContext)labelContext=document.createElement('canvas').getContext('2d');
 labelContext.font=(bold?'600 ':'')+size+'px "Segoe UI",Juzhen,"Yu Gothic",serif';
 return Math.ceil(labelContext.measureText(s).width)+7
}
function rect(x,y,w,h){return {x,y,w,h}}
function overlap(a,b,pad=4){
 return Math.abs(a.x-b.x)*2<a.w+b.w+pad&&Math.abs(a.y-b.y)*2<a.h+b.h+pad
}
function makeBoard(model,width,height){
 let dx=clamp((width-158)/1185,.76,1.43),dy=clamp((height-132)/535,.68,1.44);
 if(model.metro){dx=clamp((width-224)/1185,.91,1.46);dy=clamp((height-160)/445,.71,1.5)}
 let nodes=new Map();
 for(let [key,p] of model.points){
  let delta=movedNodes.get(state.view+'-'+key)||[0,0],active=key===(model.social?model.root:state.focus);
  let r=model.metro?(p.interchange?12:8):creatorRadius(p);
  let x=p.x*dx+delta[0],y=p.y*dy+delta[1],c=p.color||colorOf(N[key].kind);
  const origin=[x-delta[0],y-delta[1]];
  if(model.social&&networkAngle)[x,y]=rotatePoint(x,y,networkAngle);
  nodes.set(key,{...p,x,y,r,c,active,origin})
 }
 let labels=new Map();
 return {nodes,labels,width,height,model}
}
function arrangeMetroLabels(nodes,model,width,height){
 let boxes=[],labels=new Map(),lines=[];
 for(let p of nodes.values()){
  let d=p.r*2+6;
  boxes.push(p.badge?rect(p.x,p.y,136,38):rect(p.x,p.y,d,d))
 }
 for(let r of model.rails){
  let a=nodes.get(r.a),b=nodes.get(r.b),len=Math.hypot(a.x-b.x,a.y-b.y);
  for(let i=12;i<len;i+=15)lines.push({x:a.x+(b.x-a.x)*i/len,y:a.y+(b.y-a.y)*i/len,w:2,h:2})
 }
 let rs=[...nodes.values()].sort((a,b)=>Number(b.active)-Number(a.active)||Number(!!b.onPath)-Number(!!a.onPath)||b.r-a.r);
 for(let p of rs){
  if(p.badge)continue;
  let bold=p.active||p.r>10||p.interchange,label=briefTitle(p.id,model.metro?14:18),size=model.metro?14:p.active?19:p.r>10?16:14;
  if(width<=780)size=Math.min(size,15);
  let ls=[label],w=labelWidth(label,size,bold),limit=model.metro?120:151;
  if(w>limit){
   const chars=[...label],word=/[\p{Script=Latin}0-9]/u;
   let best=w;
   for(let i=1;i<chars.length;i++){
    if(word.test(chars[i-1])&&word.test(chars[i]))continue;
    if(/[（(「『《【]/.test(chars[i-1])||/[、。，！):：!?）』」》】…]/.test(chars[i]))continue;
    let first=chars.slice(0,i).join('').trim(),second=chars.slice(i).join('').trim();
    let len=Math.max(labelWidth(first,size,bold),labelWidth(second,size,bold));
    if(len<best){best=len;ls=[first,second].filter(Boolean)}
   }
   w=Math.max(...ls.map(t=>labelWidth(t,size,bold)))
  }
  let h=ls.length*(size+4)+(markedNsfw(p.id)?16:0),gap=p.r+(model.metro?9:p.active?12:6),vx=gap+w/2,vy=gap+h/2;
  const loc={s:[0,vy],n:[0,-vy],e:[vx,0],w:[-vx,0],se:[vx-4,vy-5],sw:[4-vx,vy-5],ne:[vx-4,5-vy],nw:[4-vx,5-vy]};
  let tryDirs=p.vertical?(p.heading===-1?['w','e']:['e','w']):model.metro?(p.heading===-1?['n','s','ne','nw','se','sw']:['s','n','se','sw','ne','nw']):p.active?['s','n','e','w','sw','se','nw','ne']:['s','n','e','w','ne','se','sw','nw'];
  let best,rank=Infinity;
  for(let [j,d] of tryDirs.entries()){
   let [x,y]=loc[d],b=rect(p.x+x,p.y+y,w,h);
   let cost=j*(model.metro?12:2)+boxes.filter(r=>overlap(b,r,6)).length*1200;
   if(Math.abs(b.x)+w/2>width/2-14)cost+=180;
   if(Math.abs(b.y)+h/2>height/2-21)cost+=120;
   if(b.y< -height/2+84&&Math.abs(b.x)>width/2-340)cost+=440;
   if(b.y>height/2-73&&Math.abs(b.x)>width/2-281)cost+=420;
   if(!model.metro)cost+=lines.filter(r=>overlap(b,r,1)).length*1.6;
   if(cost<rank){rank=cost;best=b}
  }
  if(rank>=1050&&!p.active){
   let ok=false;
   for(let offset of [15,27,40,62]){
    for(let sign of [1,-1]){
     let box={...best,y:best.y+offset*sign};
     if(!boxes.some(r=>overlap(box,r,4))){best=box;ok=true;break}
    }
    if(ok)break
   }
  }
  boxes.push(best);
  labels.set(p.id,{...best,ls,size,bold})
 }
 return labels
}
function metroLine(a,b){
 let dx=b.x-a.x,dy=b.y-a.y,v=Math.abs(dy),h=Math.abs(dx),sx=Math.sign(dx),sy=Math.sign(dy);
 let c=Math.min(h,v),p='M'+XY(a.x)+' '+XY(a.y);
 if(v<2||h<2)return p+' L'+XY(b.x)+' '+XY(b.y);
 if(h>=v){
  let x=a.x+sx*(h-c)/2;
  return p+' H'+XY(x)+' L'+XY(x+c*sx)+' '+XY(b.y)+' H'+XY(b.x)
 }
 let y=a.y+sy*(v-c)/2;
 return p+' V'+XY(y)+' L'+XY(b.x)+' '+XY(y+c*sy)+' V'+XY(b.y)
}
function drawWire(i){
 let l=board.model.rails[i],a=board.nodes.get(l.a),b=board.nodes.get(l.b);
 if(!a||!b)return '';
 if(l.pair)return socialWire(i,l,a,b);
 let d,tip='';
 if(l.metro)d=metroLine(a,b);
 else{
  let dx=b.x-a.x,dy=b.y-a.y,dist=Math.max(1,Math.hypot(dx,dy));
  let bend=(hashText(a.id+b.id)%2?-1:1)*clamp(dist*.096,3,29);
  let x=(a.x+b.x)/2-dy/dist*bend,y=(a.y+b.y)/2+dx/dist*bend;
  d='M'+XY(a.x)+' '+XY(a.y)+' Q'+XY(x)+' '+XY(y)+' '+XY(b.x)+' '+XY(b.y);
  function arrow(p){
   let angle=Math.atan2(p.y-y,p.x-x);
   let t=p.r+3;
   return '<path class="arrowHead" d="M0 0l-8 -3.6L-6 0L-8 3.6Z" transform="translate('+XY(p.x-Math.cos(angle)*t)+' '+XY(p.y-Math.sin(angle)*t)+') rotate('+XY(angle*180/Math.PI)+')"/>'
  }
  tip=arrow(b)+(l.es.some(e=>e.a===b.id)?arrow(a):'')
 }
 let cls='wire '+(l.metro?'lineWire':l.priority?'nearWire':'farWire')+(l.step?' stepWire':'');
 if(l.es.some(e=>['candidate','secondary','conflict'].includes(e.status)))cls+=' weak';
 let name=l.es.map(e=>title(e.a)+' → '+title(e.b)+' · '+T(e.label)).join(' / ');
 return '<g data-proof="'+i+'" class="'+cls+'" style="--rail:'+(l.color||'')+'" role="button" aria-label="'+esc(name)+'" tabindex="0">'+
  '<path class="railStroke" d="'+d+'"/>'+tip+'<path d="'+d+'" class="hitWire"/></g>'
}
function routeNumber(n,x,y){
 return '<g class="routeNumber" aria-hidden="true" transform="translate('+XY(x)+' '+XY(y)+')"><circle r="10"/><text text-anchor="middle" y="4">'+n+'</text></g>'
}
function drawStop(p){
 if(board.model.social)return artistStop(p);
 let c=p.c,id=p.id,focus=id===state.focus,l=board.labels.get(id),r=p.r,badge=!!p.badge;
 let core='',txt='',want=p.ls?.[0]||0;
 let classes='stop '+N[id].kind+(focus?' selected':'')+(badge?' plaque':'')+(p.onPath?' onRoute':'');
 if(badge){
  let name=briefTitle(id,9),w=Math.max(87,labelWidth(name,15,true)+47);
  core='<rect x="'+(-w/2)+'" y="-17" width="'+w+'" height="34" rx="17" fill="var(--point)"/>'+
   '<circle cx="'+(-w/2+17)+'" r="10.5" fill="#fffae4"/><text text-anchor="middle" x="'+(-w/2+17)+'" y="4" class="badgeNo">'+pad(want+1)+'</text>'+
   '<text text-anchor="middle" x="13" y="5" class="badgeName">'+esc(name)+'</text>';
  if(markedNsfw(id))core+='<g transform="translate(0 -35)"><rect class="nsfwMap" x="-20" width="40" height="14" rx="4"/><text text-anchor="middle" class="nsfwLetters" y="10.2">NSFW</text></g>';
  if(focus)core='<rect x="'+(-w/2-5)+'" y="-22" width="'+(w+10)+'" height="44" rx="22" class="plateHalo"/>'+core
 }else{
  if(focus)core+='<circle r="'+(r+9)+'" class="halo"/><circle r="'+(r+4.5)+'" class="ring"/>';
  if(p.stepNumber)core+=routeNumber(p.stepNumber,0,0);
  else if(p.interchange)core+='<circle r="13" fill="#fffbee" stroke="#593925" stroke-width="2.8"/><circle r="7" fill="#fffcef" stroke="var(--point)" stroke-width="3.2"/>';
  else if(board.model.metro)core+='<circle r="'+r+'" fill="#fffbee" stroke="var(--point)" stroke-width="3.6"/>';
  else{
   let special=id===board.model.root;
   core+='<circle class="spot" r="'+r+'"/>';
   if(special)core+='<circle r="'+(r-4)+'" class="innerRing"/><text class="stopInitial" text-anchor="middle" y="6">'+esc([...briefTitle(id)][0])+'</text>';
   else if(p.r>=10||focus||N[id].kind==='circle')core+='<circle r="'+(r*.42)+'" fill="var(--point)"/>'
  }
  core+='<circle class="spotHit" r="'+Math.max(r+3,15)+'"/>';
  if(l){
   let x=XY(l.x-p.x),y=XY(l.y-p.y-(l.ls.length-1)*(l.size+4)/2+l.size*.34);
   if(markedNsfw(id))y-=7;
   txt='<text class="stopName"  font-size="'+l.size+'" font-weight="'+(l.bold?600:400)+'" text-anchor="middle">'+l.ls.map((s,i)=>'<tspan x="'+x+'" y="'+(y+i*(l.size+4))+'">'+esc(s)+'</tspan>').join('')+'</text>';
   if(markedNsfw(id)){
    let yy=y+(l.ls.length-1)*(l.size+4)+8;
    txt+='<g transform="translate('+x+' '+yy+')"><rect class="nsfwMap" x="-20" width="40" height="14" rx="4"/><text text-anchor="middle" class="nsfwLetters" y="10.2">NSFW</text></g>'
   }
  }
 }
 return '<g class="'+classes+'" data-node="'+esc(id)+'" tabindex="0" role="button" aria-label="'+esc((markedNsfw(id)?'NSFW · ':'')+kind(N[id].kind)+' · '+title(id))+'" style="--point:'+c+'" transform="translate('+XY(p.x)+' '+XY(p.y)+')">'+core+txt+'</g>'
}
// The rails and their accessible names are fixed for one board. Keep both
// paths in sync without replacing the focused group or resolving its proof.
function moveWire(i){
 const r=board.model.rails[i],a=board.nodes.get(r.a),b=board.nodes.get(r.b),el=board.wires[i];
 const {path,heads}=r.metro?{path:metroLine(a,b),heads:[]}:socialWireGeometry(r,a,b);
 el.firstElementChild.setAttribute('d',path);
 el.lastElementChild.setAttribute('d',path);
 heads.forEach((t,j)=>el.children[j+1].setAttribute('transform',t))
}
function indexBoard(ring){
 board.stops=new Map();
 board.wires=[...ring.querySelectorAll('[data-proof]')];
 for(const el of ring.querySelectorAll('[data-node]')){
  const id=el.dataset.node,p=board.nodes.get(id);
  board.stops.set(id,{el,edges:[],x:p.x,y:p.y,r:p.r,ratio:p.ratio,detail:p.parked?-1:p.detail,label:board.model.social&&!p.parked?artistLabel(p):''})
 }
 board.model.rails.forEach((r,i)=>{
  board.stops.get(r.a).edges.push(i);
  board.stops.get(r.b).edges.push(i)
 })
}
// Keep stable keyboard targets for the full map. Only create faces and names in an
// overscanned window, so following an author does not fetch every portrait in the archive.
function updateArtistWindow(layout=false){
 if(!board?.model.social||board.nodes.size<180||(!layout&&!board.stops))return;
 const markers=window.atlasReview?.markers;
 const z=camera.z,cx=-camera.x/z,cy=-camera.y/z,w=board.width/z,h=board.height/z;
 const old=board.viewport;
 if(!layout&&old&&Math.abs(cx-old.x)+w*.5<=old.w&&Math.abs(cy-old.y)+h*.5<=old.h&&z<old.z*1.6)return;
 const view=board.viewport={x:cx,y:cy,w:w*.78,h:h*.78,z};
 // Include displaced labels, large nodes and their hit targets.
 const side=view.w+300/z+72,top=view.h+216/z+72;
 for(const p of board.nodes.values()){
  const outside=!p.active&&!p.onPath&&!markers?.has(p.id)&&(Math.abs(p.x-cx)>side||Math.abs(p.y-cy)>top);
  if(outside===p.parked)continue;
  p.parked=outside;
  if(layout)continue;
  const slot=board.stops.get(p.id);
  if(outside){
   slot.el.innerHTML=parkedDot(p);slot.detail=-1;slot.label=''
  }else{
   slot.el.innerHTML=artistBody(p);slot.detail=p.detail;slot.label=artistLabel(p)
  }
 }
}
function refreshArtists(){
 const dirty=new Set();
 for(const p of board.nodes.values()){
  const view=board.stops.get(p.id),el=view.el;
  if(p.x!==view.x||p.y!==view.y){
   el.setAttribute('transform','translate('+XY(p.x)+' '+XY(p.y)+')');
   view.x=p.x;view.y=p.y;
   for(const i of view.edges)dirty.add(i)
  }else if(p.ratio!==view.ratio){
   for(const i of view.edges)if(board.model.rails[i].mode==='directed')dirty.add(i)
  }
  if(p.parked){
   if(view.detail!==-1)el.innerHTML=parkedDot(p);
   view.ratio=p.ratio;view.detail=-1;view.label='';continue
  }
  const label=artistLabel(p);
  if(view.detail!==p.detail){
   // Detail changes can add or remove the portrait. Keep the tab stop.
   el.innerHTML=artistBody(p);
   view.detail=p.detail
  }else{
   if(view.ratio!==p.ratio)el.firstElementChild.setAttribute('transform','scale('+p.ratio+')');
   if(view.label!==label){
    const previous=el.firstElementChild.nextElementSibling;
    if(previous)previous.outerHTML=label;
    else if(label)el.insertAdjacentHTML('beforeend',label)
   }
  }
  view.ratio=p.ratio;view.label=label
 }
 for(const i of dirty)moveWire(i)
}
function paintBoard(fixedId=''){
 let ring=$('.world');if(!ring||!board)return;
 clearTimeout(relabelTimer);
 board.level=mapLevel();
 if(board.model.social)settleBoard(board.nodes,board.model,board.level,fixedId);
 board.labels=arrangeLabels(board.nodes,board.model,board.width,board.height);
 updateArtistWindow(true);
 if(board.model.social&&board.stops&&board.translations===showTranslations&&
    [...board.nodes.values()].every(p=>p.r===board.stops.get(p.id).r)){
  refreshArtists()
 }else{
  ring.innerHTML='<g class="roads">'+board.model.rails.map((_,i)=>drawWire(i)).join('')+'</g><g class="stops">'+[...board.nodes.values()].sort((a,b)=>Number(!!a.onPath)-Number(!!b.onPath)||Number(a.active)-Number(b.active)).map(drawStop).join('')+'</g>';
  board.translations=showTranslations;
  indexBoard(ring)
 }
 mapProofs=board.model.rails;

 applyCamera()
}
// Render large outbound zoom gestures as one lightweight layer. The SVG
// stays in place for focus and hit testing and takes over again at rest.
function drawOverview(layer,w,h){
 let canvas=board.preview;
 if(!canvas){
  canvas=board.preview=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.width=w;canvas.height=h;
  layer.after(canvas)
 }
 const ctx=canvas.getContext('2d');
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 const z=camera.z,far=z<.30,wide=z<.15;
 ctx.setTransform(z,0,0,z,w/2+camera.x,h/2+camera.y);
 const minX=(-w/2-camera.x)/z-96,maxX=(w/2-camera.x)/z+96,minY=(-h/2-camera.y)/z-96,maxY=(h/2-camera.y)/z+96;
 for(const r of board.model.rails){
  if(far&&r.detail)continue;
  const a=board.nodes.get(r.a),b=board.nodes.get(r.b);
  if(Math.min(a.x,b.x)>maxX||Math.max(a.x,b.x)<minX||Math.min(a.y,b.y)>maxY||Math.max(a.y,b.y)<minY)continue;
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
  const bend=(hashText(r.a+r.b)%2?-1:1)*Math.min(32/d,.087);
  ctx.lineWidth=(r.step||!far?r.ink.width:Math.max(.63,r.ink.width*(wide?.5:.7)))/z;
  ctx.strokeStyle=r.ink.color;
  ctx.globalAlpha=r.ink.alpha*(board.model.path.length>1&&!r.step?.15:far&&!r.step&&!r.priority?.81:1);
  if(r.mode==='occasion')ctx.setLineDash([4/z,6/z]);
  ctx.beginPath();ctx.moveTo(a.x,a.y);
  ctx.quadraticCurveTo((a.x+b.x)/2-dy*bend,(a.y+b.y)/2+dx*bend,b.x,b.y);ctx.stroke();
  if(r.mode==='occasion')ctx.setLineDash([])
 }
 ctx.globalAlpha=1;
 for(const p of board.nodes.values()){
  if(p.x<minX||p.x>maxX||p.y<minY||p.y>maxY)continue;
  const radius=p.r*p.ratio;
  ctx.globalAlpha=board.model.path.length>1&&!p.onPath?.23:1;
  ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fillStyle=p.c;ctx.fill();
  if(p.active||p.onPath){
   ctx.strokeStyle=p.onPath?'#c64c1e':'#f5c054';ctx.lineWidth=3/z;ctx.stroke();
   const image=board.stops.get(p.id).el.querySelector('image');
   if(image&&keepSelectedFace){
    ctx.save();ctx.clip();
    try{ctx.drawImage(image,p.x-radius,p.y-radius,radius*2,radius*2)}catch{}
    ctx.restore()
   }
  }
 }
 if(canvas.hidden)canvas.hidden=false
}
// Pan and wheel gestures move the existing SVG layer as a unit. Commit to
// world coordinates on release or at rest to restore non-scaling strokes.
let cameraIdle;
const layerSize=1.5;
function applyCamera(preview=false){
 const group=board?.world;if(!group?.isConnected)return;
 const svg=group.ownerSVGElement,layer=svg.parentElement,base=board.baseCamera;
 if(board.model.social){
  const density=camera.z<.15?'wide':camera.z<.30?'far':'local';
  if(group.dataset.density!==density)group.dataset.density=density
 }else if(group.dataset.density)delete group.dataset.density;
 const {width:w,height:h}=board;
 const x=XY(camera.x+w/2),y=XY(camera.y+h/2),k=base?camera.z/base.z:1;
 const dx=base?camera.x-base.x*k:0,dy=base?camera.y-base.y*k:0;
 clearTimeout(cameraIdle);
 const overview=preview&&base&&board.model.social&&board.nodes.size>=180&&camera.z<.69&&camera.z<.77*2**(board.level/5);
 if(overview){
  layer.style.opacity='0';layer.style.contain='none';
  layer.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+k+')';
  drawOverview(layer,w,h)
 }else if(preview&&base&&k<=6&&
    Math.abs(dx)+w/2<=w*k*layerSize/2&&Math.abs(dy)+h/2<=h*k*layerSize/2){
  layer.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+k+')';
  cameraIdle=setTimeout(()=>{if(layer.isConnected&&layer.style.transform&&!board.interacting)applyCamera()},180)
 }else{
  if(layer.style.transform)layer.style.transform='';
  if(!base||base.x!==camera.x||base.y!==camera.y||base.z!==camera.z){
   group.setAttribute('transform','translate('+x+' '+y+') scale('+camera.z+')');
   board.baseCamera={...camera}
  }
 }
 if(!overview&&board.preview&&!board.preview.hidden){
  board.preview.hidden=true;layer.style.opacity='';layer.style.contain='paint'
 }
 // During zoom, keep simple offscreen dots until the final detail level.
 const relabel=board.model.social&&board.level!==mapLevel();
 if(!relabel)updateArtistWindow();
 positionAreas();
 let scale=board.scale,pct=prettyScale(camera.z);if(scale&&scale.textContent!==pct)scale.textContent=pct;
 if(!board.interacting&&relabel)scheduleLabels();
 const dots=layer.previousElementSibling;
 dots.style.transform='translate3d('+(camera.x%25)+'px,'+(camera.y%25)+'px,0)'
}
function stopMotion(){if(motion)cancelAnimationFrame(motion);motion=null}
function flyCamera(next){
 stopMotion();
 let t=performance.now(),old={...camera};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){camera=next;applyCamera();return}
 function frame(now){
  let part=clamp((now-t)/320,0,1),q=1-Math.pow(1-part,3);
  for(let k of ['x','y','z'])camera[k]=old[k]+(next[k]-old[k])*q;
  applyCamera(part<1);if(part<1)motion=requestAnimationFrame(frame);else motion=null
 }
 motion=requestAnimationFrame(frame)
}
function recenter(animate=true){
 let p=board?.nodes.get(model?.social?model.root:state.focus);
 if(!p&&model?.metro&&visible.some(e=>e.a===state.focus||e.b===state.focus)){
  state.anchor='';state.path=[];state.pair=[];updateCanvas();p=board?.nodes.get(state.focus)
 }
 if(!p){toast(T('这个时段没有所选节点的记录'));return}
 let z=camera.z<.42||camera.z>3?1:camera.z;
 let next={x:-p.x*z,y:-p.y*z,z};
 if(animate)flyCamera(next);else{camera=next;applyCamera()}
}
function zoomAt(factor,x,y){
 let z=clamp(camera.z*factor,1/65536,65536),t=z/camera.z;
 camera.x=(camera.x-x+board.width/2)*t+x-board.width/2;
 camera.y=(camera.y-y+board.height/2)*t+y-board.height/2;
 camera.z=z
}
function scaleMap(factor,x=board.width/2,y=board.height/2,preview=false){
 stopMotion();zoomAt(factor,x,y);applyCamera(preview)
}
function visitStep(id){
 const p=board?.nodes.get(id);
 if(!p?.onPath)return;
 const z=Math.max(camera.z,.92);
 flyCamera({x:-p.x*z,y:-p.y*z,z})
}
function fitPath(animate=true){
 if(!board?.model.path?.length)return;
 const pts=board.model.path.map(id=>board.nodes.get(id)).filter(Boolean);
 if(!pts.length)return;
 const x=pts.map(p=>p.x),y=pts.map(p=>p.y);
 const l=Math.min(...x),r=Math.max(...x),t=Math.min(...y),b=Math.max(...y);
 const {width:w,height:h}=board,vertical=pts[0].vertical;
 const side=vertical?Math.min(140,w*.38):Math.min(137,w*.21);
 const top=Math.min(h*.39,Math.max(144,($('.pathCrumb')?.offsetHeight||0)+105)),bottom=Math.min(h*.23,92);
 const z=clamp(Math.min((w-side*2)/Math.max(1,r-l),(h-top-bottom)/Math.max(1,b-t)),1/65536,1.15);
 const view={x:-(r+l)*.5*z,y:(top-bottom)*.5-(b+t)*.5*z,z};
 if(animate)flyCamera(view);else camera=view
}
function resetMap(){
 if(!board||!board.nodes.size)return;
 if(board.areas)return visitGroup('all');
 let pts=[...board.nodes.values()],x=pts.map(p=>p.x),y=pts.map(p=>p.y);
 let l=Math.min(...x),r=Math.max(...x),top=Math.min(...y),bot=Math.max(...y);
 let z=clamp(Math.min((board.width-156)/(r-l+100),(board.height-200)/(bot-top+65)),.003,1.18);
 flyCamera({x:-(l+r)/2*z,y:-(top+bot)/2*z,z})
}

function bindPan(stage){
 const pointers=new Map();
 let drag=null,suppress=false,frame=0,changedNode='',box;
 const tip=$('.mapTip');
 let anchoredTip=null,litId='',lit=[];
 // Only touch the hovered creator's drawn links. No full-map query during a drag.
 function traceNode(id){
  if(litId===id)return;
  for(const el of lit)el.classList.remove('traced');
  lit=[];litId=id;
  if(!id||!board?.model.social)return;
  for(const i of board.stops?.get(id)?.edges||[]){
   const r=board.model.rails[i];
   if(r.mode!=='directed'&&r.bond.level<3)continue;
   const el=board.wires[i];
   el.classList.add('traced');lit.push(el)
  }
 }
 // A clipped HTML layer gives the compositor a bounded overscan area.
 const svg=stage.querySelector('#chart'),layer=document.createElement('div');
 const margin=(layerSize-1)*50;
 layer.style.cssText='position:absolute;inset:-'+margin+'%;contain:paint;will-change:transform';
 svg.style.cssText='inset:'+margin/layerSize+'%;width:'+100/layerSize+'%;height:'+100/layerSize+'%;overflow:visible';
 const dots=document.createElement('div');
 dots.className='mapGrid';
 svg.before(dots,layer);layer.append(svg);
 function hideTip(){traceNode('');anchoredTip=null;if(tip&&!tip.hidden)tip.hidden=true}
 function showTip(el,e){
  if(!el||!tip||drag||e.pointerType==='touch'||$('#sheet')?.classList.contains('open')){hideTip();return}
  // Creator cards are anchored to a stationary icon, not the pointer.
  if(!tip.hidden&&anchoredTip===el&&!motion)return;
  anchoredTip=null;
  traceNode(el.dataset.node||'');
  let text='',names='';
  if(el.dataset.node){
   let id=el.dataset.node;
   text=(markedNsfw(id)?'NSFW · ':'')+kind(N[id].kind)+' · '+title(id)+(translated(id)?'\n'+T('原题')+'　'+rawTitle(id):'');
   let p=board.nodes.get(id);
   if(isArtist(id)){
    const raw=rawTitle(id),zh=localNames[id]||raw;
    const label=raw===zh?T('沿用原名'):T('建议译名');
    names='<div class="nameRows"><small>'+T('原署名')+'</small><b lang="'+esc(N[id].lang||'und')+'">'+esc(raw)+'</b><small>'+label+'</small><b lang="'+uiLanguage+'">'+esc(zh)+'</b></div>';
    const stats=p?.stats||roleStats(board.model.g.edges.filter(r=>r.a===id));
    const contacts=board.model.social?.people.get(id)?.contacts.length;
    text=(contacts!=null?T('连接 {0} 人',contacts)+'　':'')+T('作品 {0} 件',stats.count);
    const arrows=board.model.arrowCounts?.get(id);
    if(arrows)text+='\n'+arrows;
    text+='\n'+(stats.fields.length?stats.fields.map(([k,v])=>roleLabel(k)+' '+v.length).join(' · '):T('暂无作品分类'))
   }
   let shared=p?.ls||[];
   if(shared.length>1)text+='　'+T('换乘')+' '+shared.map(i=>board.model.lines[i].name).join(' / ')
  }else{
   let r=mapProofs[Number(el.dataset.proof)];if(!r)return;
   text=r.pair?pairSummary(r.pair):[...new Set(r.es.map(a=>title(a.a)+' → '+title(a.b)+'　'+T(a.label)))].join('\n')
  }
  const html=names+(names?'<div class="tipFacts">'+esc(text)+'</div>':esc(text));
  if(tip._copy!==html){tip.innerHTML=html;tip._copy=html}
  tip.hidden=false;
  const box=stage.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,x=e.clientX-box.left,y=e.clientY-box.top;
  const anchor=names&&el.querySelector('.spotHit,rect,.faceBase,.mapDot')?.getBoundingClientRect();
  if(anchor&&!motion)anchoredTip=el;
  const right=anchor?anchor.right-box.left+14:x+15,left=anchor?anchor.left-box.left-14:x-16;
  const tx=right+w<=box.width-7?right:left-w,ty=anchor?anchor.top-box.top+anchor.height/2-h/2:y+17;
  const placeAbove=tx<5&&anchor;
  const top=placeAbove?(anchor.top-box.top-h>12?anchor.top-box.top-h-11:anchor.bottom-box.top+13):ty;
  tip.style.left=clamp(tx,5,box.width-w-7)+'px';
  tip.style.top=clamp(top,3,box.height-h-7)+'px'
 }
 // A gesture can pass from one finger to two and back without a new tap.
 // Only the first press can start a node drag. All subsequent presses pan.
 function pinch(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2-box.left,y:(a.y+b.y)/2-box.top,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function moveNode(){
  const {point,dx,dy}=drag;
  const p=board.nodes.get(point.id);
  if(!p)return;
  let x=point.x+dx/camera.z,y=point.y+dy/camera.z;
  if(board.model.social)({x,y}=constrainArtist(p,x,y));
  if(p.x===x&&p.y===y)return;
  const l=board.labels.get(p.id);
  if(l){l.x+=x-p.x;l.y+=y-p.y}
  p.x=x;p.y=y;changedNode=p.id;
  const [u,v]=board.model.social&&networkAngle?rotatePoint(x,y,-networkAngle):[x,y];
  movedNodes.set(state.view+'-'+p.id,[u-p.origin[0],v-p.origin[1]]);
  const view=board.stops.get(p.id);
  view.el.setAttribute('transform','translate('+XY(x)+' '+XY(y)+')');
  view.x=x;view.y=y;
  for(const i of view.edges)moveWire(i)
 }
 // During a right drag, move the wire layer and simple dots together.
 // Each portrait, name and review badge keeps its screen orientation.
 function beginTurn(){
  if(board.level!==mapLevel())paintBoard();
  else applyCamera();
  const world=board.world,upright=[];
  for(const view of board.stops.values()){
   if(view.detail===2||view.label||view.el.classList.contains('onRoute')||view.el.hasAttribute('aria-description'))
    upright.push([view.el,view.el.getAttribute('transform')])
  }
  const pins=board.areaPins;
  if(pins)pins.style.visibility='hidden';
  drag.preview={world,base:world.getAttribute('transform'),upright,pins};
  stage.style.cursor='grabbing'
 }
 function previewTurn(){
  if(board!==drag.owner)return;
  const {world,base,upright}=drag.preview,degrees=drag.angle;
  world.setAttribute('transform','rotate('+degrees+' '+board.width/2+' '+board.height/2+') '+base);
  for(const [el,translate] of upright)el.setAttribute('transform',translate+' rotate('+(-degrees)+')');
  angleReadout(wrapAngle(networkAngle+degrees))
 }
 function finishTurn(){
  const {world,base,upright,pins}=drag.preview;
  if(pins)pins.style.visibility='';
  if(board!==drag.owner)return;
  world.setAttribute('transform',base);
  for(const [el,translate] of upright)el.setAttribute('transform',translate);
  turnNetwork(Math.round(drag.angle))
 }
 function renderFrame(){
  frame=0;
  if(!stage.isConnected||!board)return;
  if(drag?.turn&&drag.moving)previewTurn();
  else if(drag?.point&&drag.moving)moveNode();
  else applyCamera(true)
 }
 function queueFrame(){if(!frame)frame=requestAnimationFrame(renderFrame)}
 function flush(){
  if(!frame)return;
  cancelAnimationFrame(frame);renderFrame()
 }
 stage.onwheel=e=>{
  if(!board)return;
  e.preventDefault();
  if(drag)return;
  stopMotion();hideTip();clearTimeout(relabelTimer);clearTimeout(cameraIdle);
  const r=board.wheelBox??=stage.getBoundingClientRect();
  zoomAt(Math.exp(-clamp(e.deltaY,-180,180)*.0016),e.clientX-r.left,e.clientY-r.top);
  queueFrame()
 };
 function capture(id){
  try{stage.setPointerCapture(id)}catch{} // The pointer can already be up.
 }
 // Edge or a window switch can consume the release. Keep the last angle
 // seen with the right button held, then let the next input start afresh.
 function endTurn(){
  if(!drag?.turn)return;
  const pointerId=drag.id;
  done({type:'interrupted',pointerId});
  if(stage.hasPointerCapture(pointerId))stage.releasePointerCapture(pointerId)
 }
 function leavePage(){if(document.hidden)endTurn()}
 function startMoving(){
  clearTimeout(relabelTimer);clearTimeout(cameraIdle);
  board.interacting=true;suppress=true;
  stage.style.cursor='grabbing';
  for(const id of pointers.keys())capture(id)
 }
 stage.ondragstart=e=>e.preventDefault();
 stage.oncontextmenu=e=>{if(board?.model.social&&e.button===2)e.preventDefault()};
 stage.onpointerdown=e=>{
  const turn=e.pointerType==='mouse'&&board?.model.social&&
             (e.button===2||e.button===0&&e.ctrlKey);
  if(!board||drag?.turn||turn&&pointers.size||!turn&&e.button!==0&&e.button!==1)return;
  if(turn){
   e.preventDefault();capture(e.pointerId);
   window.addEventListener('blur',endTurn);
   window.addEventListener('pagehide',endTurn);
   document.addEventListener('visibilitychange',leavePage)
  }
  flush();pause();stopMotion();hideTip();
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>1){
   startMoving();drag={pinch:pinch(),moving:true};return
  }
  suppress=false;box=stage.getBoundingClientRect();
  const target=e.target.closest('[data-node],[data-proof]');
  const key=!turn&&dragNodes&&!e.shiftKey&&e.button===0&&target?.dataset.node;
  const pose=key&&board.nodes.get(key);
  drag={id:e.pointerId,turn,owner:board,point:pose&&{id:key,x:pose.x,y:pose.y},x:e.clientX,y:e.clientY,
        cx:camera.x,cy:camera.y,moving:false,threshold:e.pointerType==='touch'?7:4,
        tap:e.pointerType==='touch'&&target,start:e.timeStamp}
  if(turn){
   drag.buttonMask=e.button===2?2:1;
   drag.ox=box.left+box.width/2;drag.oy=box.top+box.height/2;
   drag.ux=drag.x-drag.ox;drag.uy=drag.y-drag.oy;drag.angle=0;
   // A press right on the pivot has no bearing. Keep horizontal control there.
   drag.center=Math.hypot(drag.ux,drag.uy)<3
  }
 };
 function track(e){
  const pos=pointers.get(e.pointerId);
  if(pos.x===e.clientX&&pos.y===e.clientY)return;
  pos.x=e.clientX;pos.y=e.clientY;
  if(drag.pinch){
   const curr=pinch(),last=drag.pinch;
   camera.x+=curr.x-last.x;camera.y+=curr.y-last.y;
   zoomAt(curr.d/last.d,curr.x,curr.y);
   drag.pinch=curr
  }else{
   const dx=pos.x-drag.x,dy=pos.y-drag.y;
   if(!drag.moving){
    if(dx*dx+dy*dy<drag.threshold**2)return;
    startMoving();drag.moving=true;
    if(drag.turn)beginTurn()
   }
   if(drag.turn){
    const x=pos.x-drag.ox,y=pos.y-drag.oy;
    drag.angle=drag.center?dx*(drag.y>drag.oy?-.5:.5):drag.angle+turnSweep(drag.ux,drag.uy,x,y);
    drag.ux=x;drag.uy=y
   }
   else if(drag.point){drag.dx=dx;drag.dy=dy}
   else{camera.x=drag.cx+dx;camera.y=drag.cy+dy}
  }
  queueFrame()
 }
 stage.onpointermove=e=>{
  if(drag?.turn&&drag.id===e.pointerId&&!(e.buttons&drag.buttonMask))return endTurn();
  if(pointers.has(e.pointerId)&&drag)track(e);
  else if(!drag)showTip(e.target.closest('[data-node],[data-proof]'),e)
 };
 function done(e){
  if(!pointers.has(e.pointerId))return;
  if(drag?.turn){
   window.removeEventListener('blur',endTurn);
   window.removeEventListener('pagehide',endTurn);
   document.removeEventListener('visibilitychange',leavePage);
   if(board!==drag.owner||!stage.isConnected){
    cancelAnimationFrame(frame);frame=0;
    pointers.clear();drag=null;stage.style.cursor='';return
   }
  }
  if(e.type==='pointerup')track(e);
  else suppress=true;
  pointers.delete(e.pointerId);
  if(pointers.size){
   if(pointers.size>1)drag={pinch:pinch(),moving:true};
   else{
    const [id,pos]=pointers.entries().next().value;
    drag={id,...pos,cx:camera.x,cy:camera.y,moving:true}
   }
   return
  }
  if(frame){cancelAnimationFrame(frame);frame=0;if(drag.point&&drag.moving)moveNode()}
  const tap=!suppress&&e.timeStamp-drag.start<600&&drag.tap;
  board.interacting=false;
  if(drag.turn&&drag.moving)finishTurn();
  else if(changedNode)paintBoard(changedNode);
  else if(drag.moving)applyCamera();
  changedNode='';stage.style.cursor='';drag=null;
  // Chrome can omit the native click when a tap follows a swipe immediately.
  if(tap?.isConnected)tap.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))
 }
 stage.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 stage.onpointerup=stage.onpointercancel=done;
 // A touch starts with implicit capture on the SVG child. Its loss bubbles
 // here as capture transfers to the stage. Only loss by the stage ends input.
 stage.onlostpointercapture=e=>{if(e.target===stage)done(e)};
 stage.onpointerleave=hideTip;
 stage.addEventListener('click',e=>{
  hideTip();
  // A drag may end without a browser click. Never swallow the next keyboard action.
  if(suppress&&e.detail>0){e.stopImmediatePropagation();e.preventDefault()}
  suppress=false
 },true);
 stage.onkeydown=e=>{
  if(drag?.turn)return;
  let target=e.target.closest('[data-node],[data-proof]');
  if(target&&['Enter',' '].includes(e.key)){e.preventDefault();target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
  if(e.key==='Home'){e.preventDefault();recenter();return}
  if(['+','=','-'].includes(e.key)){e.preventDefault();scaleMap(e.key==='-'?.82:1.22);return}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();
   camera.x+=e.key==='ArrowRight'?-75:e.key==='ArrowLeft'?75:0;
   camera.y+=e.key==='ArrowDown'?-75:e.key==='ArrowUp'?75:0;applyCamera()
  }
 };
 stage.onfocusout=hideTip;
 stage.onfocusin=e=>{
  let p=board?.nodes.get(e.target.dataset?.node);
  if(!p||!e.target.matches(':focus-visible'))return;
  let x=camera.x+p.x*camera.z,y=camera.y+p.y*camera.z;
  const pan=Math.abs(x)>board.width/2-75||Math.abs(y)>board.height/2-80;
  if(pan)flyCamera({x:-p.x*camera.z,y:-p.y*camera.z,z:camera.z});
  const box=stage.getBoundingClientRect();
  showTip(e.target,{clientX:box.left+board.width/2+(pan?0:x),clientY:box.top+board.height/2+(pan?0:y)})
 }
}
function drawMap(m,es,preserve=false){
 let stage=$('.mapwrap');if(!stage)return;
 stopMotion();
 if(board?.preview){
  board.preview.remove();
  const layer=stage.querySelector('#chart').parentElement;
  layer.style.opacity='';layer.style.contain='paint'
 }
 board=makeBoard(m,stage.clientWidth,stage.clientHeight);
 board.world=stage.querySelector('.world');board.scale=$('.zoomPct');
 board.world.classList.toggle('showPath',m.path.length>1);
 if(!preserve){
  camera={x:0,y:0,z:1};
  if(innerWidth<850)camera.z=.85;
  if(m.path.length&&m.path.length>6&&innerWidth>=1160)camera.z=.86;
  if(m.path.length>1){
   if(m.social)settleBoard(board.nodes,m,mapLevel());
   fitPath(false)
  }else if(m.social&&m.root&&m.points.has(m.root))recenter(false);
  else if(m.metro&&state.focus===m.root&&m.points.size>2&&!m.path.length&&
     (innerWidth<900||board.width/2+board.nodes.get(m.root)?.x<80)){
   // Start a narrow display near the beginning of the main line. Leave the
   // explicit return control centered on the chosen stop.
   let start=board.nodes.get(m.root);
   if(start){
    camera.z=clamp(board.width/502,.73,.93);
    camera.x=Math.min(80,board.width*.21)-board.width/2-start.x*camera.z;
    camera.y=-start.y*camera.z
   }
  }else if(m.metro&&(innerWidth<900||state.focus!==m.root)&&!m.path.length&&m.points.has(state.focus))recenter(false)
 }
 paintBoard();
 angleReadout(networkAngle);
 keyPanel(m);
 regionBoard();
}


'use strict';
let sheetStack=[],sheetMode='front',sheetCat='全部',sheetYear='';
function within(date){return state.mode==='unknown'?!date:dateFits(date,'until')}
function byDate(a,b){return String(a.date||'9999').localeCompare(String(b.date||'9999'))}
function newAt(d){
 return !!d&&(state.month?d.slice(0,7)===cutOff():d.slice(0,4)===String(state.year))
}
const dateText=raw=>raw?esc(raw).replace(/-/g,'.'):'';
const stampNew=d=>newAt(d)?'<span class="sticker">'+T('新增')+'</span>':'';
function contributionDate(item,person){
 const work=N[item.key];
 const first=item.edges.filter(e=>e.a===person&&e.kind==='credit'&&e.date).sort(byDate)[0];
 return first&&(first.creditObserved||first.editionDate||work.versions?.some(v=>v.date===first.date))?first.date:work.date
}
function contactVisible(field){
 return field.kind==='刊载联络'&&field.value&&field.date&&within(field.date)&&allowed(field.work)
}
function dataFor(id){
 let n=N[id],p=P[id],actor=['credit','circle'].includes(n.kind);
 let es=D.edges.filter(e=>(e.a===id||e.b===id)&&passes(e,true)).sort(byDate);
 let related=groupEdges(es,id).filter(x=>nodeAllowed(N[x.key]));
 let works=related.filter(x=>x.edges.some(e=>e.a===id&&['credit','circle','creator','feature'].includes(e.kind))&&N[x.key].kind==='work')
 .map(x=>({...x,cats:media(N[x.key],x.edges),date:contributionDate(x,id)})).sort(byDate);
 let picks=(p?.picks||[]).filter(x=>works.some(w=>w.key===x.work));
 let aliases=new Map();
 for(let e of es){
  if(!isWorkByline(e,id)||!e.signature)continue;
  let name=e.signature.replace(/（表紙）|（カット）/g,'');
  if(!aliases.has(name))aliases.set(name,{name:e.signature_source?name+'（'+e.signature_source+'）':name,date:e.date,id:e.id})
 }
 let home=(p?.fields||[]).filter(x=>x.kind==='历史主页'&&within(x.date)).sort(byDate);
 let contacts=(p?.fields||[]).filter(x=>contactVisible(x)&&works.some(w=>w.key===x.work)).sort((a,b)=>byDate(b,a));
 let hist=(p?.history||[]).filter(x=>within(x.date)&&(!x.work||nodeAllowed(N[x.work]))).sort(byDate);
 let visible=!n.date||within(n.date);
 let versions=(n.versions||[]).filter(x=>within(x.date));
 return {n,id,p,actor,es,related,works,picks,aliases:[...aliases.values()],home,contacts,hist,visible,versions}
}
function profileRail(c){
 let recorded=c.related.filter(x=>x.key!==c.id);
 return '<div class="sheetFoot"><div class="row"><h3>'+T('邻接节点')+'</h3><small>'+recorded.length+'</small></div><div class="neighborScroll">'+
 recorded.map(x=>'<button class="neighbor" data-jump="'+esc(x.key)+'"><i style="--t:'+colorOf(N[x.key].kind)+'"></i>'+nsfw(x.key)+esc(briefTitle(x.key,18))+ico('forward',13)+'</button>').join('')+
 (!recorded.length?'<span class="hint">'+T('这一时段暂无相邻记录')+'</span>':'')+'</div>'+btn('nearby',T('查看全部相邻节点'),'list','icon')+'</div>'
}
function banners(c){
 let chosen=c.actor?c.works.filter(w=>D.banners?.[w.key]).map(r=>r.key):D.banners?.[c.id]?[c.id]:[];
 chosen=chosen.filter(k=>!isNsfw(k));if(!chosen.length)return '';
 chosen.sort((a,b)=>ordered(b,a));
 return '<div class="strips">'+chosen.slice(0,3).map(k=>{
  let art=D.banners[k],w=N[k];
  return '<button class="poster" data-jump="'+esc(k)+'" title="'+esc(title(k)+' · '+(w.date||'')+' · '+T(art.role))+'">'+
   '<img src="./portrait/'+imageFile(art)+'" alt="'+esc(title(k))+' '+T('企划横幅')+'"><span>'+esc(briefTitle(k,22))+'　'+dateText(w.date)+'</span></button>'
 }).join('')+'</div>'
}
let byArtwork=new Map(),indexedCovers;
function editionsFor(id,credits=null){
 if(indexedCovers!==D.covers){
  indexedCovers=D.covers;byArtwork=new Map();
  for(const art of Object.values(D.covers||{})){
   if(!byArtwork.has(art.work))byArtwork.set(art.work,[]);
   byArtwork.get(art.work).push(art)
  }
 }
 if(!byArtwork.has(id)||!allowed(id))return [];
 return byArtwork.get(id).filter(a=>(!a.credit||credits?.has(a.credit))&&(!a.date||within(a.date)))
  .sort((a,b)=>Number(!!b.manual)-Number(!!a.manual)||Number(!!b.credit)-Number(!!a.credit)||(b.date||'').localeCompare(a.date||''))
}
function artworkImage(art,lazy=false){
 const alt=esc([title(art.work),T(art.role),art.artTitle,art.signature].filter(Boolean).join(' · '));
 if(art.region){
  const [x,y,w,h]=art.region;
  return '<svg class="archiveView" role="img" aria-label="'+alt+'" viewBox="'+[x,y,w,h].join(' ')+'" width="'+w+'" height="'+h+'" overflow="hidden">'+
   '<image href="./cover/'+imageFile(art)+'" width="'+art.width+'" height="'+art.height+'"/></svg>'
 }
 return '<img loading="'+(lazy?'lazy':'eager')+'" decoding="async" src="./cover/'+imageFile(art)+'" alt="'+alt+'" width="'+art.width+'" height="'+art.height+'">'
}
const documentArt=art=>['原站题名页','原站发行预告表'].includes(art.role);
function jacket(art,size='small',jump=false){
 const k=art.work,w=N[k],caption=[title(k),T(art.role),art.artTitle,art.signature,T(art.version),art.date||w.date].filter(Boolean).join(' · ');
 const label=jump?T('打开作品《{0}》',title(k)):[T('放大'),caption].join(' · ');
 const target=jump?'data-jump="'+esc(k)+'"':'data-cover="'+esc(art.key)+'"';
 if(size==='small'&&documentArt(art)){
  return '<button type="button" '+target+' class="sourceTitle" aria-label="'+esc(label)+'" title="'+esc(caption)+'">'+esc(T(art.role))+' ↗</button>'
 }
 return '<button type="button" '+target+' class="jacket '+size+(blurredCover(k)?' coverBlur':'')+'" aria-label="'+esc(label)+'" title="'+esc(caption)+'">'+
  artworkImage(art,size==='small')+
  (size==='pick'?nsfw(k):'')+'</button>'
}
function contributionCover(credit){
 const ids=credit.edges?.filter(e=>e.kind==='credit').map(e=>e.id);
 const covers=editionsFor(credit.key,ids?.length?new Set(ids):null);
 if(covers[0]?.manual)return covers[0];
 if(credit.key==='m07-w-fate'&&credit.date===N[credit.key].date){
  return covers.find(c=>!c.date)||covers[0]
 }
 return covers[0]
}
function coverPanel(c){
 if(c.actor){
  const ids=[...new Set([...c.picks.map(x=>x.work).reverse(),...c.works.map(r=>r.key).reverse()])];
  const pictures=ids.map(id=>contributionCover(c.works.find(r=>r.key===id))).filter(art=>art&&!documentArt(art)).slice(0,3);
  if(!pictures.length)return banners(c);
  return '<div class="artPicks" aria-label="'+T('代表作品')+'">'+pictures.map(art=>jacket(art,'pick',true)).join('')+'</div>'
 }
 const editions=editionsFor(c.id);
 if(!editions.length)return banners(c);
 const art=editions[0];
 return '<div class="artStand">'+jacket(art,'primaryArt')+
   '<div class="artCaption">'+nsfw(c.id)+esc([T(art.version),T(art.role)].filter(Boolean).join(' · '))+'<button class="textlink" data-cover="'+esc(art.key)+'">'+T('放大')+' ↗</button></div>'+
   (editions.length>1?'<div class="artVersions">'+editions.slice(1).map(old=>'<div>'+jacket(old,'edition')+'<small>'+esc(T(old.version||old.role))+'</small></div>').join('')+'</div>':'')+'</div>'
}
function imageSource(art){
 if(art.manual)return art.url?out(art.url,T('图片来源')):'';
 return documentArt(art)||art.role==='题名页'?'':out(art.url,T('原图'))
}
function showCover(key){
 const art=D.covers?.[key];
 if(!art)return;
 const k=art.work;
 const others=editionsFor(k,art.credit?new Set([art.credit]):null);
 if(!others.includes(art))return;
 const rest=others.filter(a=>a!==art);
 const stamp=[T(art.role),art.artTitle,art.signature,T(art.version),dateText(art.date||N[k].date)].filter(Boolean);
 const dims=art.region?art.region.slice(2):[art.width,art.height];
 modal(title(k),'<figure class="artPreview'+(blurredCover(k)?' coverBlur':'')+'">'+artworkImage(art)+
 '<figcaption>'+nsfw(k)+stamp.map(esc).join(' · ')+'</figcaption></figure>'+
 '<div class="routebar">'+rest.map(other=>'<button class="chip" data-cover="'+esc(other.key)+'">'+esc(other.artTitle||T(other.version||other.role))+'</button>').join('')+
  (state.focus!==k?goLink(k,T('作品档案'),'chip'):'')+imageSource(art)+'</div>'+
 '<p class="hint">'+(art.manual?'':esc(T(art.loc))+' · ')+dims.join(' × ')+'</p>'+src(art.ref,true))
}
// A date can contain several credited works, a biography update, or both.
// Only the filtered profile rows participate, including when the map shows a single month.
function creationHistory(c){
 const dates=new Map(),known=new Set();
 function group(date){
  const key=date||'';
  if(!dates.has(key))dates.set(key,{date:key,notes:[],works:new Map()});
  return dates.get(key)
 }
 for(const line of c.hist){
  const key=[line.date,line.ref,line.text].join('|');
  if(!known.has(key))group(line.date).notes.push(line);
  known.add(key)
 }
 for(const w of c.works){
  for(const e of w.edges){
   if(e.a!==c.id||!['credit','circle','creator','feature'].includes(e.kind))continue;
   const date=e.date||w.date||'';
   if(!within(date))continue;
   const works=group(date).works;
   if(!works.has(w.key))works.set(w.key,[]);
   works.get(w.key).push(e)
  }
 }
 return [...dates.values()].sort((a,b)=>byDate(b,a))
}
function historyList(rows){
 const item=r=>{
  const notes=r.notes.map(x=>'<p class="bioline">'+esc(T(x.text))+' <button class="inlineRef" data-src="'+esc(x.ref)+'" title="'+T('查阅这段介绍的来源')+'">'+T('出处')+' ↗</button></p>').join('');
  const works=[...r.works].map(([id,edges])=>{
   const roles=[...new Set(edges.map(e=>T(e.label==='主な作家'?T('书目署名'):e.label)))].join('、');
   return '<div class="creditLine"><button class="historyTitle textlink" data-jump="'+esc(id)+'">'+nsfw(id)+esc(title(id))+'</button>'+
     '<button class="historyRole" title="'+T('核对分工与原页')+'" data-edges="'+esc(edges.map(e=>e.id).join(','))+'">'+esc(roles)+' ↗</button></div>'
  }).join('');
  return '<li class="historyItem'+(newAt(r.date)?' newInPeriod':'')+'" data-date="'+esc(r.date)+'">'+
    '<div class="historyStamp"><time>'+ (dateText(r.date)||T('日期待考'))+'</time>'+stampNew(r.date)+'</div>'+notes+works+'</li>'
 };
 return '<ol class="creationHistory">'+rows.map(item).join('')+'</ol>'
}
function description(c,rows=[]){
 const {n,hist,es,actor}=c;
 if(!c.visible||!es.length&&!hist.length&&!c.home.length)return '<p class="hint">'+T('这个时点还没有可显示的资料。')+'</p>';
 if(actor&&rows.length)return historyList(rows);
 let extra=n.detail&&(!n.detail_since||within(n.detail_since))?n.detail:n.note&&!/20\d{2}/.test(n.note)?n.note:n.why||n.media;
 return extra?'<p class="bioline">'+esc(T(extra))+'</p>':''
}
// Resolve only the published creator field. A work URL in S[field.ref]
// documents the observation and must never supply a Pixiv user ID.
function pixivAccount(f){
 const explicit=f.channel==='pixiv'&&/^[1-9]\d{0,10}$/.test(f.value)?String(f.value):'';
 const url=String(f.url||'').trim().replace(/^https?:\/\/web\.archive\.org\/web\/\d{4,14}(?:[a-z]+_)?\//i,'');
 const pixiv=/^https?:\/\/(?:www\.|m\.)?pixiv\.net(?::80|:443)?\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(.*)$/i.exec(url);
 if(!pixiv&&!explicit&&f.channel!=='pixiv')return null;
 const path=pixiv?.[1]||'';
 const id=/^(?:users|u)\/([1-9]\d{0,10})(?:[/?#]|$)/.exec(path)?.[1]||
   (/^member\.php\?/.test(path)&&new URLSearchParams(path.split('#')[0].slice(11)).get('id'))||'';
 // Preserve unresolved or conflicting evidence for the source dialog.
 if(explicit&&id&&explicit!==id)return '';
 return /^[1-9]\d{0,10}$/.test(explicit||id)?explicit||id:''
}
function pixivLink(id,full=false){
 return out('https://www.pixiv.net/users/'+id,(full?'Pixiv · ':'')+id)
}
function publishedAddress(f){
 if(f.channel==='email')return esc(f.value);
 const id=pixivAccount(f);
 if(id===null)return out(f.url,f.value);
 return id?pixivLink(id,f.channel!=='pixiv'):esc(f.value)
}
function historyTarget(x){
 const raw=String(x.original||x.url||'').trim();
 if(!x.domain||!/^https?:\/\//i.test(raw))return '';
 const dest=raw.replace(/^https?:\/\/web\.archive\.org\/web\/\d{4,14}(?:[a-z]+_)?\//i,'');
 if(x.state==='已关闭'&&dest===raw)return '';
 try{
  const u=new URL(dest),base=new URL('https://'+x.domain);
  const host=z=>z.hostname.replace(/^www\./i,'');
  if(!/^https?:$/.test(u.protocol)||u.username||u.password||host(u)!==host(base))return '';
  const basePath=base.pathname.replace(/\/$/,'');
  if(basePath&&u.pathname!==basePath&&!u.pathname.startsWith(basePath+'/'))return '';
  if(!x.original&&x.url===S[x.ref]?.url){
   const tail=u.pathname.slice(basePath.length);
   if(!/^\/?(?:index|home|top|main|prof(?:ile)?)?(?:\.s?html?|\.php)?$/i.test(tail)||u.search)return '';
  }
  return raw
 }catch{return ''}
}
function siteName(x){
 const id=pixivAccount(x);
 const dest=id===null?historyTarget(x):'';
 return (id?pixivLink(id,true):dest?out(dest,x.site):esc(x.site))+
  '<button class="inlineRef" data-src="'+esc(x.ref)+'">'+T('出处')+' ↗</button>'
}
function historyAddress(x,detail=false){
 if(pixivAccount(x)===null&&!historyTarget(x)){
  const label=[dateText(x.date),esc(x.site),x.state?esc(T(x.state)):''].filter(Boolean).join(' · ');
  return '<p>'+label+'</p>'+src(x.ref)
 }
 return '<div class="siteRecord"><time>'+dateText(x.date)+'</time>'+siteName(x)+
  (x.state?'<small>'+esc(T(x.state))+'</small>':'')+'</div>'
}
function publishedContacts(rows){
 if(!rows.length)return '';
 const labels={pixiv:'Pixiv',twitter:'Twitter',furaffinity:'Fur Affinity',email:T('电子邮箱'),site:T('主页')};
 const books=new Map();
 for(const x of rows){
  const k=JSON.stringify([x.work,x.date,x.ref,x.attribution]);
  if(!books.has(k))books.set(k,[]);
  books.get(k).push(x)
 }
 return '<section class="printedContacts"><h3>'+T('历史联络方式')+'</h3><p class="hint">'+T('以下为当时公开的联络方式，仅供历史参考。')+'</p>'+
  [...books.values()].map(fields=>{
   const x=fields[0];
   const common=x.loc&&fields.every(f=>f.loc===x.loc)?x.loc:'';
   const location=loc=>loc?'<small class="contactLoc">'+esc(T(loc))+'</small>':'';
   const ref=x.ref?'<button class="inlineRef" data-src="'+esc(x.ref)+'">'+T('出处')+' ↗</button>':'';
   const context={roster:'参展名录',circle:x.channel==='email'?'工房共用邮箱':'社团登记网址',personal:'作者公开联络'}[x.attribution];
   const caption=context?'<span>'+esc(T(context))+'</span>':goLink(x.work,title(x.work),'textlink');
   return '<div class="printedBook"><div><time>'+dateText(x.date)+'</time>'+caption+ref+location(common)+'</div><dl>'+
    fields.map(f=>'<dt>'+esc(labels[f.channel]||f.channel)+'</dt><dd><bdi>'+
     publishedAddress(f)+'</bdi>'+(common?'':location(f.loc))+'</dd>').join('')+'</dl></div>'
  }).join('')+'</section>'
}
function authorNoteRows(work,author='',edges=D.edges){
 if(!allowed(work))return [];
 const legacy=D.samples.filter(r=>r.id.startsWith('author-note-')&&r.target===work);
 const paper=(N[work].quotes||[]).map(q=>({...q,other:q.author,zh:q.translation,date:q.date||N[work].date,printed:q}));
 if(!legacy.length&&!paper.length)return [];
 const credits=new Set(edges.filter(e=>e.b===work&&e.kind==='credit'&&passes(e,true)).map(e=>e.a));
 return [...legacy,...paper].filter(r=>(!author||r.other===author)&&within(r.date)&&credits.has(r.other)).sort(byDate)
}
function authorNotes(work,author=''){
 return authorNoteRows(work,author).map(r=>{
  const label=esc(T(r.printed?r.kind:'作者自述')),loc=esc(T(r.loc));
  const ref=r.ref?'<button class="inlineRef" data-src="'+esc(r.ref)+'" title="'+loc+'">'+(dateText(r.date)||T('出处'))+' ↗</button>':dateText(r.date);
  const heading='<div class="quoteHead"><span>'+esc(rawTitle(r.other))+' · '+label+'</span>'+ref+'</div>';
  const jp='<p lang="ja">'+esc(r.original)+'</p>';
  const zh=language!=='original'&&uiLanguage!=='ja'&&r.zh?'<p class="quoteZh">'+esc(T(r.zh))+'</p>':'';
  const where=r.printed&&loc?'<footer>'+loc+'</footer>':'';
  return '<blockquote class="authorNote" data-author="'+esc(r.other)+'" data-work="'+esc(work)+'">'+heading+zh+jp+where+'</blockquote>'
 }).join('')
}
function aboutProfile(c){
 let {p,n,id,actor,works,related,es,aliases,home,versions,visible}=c;
 let avatar=portraitFor(id),aka=aliases.map(a=>'<button class="aliasRow" data-edges="'+esc(a.id)+'">'+esc(a.name)+' <time>'+dateText(a.date)+'</time>'+stampNew(a.date)+'</button>').join('');
 let sites=home.slice(-1).map(x=>'<div class="siteRecord">'+siteName(x)+'<time>'+dateText(x.date)+'</time>'+stampNew(x.date)+'<span class="sticker '+(x.state==='已关闭'?'closed':'neutral')+'">'+esc(T(x.state))+'</span><small>'+esc(x.domain)+'</small></div>').join('');
 let heading=actor?T('创作记录'):n.kind==='work'?T('作品资料'):T('资料');
 let siteList=c.home.length>1?'<button class="textlink allSites" data-act="homeList">'+T('全部站址')+' · '+c.home.length+' ↗</button>':'';
 let info='';
 if(actor&&language!=='original'&&uiLanguage.startsWith('zh')&&D.nameNotes?.[id]){
  const tr=D.nameNotes[id],caption=tr.method==='保留'?T('署名说明'):tr.method==='原字'?T('沿用原字'):''+T('译名')+' · '+tr.method;
  aka+='<button class="nameNote" data-byname="'+esc(id)+'">'+esc(caption)+' ↗</button>'
 }
 if(actor)for(const clue of D.identity){
  if(clue.target!==id||!clue.peer||!within(clue.date)||!nodeAllowed(N[clue.peer]))continue;
  const edition=clue.relation==='edition_comparison';
  if(edition&&!nodeAllowed(N['li08-lintgame']))continue;
  if(!edition&&clue.relation!=='possible_same_person')continue;
  const raw=rawTitle(clue.peer);
  const label=(edition?'':raw==='１８'?T('全角'):T('半角'))+'「'+raw+'」';
  aka+='<aside class="nameMatch"><strong>'+esc(T(clue.judgement))+'</strong> · <button class="textlink" data-jump="'+esc(clue.peer)+'">'+T('查看')+''+esc(label)+' ↗</button>'+
   '<p>'+esc(T(clue.note))+'</p><button class="textlink" data-act="sources">'+(edition?T('核对两版出处'):T('核对两册名单'))+' ↗</button></aside>'
 }
 if(actor&&n.catalogueCredit)aka+='<small class="hint">'+esc(T('按目录作者栏登记，具体分工待核。'))+'</small>';
 if(actor&&aka)info+='<div class="bioItem"><h3>'+T(n.catalogueCredit?'目录署名':'署名')+'</h3><div class="aliasList">'+aka+'</div></div>';
 if(sites)info+='<div class="bioItem"><h3>'+T('主页')+'</h3><div>'+sites+siteList+'</div></div>';
 if(actor)info+=publishedContacts(c.contacts);
 if(!actor&&visible){
  let tags=[n.date,T(n.media),isNsfw(id)&&!displayPreferences.badges?'':T(n.age)].filter(Boolean);
  info+='<div class="tags">'+tags.map(k=>'<span class="tag">'+esc(k)+'</span>').join('')+'</div>';
  if(n.date_kind&&n.date)info+='<p class="hint">'+esc(T(n.date_kind))+'</p>';
  if(n.catalogueCredit)info+='<p class="hint">'+esc(T('按目录作者栏登记，具体分工待核。'))+'</p>';
 }
 const history=actor?creationHistory(c):[];
 const count=history.length?'<small class="historyCount">'+T('累计 {0} 条',history.length)+'</small>':'';
 info+='<div class="bioText"><h3>'+heading+count+'</h3>'+description(c,history)+'</div>';
 if(visible&&n.kind==='work'){
  info+=authorNotes(id);
  if(safe(n.source))info+='<p class="external">'+out(n.source,n.catalog_id?T('查看书目'):T('查看原页'))+'</p>';
  if(versions.length)info+='<details><summary>'+T('版本记录')+' · '+versions.length+'</summary>'+versions.slice().reverse().map(version).join('')+'</details>';
  info+=evidenceLinks(id);
  if(D.banners?.[id])info+='<button class="textlink" data-src="'+esc(D.banners[id].ref)+'">'+T('企划横幅出处')+' ↗</button>';
 }
 if(!actor&&visible&&es.length){
  info+='<div class="compactEdges">'+listEdges(es.slice(0,9),id)+'</div>';
  if(es.length>9)info+=btn('nearby',T('全部署名与关联'),'forward')
 }
 let extra='';
 if(actor){
  const peers=isArtist(id)&&contactGraph()?.people.get(id)?.contacts;
  if(peers?.length)extra+='<div class="peopleLink">'+btn('contacts',''+T('相关创作者')+' · '+peers.length,'net','chip')+'</div>';
  extra+=specialtyPanel(c)
 }
 let image=avatar?'<img class="portraitImg" style="object-position:'+esc(avatar.position||'50%')+' 50%" src="./portrait/'+imageFile(avatar)+'" alt="'+esc(title(id))+' '+T('代表头像')+'">':'<span class="letterAvatar" aria-label="'+T('署名占位')+'">'+esc([...briefTitle(id)][0])+'</span>';
 let art=visible?coverPanel(c):'';
 let artist=actor?'<button class="faceImage" style="--portrait-border:'+outlineFor(id,roleStats(c.es.filter(e=>e.a===id)).main[0])+'" data-act="portrait" title="'+T('头像出处')+'">'+image+'</button>':'';
 let recommended=c.picks.at(-1)||{work:works.at(-1)?.key};
 let pick=recommended.work&&!art?'<div class="selectedWork"><small>'+T('从这件作品看起')+'</small>'+goLink(recommended.work,title(recommended.work),'textlink')+(recommended.why&&!/20\d\d/.test(recommended.why)?'<p class="hint">'+esc(T(recommended.why))+'</p>':'')+'</div>':'';
 let visual=artist+art+pick+(extra?'<div class="profileExtras">'+extra+'</div>':'');
 if(!visual&&visible)visual='<div class="workMark"><span>'+esc(n.catalog_id||T(n.media)||kind(n.kind))+'</span><b>'+nsfw(id)+esc(briefTitle(id,24))+'</b>'+ico('book',38)+'</div>';
 return '<div class="profileBody"><div class="bioMain">'+info+'<div class="row cardSources">'+btn('sources',T('查看依据'),'book','chip')+(actor?btn('contact',T('联系记录'),'','chip'):'')+btn('pin',state.pins.includes(id)?T('取消固定'):T('固定入口'),'pin','chip')+'</div></div><div class="bioVisual">'+visual+'</div></div>'
}
function projectParticipation(person,work){
 const rows=D.participation?.[person]?.filter(p=>p.work===work&&(!p.since||within(p.since))&&(!p.editionDate||within(p.date))).sort(byDate)||[];
 if(rows.length>1&&rows.every(p=>p.kind==='themed'&&p.editionDate)){
  const details=rows.map(p=>'<p>'+dateText(p.date)+' · '+esc(T(p.role))+'　'+esc(T(p.note))+' <button class="linkout" data-src="'+esc(p.ref)+'">'+T('查看出处')+' ↗</button></p>').join('');
  return '<details class="projectParticipation themed"><summary>'+T('参与了兽人向项目')+'</summary>'+details+'</details>'
 }
 return rows.map(p=>{
  const themed=p.kind==='themed';
  return '<details class="projectParticipation '+(themed?'themed':'mixed')+'"><summary>'+
   (themed?T('参与了兽人向项目'):''+T('参与了兽人向曲目')+' · '+esc(p.note.split('《')[0]))+
   '</summary><p>'+esc(T(p.note))+' <button class="linkout" data-src="'+esc(p.ref)+'">'+T('查看出处')+' ↗</button></p></details>'
 }).join('')
}
function backPage(c){
 let works=c.works,all=['全部',...new Set(works.flatMap(w=>w.cats))];
 if(!all.includes(sheetCat))sheetCat='全部';
 let chosen=works.filter(w=>sheetCat==='全部'||w.cats.includes(sheetCat));
 let items=chosen.map((r,i)=>{
  let n=N[r.key],cover=contributionCover(r),banner=cover||isNsfw(r.key)?null:D.banners?.[r.key],pick=c.picks.find(x=>x.work===r.key);
  const observed=r.edges.find(e=>e.a===c.id&&e.creditObserved&&e.date===r.date);
  const editions=r.edges.filter(e=>e.a===c.id&&e.editionDate).sort(byDate);
  const edition=editions[0];
  if(edition&&edition.editionDate!==n.date){
   const release=n.versions?.find(v=>v.date===edition.editionDate);
   if(release)n={...n,media:release.media||n.media,detail:release.detail||n.detail,source:edition.source||n.source}
  }
  return '<div class="bibliography'+(cover?' illustrated':'')+'">'+(cover?jacket(cover):'<div class="num">'+pad(i+1)+'</div>')+'<div><button data-jump="'+esc(n.id)+'" class="bookTitle">'+nsfw(n.id)+esc(title(n.id))+'</button>'+altTitle(n.id)+
   '<small>'+[dateText(r.date),observed?esc(T(observed.date_kind)):'',esc(T(n.media)),esc([...new Set(r.edges.map(e=>editions.length>1&&e.editionDate?[T(e.editionDate===n.date?'初版':'网页版'),dateText(e.date),T(e.label)].join(' · '):T(e.label)))].join('、'))].filter(Boolean).join('　')+stampNew(r.date)+'</small>'+projectParticipation(c.id,n.id)+
   (pick&&pick.why&&!/20\d\d/.test(pick.why)?'<p class="pickReason">'+T('选读')+'　'+esc(T(pick.why))+'</p>':'')+
   (n.detail&&(!n.detail_since||within(n.detail_since))?'<p class="workDetail">'+esc(T(n.detail))+'</p>':'')+
   authorNotes(n.id,c.id)+
   (banner?'<button data-jump="'+esc(n.id)+'" class="bookBanner"><img src="./portrait/'+imageFile(banner)+'" alt="'+esc(title(n.id))+'"></button>':'')+'</div>'+
   '<div class="bookTools"><button data-edges="'+r.edges.map(e=>e.id).join(',')+'" class="linkout">'+T('分工')+' ↗</button>'+(safe(n.source)?out(n.source,n.catalog_id?T('书目'):T('原页')):'')+correction('work',n.id,'',T('勘误'))+'</div></div>'
 }).join('');
 return '<div class="backPage"><div class="bookList">'+(items||'<p class="empty">'+T('这个时点还没有符合条件的作品。')+'</p>')+'</div>'+
 '<div class="categoryTabs">'+all.map(x=>'<button data-cat="'+esc(x)+'" class="'+(sheetCat===x?'on':'')+'">'+esc(T(x))+' <small>'+works.filter(w=>x==='全部'||w.cats.includes(x)).length+'</small></button>').join('')+'</div></div>'
}

function sheetOpen(){return !!$('#sheet.open')}
function drawSheet(flip=false){
 let layer=$('#sheet');if(!layer||!state.card)return;
 let c=dataFor(state.focus),back=sheetMode==='works'&&c.actor;
 let localName=title(c.id).split(' / '),actions=c.actor?btn('flip',back?T('返回档案'):T('查看作品'),back?'back':'flip','btn primary'):btn('nearby',T('查看关联'),'route','btn primary');
 layer.classList.add('open');layer.removeAttribute('hidden');
 let card='<section class="reader '+(back?'reverse':'')+(flip?' turning':'')+'" aria-label="'+T('节点档案')+'" tabindex="-1">'+
  '<div class="sheetTop"><div><div class="eyebrow">'+esc(T('{0}档案',kind(c.n.kind)))+'　/　'+(state.mode==='unknown'?T('未注明日期'):esc(cutOff()))+'</div><h1>'+nsfw(c.id)+esc(localName[0])+(localName[1]?'<em>'+esc(localName.slice(1).join(' / '))+'</em>':'')+'</h1>'+altTitle(c.id)+'<div class="sheetMeta">'+(D.regions?.[c.id]?.region?'<span title="'+T('创作与发表地区')+'">'+esc(T(D.regions[c.id].region))+'</span>':'')+correction(c.actor?'credit':c.n.kind==='work'?'work':'other',c.id)+'</div></div>'+
  '<div class="row">'+actions+btn('dismiss',T('关闭档案'),'close','icon')+'</div>'+
  (c.actor?projectContact(c.id):'')+'</div>'+
  '<div class="sheetPaper">'+(back?backPage(c):aboutProfile(c))+'</div>'+profileRail(c)+
  '<button class="paperTab" data-act="previousSheet" aria-label="'+T('返回上一节点')+'" title="'+T('返回上一节点')+'">'+ico('back',19)+'</button></section>';
 const old=layer.querySelector('.profileBody'),section=old?.querySelector('.bioText');
 const inHistory=!flip&&old&&section&&old.dataset.person===c.id&&old.scrollTop>8&&section.getBoundingClientRect().top<=old.getBoundingClientRect().top+25;
 layer.innerHTML=card;
 const body=layer.querySelector('.profileBody');
 if(body){
  body.dataset.person=c.id;
  if(inHistory)body.scrollTop=Math.max(0,body.querySelector('.bioText').getBoundingClientRect().top-body.getBoundingClientRect().top-10)
 }
 layer.onclick=e=>{if(e.target===layer)closeSheet()};

}
function closeSheet(){
 if(!sheetOpen())return;
 let el=$('#sheet');el.classList.remove('open');el.hidden=true;el.innerHTML='';
 state.card=false;sheetStack=[];sheetMode='front';sheetCat='全部';

 if(model?.social&&model.root&&!isArtist(state.focus))state.focus=state.preferred=model.root;
 let node=document.querySelector('.stop[data-node="'+CSS.escape(state.focus)+'"]');
 node?.focus({preventScroll:true})
}
function showSheet(id,prev=false){
 if(!N[id]||!nodeAllowed(N[id]))return;
 pause();closeModal();hideHits();
 if(sheetOpen()&&!prev&&id!==state.focus)sheetStack.push({id:state.focus,mode:sheetMode,cat:sheetCat});
 if(!prev){sheetMode='front';sheetCat='全部'}
 if(!state.anchor)state.anchor=model?.root||state.focus;
 state.focus=id;state.preferred=id;state.card=true;
 if(window.atlasReview?.browsing?.()){
  // The queue owns the open dossier. Keep the map in place until explicit navigation.
 }else if(board?.model.social){
  state.anchor=isArtist(id)?id:model.root;
  updateCanvas(true);ensureArtistInView();
  $('#sheet .reader')?.focus({preventScroll:true});return
 }else if(board&&!board.nodes.has(id)){
  state.anchor='';state.path=[];state.pair=[];updateCanvas(false)
 }else if(board){
  for(let p of board.nodes.values())p.active=p.id===id;
  paintBoard()
 }
 drawSheet();
 $('#sheet .reader')?.focus({preventScroll:true})
}
function profileAction(act){
 let id=state.focus,c=dataFor(id);
 if(act==='dismiss')closeSheet();
 else if(act==='previousSheet'){
  let prev=sheetStack.pop();
  if(prev){sheetMode=prev.mode;sheetCat=prev.cat;showSheet(prev.id,true)}else closeSheet()
 }else if(act==='flip'){
  sheetMode=sheetMode==='front'?'works':'front';sheetCat='全部';drawSheet(true)
 }else if(act==='nearby'){
  modal(''+T('相邻记录')+' · '+title(id),listEdges(c.es,id)||'<p class="empty">'+T('暂无相邻记录')+'</p>')
 }else if(act==='sources'){
  let ids=D.identity.filter(x=>x.target===id&&(x.date?within(x.date):state.year===lastYear&&!state.month));
  const notes=c.n.kind==='work'?authorNoteRows(id):[];
  const bibliography=c.n.kind==='work'&&allowed(id)?recordRefs(c.n).filter(k=>
   !c.n.versions?.some(v=>!within(v.date)&&recordRefs(v).includes(k))):[];
  const records=[...c.hist,...c.home,...c.contacts,...notes,...c.versions,...ids,...c.es];
  const keys=[...new Set([...bibliography,...records.flatMap(recordRefs)])];
  const personal=c.actor?c.works.map(contributionCover).filter(art=>art?.credit):[];
  const images=[...new Set([...editionsFor(id),...personal].flatMap(recordRefs))].filter(k=>!keys.includes(k)&&S[k]);
  let summary=ids.map(ident=>'<div class="lead">'+esc(T(ident.judgement))+'<p>'+esc(T(ident.note))+'</p></div>').join('');
  modal(''+T('原页与依据')+' · '+title(id),summary+'<div class="row space">'+btn('more',T('保存与导出'),'download')+btn('nearby',T('逐条查看'),'list')+'</div>'+keys.map(k=>src(k,true)).join('')+
   (images.length?'<h3>'+T('图片来源')+'</h3>'+images.map(k=>src(k,true)).join(''):''))
 }else if(act==='homeList'){
  modal(T('历次站址'),c.home.map(x=>historyAddress(x,true)).join(''))
 }else if(act==='contact'){
  const printed=publishedContacts(c.contacts);
  const legacy=c.home.length?'<p class="hint">'+T('作者在这段时间公开的主页如下。过往的邮箱与留言地址只用于史料核查。')+'</p>'+c.home.map(x=>historyAddress(x)).join(''):'';
  modal(T('联系记录'),printed+legacy||'<p>'+T('截至所选时点，未核实可用的联系渠道。')+'</p>')
 }else if(act==='portrait'){
  let a=portraitFor(id);
  modal(''+T('头像出处')+' · '+title(id),a?'<div class="row"><img src="./portrait/'+imageFile(a)+'" width="144" alt="'+T('代表头像')+'"><div><p>'+esc(T(a.caption))+'</p>' +imageSource(a)+'</div></div><p class="hint">'+T('固定代表图，供不同年份辨认署名。')+'</p>'+src(a.ref,true):'<p>'+T('暂用署名首字。作者自选形象仍待核实。')+'</p>')
 }else return false;
 return true
}


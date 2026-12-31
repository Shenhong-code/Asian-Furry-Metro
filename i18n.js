'use strict';
// UI language, title preference and per-language display choices survive independently.
const locales={
 'zh-Hans':['简体中文','简中'], 'zh-Hant':['繁體中文','繁中'], ja:['日本語','日本語'],
 ko:['한국어','한국어'], en:['English','EN']
};
function preference(key,initial){
 try{return localStorage.getItem(key)??initial}catch{return initial}
}
function savePreference(key,value){
 try{localStorage.setItem(key,value)}catch{}
}
function browserLocale(tag){
 const [lang,...parts]=String(tag||'').trim().toLowerCase().replaceAll('_','-').split('-');
 if(lang==='zh'){
  if(parts.includes('hant'))return 'zh-Hant';
  if(parts.includes('hans'))return 'zh-Hans';
  return parts.some(k=>['hk','mo','tw'].includes(k))?'zh-Hant':'zh-Hans'
 }
 return ['ja','ko'].includes(lang)?lang:'en'
}
const browserDefault=browserLocale(navigator.language||navigator.languages?.[0]);
const manualLocale=preference('atlas-ui-language','');
let uiLanguage=Object.hasOwn(locales,manualLocale)?manualLocale:browserDefault;
let language=preference('atlas-title-language','')==='original'?'original':uiLanguage;
let hansNames={},localNames={},atlasTexts={words:{},names:{},order:[]},localeColumn=-1;
document.documentElement.lang=uiLanguage;
function T(key,...args){
 if(typeof key!=='string')return key;
 const text=localeColumn<0?key:atlasTexts.words[key]?.[localeColumn]??key;
 return args.length?text.replace(/\{(\d+)\}/g,(_,i)=>String(args[i]??'')):text
}
function suggestedNames(id){
 return [...new Set([rawTitle(id),hansNames[id],...atlasTexts.names[id]||[]].filter(Boolean))]
}
function readNames(){
 localeColumn=atlasTexts.order.indexOf(uiLanguage);
 localNames=localeColumn<0?hansNames:Object.fromEntries(D.nodes.map(n=>[n.id,atlasTexts.names[n.id]?.[localeColumn]||n.label]));
 buildIndex()
}
let searchSizeObserver;
function fitSearchHint(){
 const field=document.getElementById('search');
 const wide=field.clientWidth>=(uiLanguage==='en'?245:208);
 field.placeholder=T(wide?'查署名、作品、旧站、年份…':'搜索')
}
function applyLocale(){
 document.documentElement.lang=uiLanguage;
 const brand=T('亚洲兽圈创作史');
 document.title=brand+(uiLanguage==='en'?'':' · Kemono Atlas');
 $('.brand').setAttribute('aria-label',T('首页'));
 $('.brand span').firstChild.nodeValue=brand;
 $('.brand small').textContent=uiLanguage==='en'?'ASIAN FURRY HISTORY':'KEMONO ATLAS';
 $('.homeProgress').textContent=T('持续更新中');
 $('nav').setAttribute('aria-label',T('栏目'));
 for(const [k,v] of Object.entries({net:'关系探索',about:'关于项目',archive:'旧站档案',notes:'研究札记'})){
  $('nav [data-page="'+k+'"]').textContent=T(v)
 }
 $('#search').setAttribute('aria-label',T('搜索全库'));
 $('#langSwitch span').textContent=locales[uiLanguage][1];
 for(const [selector,label] of [['#langSwitch','语言与建议译名'],['#displaySettings',adminView?'显示设置':'筛选与显示']]){
  const button=$(selector);
  button.title=T(label);button.setAttribute('aria-label',button.title)
 }
 if(!adminView){
  const trigger=$('#displaySettings');
  trigger.classList.add('mapPreferencesButton');trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML=ico('filter',19)+'<span>'+esc(T('筛选与显示'))+'</span>'
 }
 fitSearchHint();
 if(!searchSizeObserver&&typeof ResizeObserver!=='undefined'){
  searchSizeObserver=new ResizeObserver(fitSearchHint);
  searchSizeObserver.observe($('#search'))
 }
}
function languages(){
 const rows=Object.entries(locales).map(([id,[name]])=>{
  const active=uiLanguage===id;
  return '<button class="languageRow" type="button" data-language="'+id+'" aria-pressed="'+active+'"><span lang="'+id+'">'+name+'</span><span aria-hidden="true">'+(active?'✓':'')+'</span></button>'
 }).join('');
 modal(T('语言与建议译名'),'<div class="localePanel"><div class="localeList">'+rows+'</div>'+
  '<button class="prefRow" role="switch" type="button" '+(language==='original'?'data-act="suggested"':'data-language="original"')+' aria-checked="'+(language==='original')+'"><span>'+T('优先显示原文')+'</span><i></i></button>'+
  '<p class="hint">'+T('更多语言将陆续加入。')+'</p><p class="hint">'+T('建议译名由本站整理。悬停节点或打开档案可对照原文，搜索支持各语言写法。')+'</p></div>')
}
function refreshPreferences(retranslate=false){
 if(retranslate){readNames();applyLocale()}
 if(state.page==='net'){
  if(retranslate)renderNet(true);
  else updateCanvas(true)
 }else if(retranslate)render()
}
function setLanguage(id){
 if(id==='original')language='original';
 else{
  if(!Object.hasOwn(locales,id))return;
  language=uiLanguage=id;
  savePreference('atlas-ui-language',id);
  displayPreferences=readDisplay(id)
 }
 savePreference('atlas-title-language',language);
 closeModal();hideHits();refreshPreferences(true)
}

// Disabled controls retain both their stored value and their visible effect.
const nsfwDefaults=id=>({links:id!=='en',badges:id!=='en',blur:false});
const nsfwKey=id=>'atlas-nsfw-'+id;
const sessionChoices=new Map();
function readDisplay(id){
 if(sessionChoices.has(id))return sessionChoices.get(id);
 const result=nsfwDefaults(id);
 try{
  const data=JSON.parse(preference(nsfwKey(id),'null'));
  for(const key of Object.keys(result))if(typeof data?.[key]==='boolean')result[key]=data[key]
 }catch{}
 sessionChoices.set(id,result);
 return result
}
let displayPreferences=readDisplay(uiLanguage);
const markedNsfw=id=>displayPreferences.badges&&isNsfw(id);
const blurredCover=id=>displayPreferences.blur&&isNsfw(id);
function adultConnection(e){
 return isNsfw(e.a)||isNsfw(e.b)||isNsfw(e.work)||isNsfw(e.via_work)||isNsfw(e.related_work)
}
function setShowEdge(value,refresh=true,save=true){
 if(adminView||value===showEdge)return;
 showEdge=value;
 if(save)savePreference('atlas-show-edge',value?'1':'0');
 $('[data-act="showEdge"]')?.setAttribute('aria-checked',String(value));
 if(!refresh)return;
 hideHits();
 if(state.page==='net')updateCanvas(true);
 else render()
}
function nsfwRows(){
 const switches=[['links','显示 NSFW 作品连接箭头'],['badges','显示 NSFW 标识'],['blur','模糊 NSFW 作品封面']];
 return '<div class="prefTitle"><span>NSFW</span><small lang="'+uiLanguage+'">'+locales[uiLanguage][0]+'</small></div>'+
  '<div role="group" class="prefGroup" aria-label="NSFW">'+switches.map(([key,label])=>'<button class="prefRow" type="button" role="switch" data-nsfw="'+key+'" aria-checked="'+displayPreferences[key]+'"'+
   (nsfwDisabled(key)?' disabled':'')+'><span>'+esc(T(label))+'</span><i aria-hidden="true"></i></button>').join('')+
  '</div><p role="status" class="hint nsfwHint">'+settingsHint()+'</p>'
}
function displaySettings(){
 if(!adminView)return mapPreferences();
 modal(T('显示设置'),'<section class="prefsPanel">'+nsfwRows()+
  '<div class="prefFooter"><button class="textlink" data-act="resetDisplay">'+T('恢复本语言默认值')+'</button>'+
  '<button class="btn primary" data-act="close">'+T('完成')+'</button></div></section>')
}
function nsfwDisabled(key){
 return (!adminView&&!state.adult)||(key!=='links'&&!displayPreferences.links)
}
function settingsHint(){
 if(!adminView&&!state.adult)return T('成人作品已隐藏。重新显示作品时沿用以下设置。');
 if(!displayPreferences.links)return T('连线已隐藏。作品仍可浏览，标识和封面沿用当前设置。打开连线后可调整。');
 return T('连线、标识和模糊偏好按语言分别保存。')
}
function syncNSFW(){
 for(const row of $$('#modal [data-nsfw]')){
  row.disabled=nsfwDisabled(row.dataset.nsfw);
  row.setAttribute('aria-checked',String(displayPreferences[row.dataset.nsfw]))
 }
 const hint=$('#modal .nsfwHint');
 if(hint)hint.textContent=settingsHint()
}
function updateDisplay(key){
 if(key==='reset')Object.assign(displayPreferences,nsfwDefaults(uiLanguage));
 else{
  if(!Object.hasOwn(displayPreferences,key)||nsfwDisabled(key))return;
  displayPreferences[key]=!displayPreferences[key]
 }
 savePreference(nsfwKey(uiLanguage),JSON.stringify(displayPreferences));
 syncNSFW();
 refreshPreferences();
 if(state.page==='archive'&&archive)archiveList();
 if(state.page==='notes')notes()
 if(state.page==='about'&&key==='reset')aboutProject()
}


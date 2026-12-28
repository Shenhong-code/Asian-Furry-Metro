'use strict';
// Side-by-side source readings. The table keeps the word order and typography of the lists.
function sample(id){return D.samples.find(s=>s.id===id)}
function evidenceLinks(id){
 let s=sample('collation-'+id),text='';
 if(s)text+='<button class="evidenceLink" data-table="'+esc(id)+'">'+T('对照作者标签与正文')+' <b>'+s.tags.length+' / '+(s.body.length||T('未列'))+'　↗</b></button>';
 return text
}
function evidenceTable(id){
 let s=sample('collation-'+id);
 const list=(v,flag)=>v.length?'<ol>'+v.map(t=>'<li class="'+(flag&&s.omitted.includes(t)?'missing':'')+'">'+esc(t)+'</li>').join('')+'</ol>':'<p class="hint">'+T('简介未列全员表')+'</p>';
 let t='<div class="lead">'+esc(title(id))+'</div>';
 if(id==='grimoire'){
   t+='<p>正文第 11 至 13 位在标签中缺席。下列数字是对三个作者标签页逐页去重得到的商品号数，点击可回查。</p>';
   for(let actor of ['n184','tomoya','pari']){
    let r=sample('absent-'+actor);
    t+='<div class="entry">'+goLink(actor,title(actor),'textlink')+'<span>'+r.total+' 条 · 未见 '+esc(r.query)+'</span><div>'+r.refs.map((k,i)=>'<button data-src="'+k+'" class="textlink">页 '+(i+1)+' ↗</button>').join(' ')+'</div></div>'
   }
 }else if(/^cc/.test(id))t+='<p>左栏按平台标签排列。右栏依次列封面作者与参加者，来自'+'商品简介'+'。</p>';
 else t+='<p class="hint">两栏各依原序排列。字形、空格和角色后缀照录。</p>';
 t+='<div class="collateCols"><section><h3>'+T('作者标签')+' · '+s.tags.length+'</h3>'+list(s.tags,false)+'</section><section><h3>'+T('正文人名')+' · '+s.body.length+'</h3>'+list(s.body,true)+'</section></div>';
 let ss=D.samples.filter(x=>x.id.startsWith('collation-'));
 t+='<div class="routebar">'+ss.map(x=>'<button data-table="'+esc(x.target)+'" class="chip '+(x.target===id?'on':'')+'">'+esc(title(x.target).replace(/^けもケット公式アンソロジー\s+|【価格改定版】|別冊ケモノマガジン /g,''))+'</button>').join('')+'</div>';
 modal(T('两份名单的差异'),t+src(s.ref)+(['cc3ab','cc4ab'].includes(id)?src('ccmag'+id[2]):''))
}

import {db,items,groups,versions,status,$,$$,esc,pad,glyph,tool,fmt,notify,resetNotice,copy,load,historyData,download,exportSet,chosen,pick,storeBag,wave,curve} from './kit.js'
import {showAsset,showHistory,showSource,closePreview,listenDetail} from './detail.js'
import {guide,listenGuide} from './guide.js'
const savedView=()=>{try{return localStorage.getItem('yhmx.art.layout')==='rows'?'rows':'tiles'}catch{return 'tiles'}}
const shelf=$('#shelf'),input=$('#query'),site=$('#site'),format=$('#format'),scope=$('#scope'),family=$('.families')
const tabNames={assets:'资源总览',archive:'设计档案',guide:'执行标准',sources:'源码索引'}
const sections=Object.keys(tabNames)
const headers={assets:['美术资源库','FIELD ASSETS'],archive:['设计档案','DESIGN ARCHIVE'],guide:['执行标准','DESIGN SYSTEM'],sources:['源码索引','SOURCE INDEX']}
const priority=['site-01','print-ridge','scene-02','dial-night','contours-route','badge-01','print-iris','slice-03','print-dawn','ink-02','scene-03','quick-fan','tokens','print-pass','etch-01','recorder-01','icon-gallery','rig-badge','print-luna','logbook','font-anybody','coast-art','scan-01','motion-gallery','wordmark','print-signal','scene-01','print-atlas','dial-day','rig-rail','site-02','print-trail','small-dial','site-03','print-desk','measures']
const focusGroups=['land','photo','print','ui','icon','identity','type','surface','motion','sound','system','reserve']
const rank=e=>{const i=priority.indexOf(e.id);return i<0?500+focusGroups.indexOf(e.group)*1000:i}
const ordered=[...db.entries].sort((a,b)=>rank(a)-rank(b))
const volumes=['第一版','第二版','沿线试作','现场试作','轨道试作','光机试作']
const files=Object.entries(db.sources).map(([id,v])=>({...v,id}))
let route='',libraryScope='live',selectedGroup='',view=savedView(),scene=0,shown=[],matches=[],history=[],generation=0,activeId='',back=''
const keyword=new Map()
const txt=o=>[o.id,o.title,o.origin,o.group,groups[o.group],o.site&&db.sites[o.site-1],o.usage,o.symbol,o.code,o.family,o.font,o.label,o.weight,o.reading,o.kind,...o.tags,...o.src,...o.versions.map(v=>versions[v]),...o.files.flatMap(f=>[f.path,f.ext]),o.palette&&Object.values(o.palette).join(' '),o.kind==='tokens'&&JSON.stringify(db.rules.base)].filter(Boolean).join(' ').toLowerCase()
for(const i of ordered)keyword.set(i.id,txt(i))
function setHero(n){
  scene=(n+3)%3
  const id=pad(scene+1)
  $('.huge').textContent=id
  $('#sceneTitle').textContent=db.sites[scene]
  $('#sceneCode').textContent=['OBSERVATORY','COASTLINE','ARRAY'][scene]
  const ground=$('.landscape')
  const p=items.get('site-'+id).files[0].path
  const changed=ground.getAttribute('src')!=='./'+p
  ground.src='./'+p
  $('.splash').dataset.site=id
  $$('.station-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===scene))
  if(changed&&!matchMedia('(prefers-reduced-motion:reduce)').matches)ground.animate([{opacity:.3,translate:'1.5% 5px'},{opacity:1,translate:'0'}],340,{easing:'cubic-bezier(.16,.9,.28,1)'})
}
function init(){
  $$('.mast [data-glyph],.filterset [data-glyph]').forEach(h=>h.innerHTML=glyph(h.dataset.glyph))
  $('.station-tabs').innerHTML=db.sites.map((v,i)=>'<button type="button" data-cover="'+i+'" title="封面 · '+v+'" aria-label="预览'+v+'封面">'+pad(i+1)+'</button>').join('')
  const lines=Array.from({length:120},(_,i)=>'<path d="M0 -'+(i%10===0?244:i%5===0?253:260)+'V-269" transform="rotate('+i*3+')"/>').join('')
  $('.sundial').innerHTML='<circle r="237"/><circle r="274"/><path d="M-279 0H279 M0-279V279" stroke-dasharray="3 6"/>'+lines
  const header=$('.splash')
  header.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
    header.style.setProperty('--drift',(e.clientX/innerWidth-.5)*13+'px')
  })
  header.addEventListener('pointerleave',()=>header.style.setProperty('--drift','0px'))
  listenDetail({navigate,clearEntry,step:moveInShelf})
  listenGuide()
  storeBag()
}
function textMatches(e){
  if(route==='assets')return keyword.get(e.id)
  if(route==='archive')return [e.id,e.volume,e.title,e.idea,e.decision,e.area,e.state,e.ref,pad(e.number,3),'#'+e.number,...e.images.map(x=>x.label)].join(' ').toLowerCase()
  return [e.id,e.group,groups[e.group],e.sample,...e.assets,...(e.exports||[])].join(' ').toLowerCase()
}
function filterChoice(){
  const isArchive=route==='archive'
  const scopes=isArchive?[['all','全部'],...['定版','沿用','转用','试作','废案'].map(a=>[a,a])]:route==='sources'?[['all','全部文件'],['code','程序'],['css','样式'],['media','美术文件']]:[['live','现行'],['vintage','往期可用'],['reserve','备用'],['history-only','历史参考'],['all','全部版本']]
  const base=isArchive?history:route==='sources'?files:ordered
  scope.innerHTML=scopes.map(([id,label])=>'<button data-scope="'+esc(id)+'" aria-pressed="'+(id===libraryScope)+'">'+esc(label)+'<small>'+base.filter(e=>inScope(e,id)).length+'</small></button>').join('')
  const area=route==='assets',versioned=area&&libraryScope!=='live'&&libraryScope!=='reserve'
  const entries=(rows)=>rows.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')
  site.innerHTML=isArchive?entries([['','全部阶段'],...volumes.map((n,i)=>[pad(i+1),n])]):area?entries([['','全部站点'],...db.sites.map((n,i)=>[String(i+1),n]),['0','跨站通用']]):entries([['','全部目录'],...['src','media','assets','docs','tools','dist'].map(x=>[x,x])])
  if(isArchive)format.innerHTML=entries([['','全部区域'],...Array.from(new Set(history.map(e=>e.area))).map(x=>[x,x])])
  else if(!area)format.innerHTML=entries([['','全部类型'],...Array.from(new Set(files.map(e=>e.id.split('.').pop()))).sort().map(x=>[x,x.toUpperCase()])])
  else {
    const types=Array.from(new Set(base.filter(e=>inScope(e,libraryScope)).flatMap(e=>e.files.map(f=>f.ext)))).sort()
    format.innerHTML='<option value="">格式'+(versioned?' / 版本':'筛选')+'</option><optgroup label="文件格式">'+entries(types.map(k=>[k,k.toUpperCase()]))+'</optgroup>'+
    (versioned?'<optgroup label="来源版本">'+entries(Object.entries(versions).filter(([k])=>base.some(e=>e.versions.includes(k)&&inScope(e,libraryScope))).map(([k,v])=>['v:'+k,v]))+'</optgroup>':'')
  }
  const count=base.filter(e=>inScope(e,libraryScope))
  const choices=isArchive?[['','全部记录'],['demo','交互稿'],['review','含修订对照'],['multi','多图过程']]:
    [['','全部分类'],...focusGroups.filter(id=>count.some(e=>e.group===id)).map(id=>[id,groups[id]])]
  if(!choices.some(c=>c[0]===selectedGroup))selectedGroup=''
  family.innerHTML=choices.map(([id,title])=>'<button data-filter="'+id+'" aria-pressed="'+(id===selectedGroup)+'">'+esc(title)+'</button>').join('')
  document.body.dataset.view=route==='sources'?'rows':view
  for(const el of $$('.density button'))el.setAttribute('aria-pressed',el.dataset.act===view)
}
function inScope(e,id){
  if(id==='all')return true
  if(route==='archive')return e.state===id
  if(route==='sources')return id==='css'?e.id.endsWith('.css'):id==='code'?/\.(js|mjs|html|py)$/.test(e.id):!(/\.(js|mjs|html|py|css)$/.test(e.id))
  return e.status===id
}
function inGroup(e){
  if(!selectedGroup)return true
  if(route==='archive')return selectedGroup==='demo'?!!e.demo:selectedGroup==='review'?!!e.revision:e.images.length>1
  return selectedGroup===e.group
}
const tileImage=e=>{
  if(e.kind==='type')return '<span class="font-example" style="font-family:var('+e.font+')">'+(e.font==='--zh'?'山 海':'Aa 06')+'</span>'
  if(e.kind==='curve')return curve(e)
  if(e.kind==='wave')return wave(e)
  if(e.kind==='tokens')return '<span class="swatches">'+['#171819','#ffef00','#f5f5f3','#7ddeee','#ff6947'].map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'
  if(e.kind==='icon')return e.markup
  if(e.kind==='sprite')return '<img alt="" loading="lazy" src="'+e.files[0].path+'">'
  return '<img src="'+esc(e.thumb)+'" alt="" loading="lazy" decoding="async">'
}
export function thumbClass(e){
  if(['wave','curve','tokens','type','icon','sprite'].includes(e.kind))return e.kind
  if(e.group==='print')return 'poster'
  if(e.ink==='alpha'||e.kind==='mask')return 'mask'
  if(e.kind==='contours')return 'contours'
  if(e.kind==='screen'||e.kind==='recipe'||e.kind==='transition'||e.poster)return e.id.startsWith('small-')?'pocket':'screen'
  if(e.files[0].ext==='svg')return 'vector'
  if(e.group==='photo')return 'picture'
  return 'figure'
}
function card(e){
  const file=e.files[0],tag=e.geometry?'GLB':e.kind==='transition'||e.kind==='curve'?e.ms?e.ms+' ms':'CSS':e.kind==='print'?'PNG + SVG':e.kind==='screen'?'界面':file.ext.toUpperCase()
  const meta=[e.status==='live'?groups[e.group]:versions[e.versions[0]]||groups[e.group],e.site?db.sites[e.site-1]:null].filter(Boolean)
  const tint=e.kind==='print'?e.palette?.swatch:null
  const label=e.kind==='icon'?e.symbol:tag
  return '<article class="card" data-key="'+e.id+'">'+
    '<button type="button" class="card-open" data-open="'+e.id+'" aria-label="查看 '+esc(e.title)+'">'+
    '<span class="art '+thumbClass(e)+' '+(e.ink||'')+'"'+(tint?' style="--tint:'+tint+'"':'')+'>'+tileImage(e)+
    (e.geometry?'<i class="cube">'+glyph('cube')+'</i>':'')+
    (e.kind==='recipe'||e.kind==='transition'||e.kind==='wave'?'<i class="cube">'+glyph('play')+'</i>':'')+'</span>'+
    '<span class="card-copy"><b>'+esc(e.title)+'</b><small>'+esc(meta.join(' · '))+'</small></span>'+
    '<span class="type-tag">'+esc(label)+'</span></button>'+pick(e)+'</article>'
}
function cardHistory(e){
  const tag=e.id+'@history'
  return '<article class="card historycard"><button type="button" class="card-open" data-open="'+tag+'" aria-label="查看 '+esc(e.title)+'">'+
  '<span class="art screen"><img loading="lazy" src="'+e.thumb+'" alt=""><span class="image-count">'+glyph('layers')+pad(e.images.length)+'</span></span>'+
  '<span class="card-copy"><b>'+esc(e.title)+'</b><small>#'+pad(e.number,3)+' · '+esc(e.volume)+' / '+esc(e.area)+'</small></span>'+
  '<span class="type-tag state" data-state="'+e.state+'">'+e.state+'</span></button></article>'
}
function cardFile(f){
  return '<button class="source-row" data-source="'+esc(f.id)+'"><i>'+glyph('code')+'</i><span><b>'+esc(f.id)+'</b><small>'+esc(f.sample||f.exports?.slice(0,4).join(' · ')||'')+'</small></span><span>'+esc(groups[f.group])+'</span><small>'+fmt(f.size)+'</small>'+glyph('next')+'</button>'
}
function showCards(){
  const offset=shown.length
  shown.push(...matches.slice(offset,offset+(selectedGroup==='icon'?60:36)))
  shelf.insertAdjacentHTML('beforeend',shown.slice(offset).map(e=>route==='archive'?cardHistory(e):route==='sources'?cardFile(e):card(e)).join(''))
  $('#more').innerHTML=matches.length>shown.length?'<button class="flat" data-act="more">加载更多 <span>'+shown.length+' / '+matches.length+'</span>'+glyph('down')+'</button>':''
  storeBag()
}
function filter(){
  const terms=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const array=route==='archive'?history:route==='sources'?files:ordered
  const test=e=>{
    if(site.value&&site.value!==(route==='archive'?e.stage:route==='sources'?e.id.split('/')[0]:String(e.site)))return false
    if(format.value){
      if(route==='archive'){if(format.value!==e.area)return false}
      else if(route==='sources'){if(format.value!==e.id.split('.').pop())return false}
      else if(format.value.startsWith('v:')){if(!e.versions.includes(format.value.slice(2)))return false}
      else if(!e.files.some(f=>f.ext===format.value))return false
    }
    if(!terms.length)return true
    const text=textMatches(e)
    return terms.every(t=>route==='archive'&&/^#?\d{1,3}$/.test(t)?Number(t.replace('#',''))===e.number:text.includes(t))
  }
  matches=array.filter(e=>inScope(e,libraryScope)&&inGroup(e)&&test(e))
  shown=[];shelf.innerHTML=''
  $('.matches').textContent=matches.length+' 项'
  shelf.dataset.group=selectedGroup
  if(!matches.length){
    const wide=terms.length?array.filter(e=>terms.every(t=>textMatches(e).includes(t))).length:0
    shelf.innerHTML='<div class="empty"><i class="stripes"></i><b>当前范围没有匹配项</b><button class="flat" data-act="'+(wide?'widen':'reset')+'">'+(wide?'在全部分类中搜索 · '+wide:'重置筛选')+'</button></div>'
  }
  showCards()
}
const quickLinks=()=>[['当前素材',db.stats.live],['往期可用',ordered.filter(a=>a.status==='vintage').length],['设计方案',db.stats.design.items]]
async function render(section,keep=false){
  const k=++generation
  if(!sections.includes(section))section='assets'
  if(section==='archive'&&!history.length)history=(await historyData()).history
  if(k!==generation)return
  route=section;document.body.dataset.page=route
  for(const a of $$('[data-page]', $('nav')))if(a.dataset.page===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  const [title,en]=headers[route]
  document.title=title+' · YHMX';$('#headline').textContent=title;$('#issue').textContent=en
  const stats=route==='archive'?[['设计方案',history.length],['独立画面',db.stats.design.unique.toLocaleString('en')],['交互版本',db.stats.design.demos]]:route==='guide'?[['基础规范','05'],['海报色板','08'],['动效曲线','05']]:route==='sources'?[['引用路径',files.length],['代码快照',files.filter(e=>e.file).length],['版本来源',db.versions.length]]:quickLinks()
  $('#ledger').innerHTML=stats.map(([label,num])=>'<span><b>'+num+'</b>'+label+'</span>').join('')
  libraryScope=route==='assets'?'live':'all'
  selectedGroup='';input.value=''
  input.placeholder=route==='archive'?'方案编号、标题、取舍理由':route==='sources'?'查文件名、函数或资源编号':'搜索名称、用途或编号'
  if(route==='guide'){
    $('#more').innerHTML='';shelf.innerHTML=guide()
  }else{filterChoice();filter()}
  if(!keep)window.scrollTo({top:0,behavior:'instant'})
}

function drawer(){
  if($('#drawer').open)return
  resetNotice()
  $('#drawer').showModal();paintBag()
}
function paintBag(){
  const el=$('#drawer'),picked=[...chosen].map(k=>items.get(k))
  resetNotice()
  const size=picked.reduce((acc,e)=>acc+e.files.reduce((v,f)=>v+f.size,0),0)
  const list=picked.map(e=>'<div class="pick-line"><button data-from-bag="'+e.id+'"><span class="art '+thumbClass(e)+' '+(e.ink||'')+'">'+tileImage(e)+'</span><span><strong>'+esc(e.title)+'</strong><small>'+esc(e.id)+'</small></span></button>'+tool('drop','移除 '+e.title,'minus','data-id="'+e.id+'"')+'</div>').join('')
  el.innerHTML='<div class="drawer-top"><div><small>LOCAL COLLECTION</small><h2 id="drawerName">我的选集 <sup>'+picked.length+'</sup></h2></div>'+tool('close-bag','关闭选集','close')+'</div>'+
  '<div class="bag-list">'+(list||'<div class="empty">'+glyph('folder')+'<b>选集是空的</b><p>在资源右上角点 ＋，可以一起导出。</p></div>')+'</div>'+
  (list?'<div class="bag-foot"><p>所选原件 '+fmt(size)+'　·　导出包含调用清单与标准</p><button class="brief" data-act="brief">'+glyph('copy')+'复制参考单</button><label><input id="withcode" type="checkbox" checked>附上可用的源码片段</label><div><button class="flat" data-act="clear-bag">清空</button><button class="yellow" data-act="export">'+glyph('download')+'导出选集 ZIP</button></div></div>':'')
}
function clearEntry(){
  resetNotice();closePreview()
  if($('#entry').open)$('#entry').close()
  if(!activeId)return
  const old=activeId
  activeId=''
  window.history.replaceState(null,'',back||'#'+route)
  const opener=$('[data-open="'+CSS.escape(old)+'"]')
  if(opener)opener.focus({preventScroll:true})
  document.title=headers[route][0]+' · YHMX'
}
async function navigate(key,fromURL=false){
  if(!key)return
  const isHistory=key.endsWith('@history')
  const id=isHistory?key.split('@')[0]:key
  if(isHistory&&!history.length)history=(await historyData()).history
  const record=isHistory?history.find(x=>x.id===id):items.get(id)
  if(!record)return notify('没有找到这条记录')
  if(!activeId)back=fromURL?'#'+route:location.hash||'#'+route
  activeId=key
  const hash=isHistory?'#archive/'+id:'#asset/'+id
  if(hash!==location.hash)window.history.replaceState(null,'',hash)
  if($('#drawer').open)$('#drawer').close()
  if($('#code').open)$('#code').close()
  resetNotice();closePreview()
  if(!$('#entry').open)$('#entry').showModal()
  if(isHistory)showHistory(record)
  else showAsset(record)
  document.title=record.title+' · YHMX'
  storeBag()
}
function moveInShelf(dir){
  const isHistory=activeId.endsWith('@history')
  const candidates=(route==='archive')===isHistory&&['assets','archive'].includes(route)&&matches.some(e=>e.id===activeId.split('@')[0])?matches:isHistory?history:ordered
  const i=candidates.findIndex(row=>row.id===activeId.split('@')[0])
  if(i===-1||!candidates.length)return
  const v=candidates[(i+dir+candidates.length)%candidates.length].id
  navigate(v+(isHistory?'@history':''))
}
async function onAddress(){
  const target=location.hash.slice(1),[section,id]=target.split('/')
  if(section==='results')return
  const tab=section==='asset'?'assets':section||'assets'
  if(activeId){activeId='';clearEntry()}
  if(route!==tab||!route)await render(tab)
  if(section==='asset'&&id)await navigate(id,true)
  else if(section==='archive'&&id)await navigate(id+'@history',true)
}
async function lookup(){
  if(route==='guide'){location.hash='assets';await render('assets')}
  input.focus({preventScroll:true}); input.select()
  $('.catalog-controls').scrollIntoView({block:'nearest'})
}
input.addEventListener('input',filter)
for(const el of [site,format])el.addEventListener('change',()=>{if(el===site&&route==='assets'&&+site.value)setHero(+site.value-1);filter()})
for(const d of $$('dialog')){
  d.addEventListener('cancel',e=>{
    e.preventDefault()
    if(d.id==='entry')clearEntry()
    else {resetNotice();d.close()}
  })
  let out=false
  d.addEventListener('pointerdown',e=>out=e.target===d)
  d.addEventListener('click',e=>{
    if(!out||e.target!==d)return
    const r=d.getBoundingClientRect()
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)return
    if(d.id==='entry')clearEntry()
    else{resetNotice();d.close()}
  })
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  try{
    const v=b.dataset,act=v.act
    if(v.cover!=null)return setHero(+v.cover)
    if(v.open)return await navigate(v.open)
    if(v.source)return await showSource(v.source)
    if(v.fromBag){$('#drawer').close();return await navigate(v.fromBag)}
    if(v.scope){libraryScope=v.scope;selectedGroup='';filterChoice();filter();return}
    if(v.filter!=null){
      selectedGroup=v.filter
      for(const el of $$('[data-filter]'))el.setAttribute('aria-pressed',el.dataset.filter===selectedGroup)
      filter();return
    }
    if(v.pick){if(chosen.has(v.pick))chosen.delete(v.pick);else chosen.add(v.pick);storeBag();return}
    if(v.copy!=null)return await copy(v.copy)
    if(v.save)return await download(v.save)
    if(act==='search')await lookup()
    else if(act==='tiles'||act==='rows'){
      view=act;document.body.dataset.view=view
      $$('.density button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===view))
      try{localStorage.setItem('yhmx.art.layout',view)}catch{}
    }else if(act==='more')showCards()
    else if(act==='up')window.scrollTo({top:0})
    else if(act==='reset'||act==='widen'){
      if(act==='reset')input.value=''
      selectedGroup='';libraryScope=act==='reset'&&route==='assets'?'live':'all'
      filterChoice();filter()
    }else if(act==='bag')drawer()
    else if(act==='drop'){chosen.delete(v.id);paintBag();storeBag()}
    else if(act==='close-bag'){resetNotice();$('#drawer').close()}
    else if(act==='clear-bag'){
      if(!b.hasAttribute('data-armed')){
        b.textContent='确认清空';b.dataset.armed='true'
        setTimeout(()=>{b.textContent='清空';b.removeAttribute('data-armed')},3200)
      }else{chosen.clear();paintBag();storeBag()}
    }else if(act==='brief'){
      const lines=['YHMX 视觉改动参考','优先复用以下素材，并核对项目根目录下的 DESIGN.md。']
      for(const id of chosen){
        const v=items.get(id)
        lines.push('','['+id+'] '+v.title+' · '+status[v.status],v.origin,v.usage)
        if(v.decisions?.length)lines.push('相关档案 '+v.decisions.map(d=>'design-archive/index.html#'+d).join('、'))
      }
      await copy(lines.join('\n'))
    }
    else if(act==='export')await exportSet([...chosen],b,$('#withcode').checked)
    else if(act==='source-exit'){resetNotice();$('#code').close()}
  }catch(err){console.error(err);notify(err.message||'本机读取失败')}
})
document.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('dialog[open]'))return
  if((e.key==='/'&&!e.target.closest('input,select'))||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){
    e.preventDefault();lookup()
  }
})
window.addEventListener('hashchange',onAddress)
init();setHero(0);onAddress()

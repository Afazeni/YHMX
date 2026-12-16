import {db,items,groups,versions,status,$,$$,esc,pad,glyph,fmt,tool,notify,resetNotice,copy,bytes,load,historyData,download,exportSet,pick,wave,curve,saveBlob} from './kit.js'
const panel=$('#entry')
let event,asset=null,record=null,mediaIndex=0,motion=null,live3d,token=0,art=null,stopSlide=0,mediaUrl
const tag=(text)=>'<span class="tag">'+esc(text)+'</span>'
const buttons=()=>'<div class="entry-tools">'+tool('step-prev','上一条','prev')+tool('step-next','下一条','next')+tool('close-entry','关闭','close')+'</div>'
function layout(header,body,side){
  panel.innerHTML='<header class="entry-top"><div>'+header+'</div>'+buttons()+'</header><div class="entry-layout"><div class="canvas-side">'+body+'</div><div class="meta-side">'+side+'</div></div>'
  panel.scrollTop=0;$('.meta-side').scrollTop=0
  $('[data-act=close-entry]').focus({preventScroll:true})
}
function stop(){
  ++token;clearTimeout(stopSlide)
  if(live3d){live3d.dispose();live3d=null}
  $('#sample-audio')?.pause()
  if(mediaUrl){URL.revokeObjectURL(mediaUrl);mediaUrl=null}
  motion?.cancel?.();motion=null;art=null
}
export function closePreview(){stop();asset=record=null}
export async function showSource(id){
  const src=db.sources[id],d=$('#code')
  if(!src)return
  resetNotice()
  d.innerHTML='<header><div><small>SOURCE / '+esc(groups[src.group])+'</small><h2 id="codeName">'+esc(id)+'</h2></div>'+tool('source-exit','关闭源码','close')+'</header>'+
    '<div class="source-actions"><button class="flat" data-copy="'+esc(id)+'">复制路径</button>'+
    (src.file?'<button class="flat" data-act="copy-source">复制源码</button><button class="yellow" data-act="save-source">保存源文件</button>':'')+'</div>'+
    '<div class="source-size">'+fmt(src.size)+' &nbsp; / &nbsp; SHA-256 &nbsp; '+src.hash+'</div><pre tabindex="0">读取中…</pre><section class="source-links"></section>'
  if(!d.open)d.showModal()
  const pre=$('pre',d)
  pre.textContent=src.file?new TextDecoder().decode(await bytes(src.file)):src.assets.length?'下面是使用这个文件的资源，可在对应条目下载。':'此处保留工程路径与校验值。请从原项目查看该文件。'
  const jump=src.assets.map(k=>'<button data-open="'+k+'">'+esc(items.get(k).title)+glyph('arrow')+'</button>').join('')
  const deps=(src.dependencies||[]).filter(k=>db.sources[k]).map(path=>'<button data-source="'+esc(path)+'">'+esc(path)+glyph('code')+'</button>').join('')
  const slot=$('.source-links',d)
  slot.innerHTML=(jump?'<h3>可用资源</h3>'+jump:'')+(deps?'<h3>依赖</h3>'+deps:'')
  const copyBtn=$('[data-act=copy-source]',d)
  if(copyBtn)copyBtn.onclick=()=>copy(pre.textContent)
  const saveBtn=$('[data-act=save-source]',d)
  if(saveBtn)saveBtn.onclick=()=>download(src.file,id.split('/').pop())
}
const section=(label,content)=>content?'<section class="fields"><h3>'+esc(label)+'</h3>'+content+'</section>':''
function previewControls(){
  return '<div class="bg-controls" aria-label="预览底色"><button data-back="paper" title="纸白底" aria-label="纸白底"></button><button data-back="grid" title="透明网格" aria-label="透明网格"></button><button data-back="dark" title="石墨底" aria-label="石墨底"></button></div>'
}
function graphic(e,f){
  if(f===e.files[0]&&e.kind==='type')return '<div class="type-proof" style="font-family:var('+e.font+')"><strong>'+(e.font==='--zh'?'雪线观测站':e.font==='--mono'?'012.508':'YHMX')+'</strong><span>Field Archive / 01 — 03</span><div contenteditable="true" spellcheck="false">'+(e.font==='--zh'?'一条环线，三处地貌。':'Aa Bb Cc Dd Ee ↗ 0123456789')+'</div><small>点字试排</small></div>'
  if(e.kind==='wave')return '<div class="sound-proof">'+wave(e)+'<span>'+e.ms+' ms / 48 kHz</span><audio id="sample-audio" controls preload="none" src="'+f.path+'"></audio></div>'
  if(e.kind==='curve')return '<div class="curve-proof">'+curve(e)+'<div class="runway"><b></b></div></div>'
  if(e.kind==='tokens')return '<div class="color-proof">'+Object.entries(db.rules.labels).map(([k,v])=>'<button style="background:'+db.rules.base[k]+'" data-copy="'+db.rules.base[k]+'"><strong>'+v+'</strong><small>'+db.rules.base[k]+'</small></button>').join('')+'</div>'
  const p=f.width?f.path:e.thumb
  if(!p)return '<p>源码文件</p>'
  return '<img class="art-preview '+(e.kind==='icon'?'one-icon':'')+'" src="'+esc(p)+'" alt="'+esc(e.title)+'" draggable="false">'
}
function compare(otherId){
  const other=items.get(otherId)
  if(!other||!asset.comparisons?.includes(otherId))return
  stop()
  const [early,current]=asset.status==='vintage'?[asset,other]:[other,asset]
  const bg=current.ink==='dark'?'dark':'paper'
  const stage=$('.stage'),bar=$('.media-actions')
  const name=versions[early.versions[0]]
  stage.dataset.base=bg;stage.className='stage comparison'
  stage.innerHTML='<img alt="现行 · '+esc(current.title)+'" src="'+current.files[0].path+'">'+
    '<div class="past"><img alt="'+esc(early.title)+'" src="'+early.files[0].path+'"></div>'+
    '<div class="compare-line"><i>◀　▶</i></div><input type="range" min="0" max="100" value="50" aria-label="往期画面占比">'+
    '<span>'+esc(name)+'</span><span>现行</span>'
  const range=$('input',stage)
  range.oninput=()=>{
    stage.style.setProperty('--division',range.value+'%')
    range.setAttribute('aria-valuetext','往期 '+range.value+'%，现行 '+(100-range.value)+'%')
  }
  range.oninput()
  bar.innerHTML='<button class="flat" data-act="flat">退出对比</button><small>拖动分界线 · 保留原始画幅</small>'+
    '<button class="flat" data-open="'+otherId+'">查看'+(other.status==='vintage'?'往期':'现行')+glyph('arrow')+'</button>'
}
function view(e,idx=0){
  stop();mediaIndex=idx
  const f=e.files[idx],stage=$('.stage'),control=$('.media-actions')
  stage.className='stage';stage.innerHTML=graphic(e,f)
  stage.dataset.base=e.ink==='dark'?'dark':e.ink==='alpha'?'grid':'paper'
  stage.dataset.subject=e.kind
  if(e.kind==='wave')$('#sample-audio').volume=.4
  control.innerHTML=previewControls()+'<small>'+(f.width?f.width+' × '+f.height+' · ':'')+f.ext.toUpperCase()+' / '+fmt(f.size)+'</small><div class="action-row">'+
    (e.geometry?'<button class="flat" data-act="model">'+glyph('cube')+'立体预览</button>':'')+
    (e.kind==='print'?'<button class="flat" data-act="printer">'+glyph('layers')+'调节印样</button>':'')+
    (['transition','curve','recipe'].includes(e.kind)?'<button class="flat" data-act="motion">'+glyph('play')+'演示</button>':'')+
    (f.width?tool('zoom','放大或还原','scale'):'')+'</div>'
  $$('.variant').forEach((el,i)=>el.classList.toggle('current',i===idx))
}
async function three(){
  stop();const stamp=token,e=asset,stage=$('.stage')
  const content=$('.media-actions')
  stage.className='stage';stage.dataset.base='studio'
  stage.innerHTML='<div class="three-slot"><span class="loading">载入模型…</span></div>'
  const slot=$('.three-slot')
  content.innerHTML='<button class="flat" data-act="flat">返回图片</button><small>拖动旋转 · 滚轮缩放</small>'
  try{
    const [data]=await Promise.all([bytes(e.geometry.path),load('./viewer.js')])
    if(token!==stamp)return
    const api=await window.YHMXView.mount(slot,data,e.geometry)
    if(token!==stamp){api?.dispose();return}
    live3d=api
    content.innerHTML='<button class="flat" data-act="flat">返回图片</button>'+(e.geometry.cut?
      '<label class="level">分层<input type="range" min="0" max="100" value="68" aria-label="地层间距"></label>':'<small>拖动旋转 · 滚轮或双指缩放</small>')+tool('home-camera','重置视角','reset')
    const range=$('input',content)
    if(range)range.oninput=()=>api.separate(+range.value/100)
  }catch(ex){
    if(token===stamp){
      console.warn('模型预览不可用',ex.message)
      stage.innerHTML='<img class="art-preview" src="'+e.thumb+'" alt="预览图">'
      content.innerHTML='<button class="flat" data-act="flat">返回图片</button><small>浏览器不支持此模型预览，可下载 GLB</small>'
    }
  }
}
async function printer(){
  stop();const stamp=token,e=asset
  const stage=$('.stage')
  stage.className='stage';stage.dataset.base='paper'
  stage.innerHTML='<div class="workprint"><span class="loading">载入印样…</span></div>'
  const tools=$('.media-actions')
  await load('./print.js')
  if(stamp!==token)return
  const host=$('.workprint')
  tools.innerHTML='<button class="flat" data-act="flat">返回</button><select id="location" aria-label="选择取样地点">'+
    db.sites.map((n,i)=>'<option value="'+i+'" '+(i+1===e.site?'selected':'')+'>'+n+'</option>').join('')+
    '</select><label class="level"><input id="setting" aria-label="印刷读数" type="range" min="0" max="100" value="'+e.value+'"><output></output></label><div class="render-save"><button class="flat" data-act="save-print">PNG ↓</button><button class="flat" data-act="save-vector">SVG ↓</button></div>'
  function refresh(){
    const set=window.YHMXPrint.draw(host,e.number-1,+$('#location').value)
    const move=()=>{$('output',tools).value=set(+$('#setting').value)}
    $('#setting').oninput=move;move()
  }
  $('#location').onchange=refresh
  art=host;refresh()
}
async function savePrint(vector,trigger){
  const n=asset.id+'-'+pad(1+Number($('#location').value))+'-'+$('#setting').value
  const svg=$('svg',art),host=art
  const file=asset.files.find(f=>f.ext==='svg')
  trigger.disabled=true
  try{
    await document.fonts.ready
    if(vector){
      const template=new TextDecoder().decode(await bytes(file.path))
      const style=template.match(/<style>([\s\S]*?)<\/style>/)?.[1]||''
      saveBlob(window.YHMXPrint.serialize(host,style),n+'.svg','image/svg+xml;charset=utf-8')
    }else saveBlob(await window.YHMXPrint.rasterize(svg),n+'.png')
    notify('已导出当前印样')
  }finally{trigger.disabled=false}
}
function play(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){notify('系统已开启减少动态，保留静态预览');return}
  const e=asset
  motion?.cancel()
  const target=$(e.kind==='curve'?'.runway b':'.art-preview')
  if(!target)return
  let frames=[{opacity:.1,transform:'translateY(32px) scale(.88)'},{opacity:1,transform:'none'}]
  const id=e.id
  if(id==='rig-badge'){
    target.style.transformOrigin='50% 0'
    frames=[{rotate:'-8deg'},{rotate:'5deg'},{rotate:'-3deg'},{rotate:'1deg'},{rotate:'0deg'}]
  }
  if(id==='motion-gallery')frames=[{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(75% at 50% 50%)'}]
  if(id==='motion-log'||id==='motion-home')frames=[{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0 0 0)'}]
  if(id==='motion-ideas')frames=[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}]
  if(e.kind==='curve')frames=[{translate:'0 0'},{translate:Math.max(32,target.parentElement.clientWidth-25)+'px 0'}]
  motion=target.animate(frames,{duration:e.ms||1050,easing:e.curve?.curve||'cubic-bezier(.17,.77,.17,1)',fill:'forwards'})
}
function recommend(e){
  if(e.kind==='legacy'){
    const related=db.entries.filter(k=>k.status==='live'&&e.site===k.site&&e.group===k.group).slice(0,4)
    if(related.length)$('#links').innerHTML=section('对照现行素材',related.map(x=>'<button class="rel" data-open="'+x.id+'">'+esc(x.title)+glyph('arrow')+'</button>').join(''))
    return
  }
  historyData().then(data=>{
    if(!$('#links')||asset?.id!==e.id)return
    const rows=e.decisions.map(k=>data.history.find(r=>r.id===k)).filter(Boolean)
    if(!rows.length)rows.push(...data.history.filter(r=>r.related.includes(e.group)&&r.state!=='废案').slice(-2))
    if(rows.length)$('#links').innerHTML=section('相关设计取舍',rows.map(r=>'<button class="rel" data-open="'+r.id+'@history"><span>#'+pad(r.number,3)+'　'+esc(r.title)+'</span>'+glyph('arrow')+'</button>').join(''))
  })
}
export function showAsset(e){
  asset=e;record=null
  const origin=[groups[e.group],status[e.status],e.site?db.sites[e.site-1]:'跨站通用']
  const examples=e.files.map((f,i)=>'<div class="variant"><button type="button" data-file="'+i+'"><strong>'+esc(f.label)+'</strong><small>'+f.ext.toUpperCase()+'　'+fmt(f.size)+'</small></button>'+tool('save-file','下载 '+f.label,'download','data-idx="'+i+'"')+'</div>').join('')
  const source=e.src.map(p=>'<button class="rel path" data-source="'+esc(p)+'"><span>'+esc(p)+'</span>'+glyph('code')+'</button>').join('')
  const code=e.code?'<button class="snippet" data-copy="'+esc(e.code)+'"><code>'+esc(e.code)+'</code>'+glyph('copy')+'</button>':''
  const meta=e.geometry?'<small class="metric">'+e.geometry.meshes+' 组网格　/　'+e.geometry.triangles.toLocaleString('en')+' 面</small>':''
  const versionsNote=e.refs?.length?'<details class="version-notes"><summary>版本出处 · '+e.refs.length+'</summary>'+e.refs.map(r=>'<p><b>'+esc(versions[r.version])+'</b>　'+esc(r.path)+'</p>').join('')+'</details>':''
  const comparisons=(e.comparisons||[]).map(id=>{
    const row=items.get(id),text=row.status==='live'?'现行':versions[row.versions[0]]
    return '<button class="rel compare-row" data-compare="'+id+'"><img src="'+esc(row.thumb)+'" alt=""><span>'+esc(text)+' · '+esc(row.title)+'</span>'+glyph('layers')+'</button>'
  }).join('')
  const intro=e.kind==='recipe'||e.kind==='transition'?'<p class="hint">演示为时序示意，原动作见下方源码。</p>':''
  layout('<b>'+esc(groups[e.group])+'</b><span>/</span><button class="keycopy" data-copy="'+e.id+'">'+esc(e.id)+glyph('copy')+'</button>',
    '<div class="stage"></div><div class="media-actions"></div>',
    '<div class="sub">'+origin.map(tag).join('')+'</div><h2 id="entryName">'+esc(e.title)+'</h2><p>'+esc(e.usage)+'</p>'+intro+meta+
    '<div class="entry-row"><button class="yellow" data-act="bundle">'+glyph('download')+'打包取用</button>'+pick(e,true)+'</div>'+
    section('原件与变体',examples)+section('拖动对比 · 新旧版本',comparisons)+section('复制调用方式',code)+
    section('资源来源',source||'<p class="path">'+esc(e.origin)+'</p>')+
    (e.src.length?'<button class="copy-path" data-copy="'+esc(e.src[0])+'">'+glyph('copy')+'复制主路径</button>':'')+
    versionsNote+'<div id="links"></div><p class="rights">'+esc(e.rights)+'</p>')
  view(e);recommend(e)
}

function shotAt(i){
  mediaIndex=(i+record.images.length)%record.images.length
  const shot=record.images[mediaIndex]
  const base='../design-archive/'
  const url=base+shot.file
  const note=esc(shot.label)
  const front=$('.history-box')
  front.innerHTML='<a href="'+url+'" target="_blank" rel="noopener" title="打开原图"><img src="'+url+'" alt="'+note+'"></a>'
  const img=$('img',front)
  img.onerror=()=>{img.onerror=null;img.src=record.thumb;notify('请保留同级的 design-archive 目录以查看大图')}
  $('#refCaption').textContent=shot.label
  $('#ord').textContent=pad(mediaIndex+1)+' / '+pad(record.images.length)
  $('#original').href=base+'index.html#'+record.id+'/'+(mediaIndex+1)
  const raw=$('#rawPic')
  raw.href=url;raw.download=shot.file.split('/').pop()
  $$('.contact button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===mediaIndex)))
  $('.contact [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})
}
export function showHistory(e){
  record=e;asset=null
  const base='../design-archive/'
  const refs=e.images.map((s,i)=>'<button type="button" data-frame="'+i+'" title="'+esc(s.label)+'"><img src="'+base+esc(s.file)+'" loading="lazy" alt="'+esc(s.label)+'"><span>'+pad(i+1)+'</span></button>').join('')
  const related=db.entries.filter(x=>x.status==='live'&&(x.decisions||[]).includes(e.id)).slice(0,5)
  if(!related.length&&e.related.length)related.push(...db.entries.filter(r=>r.status==='live'&&r.group===e.related[0]).slice(0,3))
  const review=e.revision?'<div class="revision"><small>修订对照</small><p>'+esc(e.revision[3])+'</p><a href="'+base+'index.html#revision/'+e.id+'/over" target="_blank" rel="noopener">在原档比较前后版本 '+glyph('arrow')+'</a></div>':''
  const demo=e.demo?'<a class="flat" href="'+base+e.demo+demoAnchor(e)+'" target="_blank" rel="noopener">交互稿 '+glyph('arrow')+'</a>':''
  layout('<b>设计档案</b><span>/</span><strong>#'+pad(e.number,3)+'</strong>',
    '<div class="history-box"></div><div class="filmstrip"><div class="contact">'+refs+'</div><div class="frame-control">'+
    (e.images.length>1?tool('shot-prev','上一张','prev'):'')+
    '<small id="ord"></small>'+(e.images.length>1?tool('shot-next','下一张','next'):'')+
    '<span id="refCaption"></span><a id="rawPic" class="tool" target="_blank" rel="noopener" title="取原图" aria-label="取原图">'+glyph('download')+'</a></div></div>',
    '<div class="sub">'+[e.volume,e.area,e.state].map(tag).join('')+'</div><h2 id="entryName">'+esc(e.title)+'</h2><p>'+esc(e.idea)+'</p>'+
    section('设计取舍','<p>'+esc(e.decision)+'</p>')+review+
    '<div class="entry-row"><a id="original" class="yellow" target="_blank" rel="noopener">打开原档 '+glyph('arrow')+'</a>'+demo+'</div><button class="copy-path" data-copy="'+esc(['YHMX 设计档案 #'+pad(e.number,3)+' · '+e.title+'（'+e.state+'）',e.idea,e.decision,e.revision?.[3],'design-archive/index.html#'+e.id].filter(Boolean).join('\n'))+'">'+glyph('copy')+'复制档案引用</button>'+
    section('可对照的现行资源',related.map(r=>'<button class="rel" data-open="'+r.id+'">'+esc(r.title)+glyph('arrow')+'</button>').join(''))+
    '<p class="rights">历史记录 · '+esc(e.ref)+'。保留原阶段的栏目和视觉设定，当前设计以执行标准为准。</p>')
  shotAt(e.cover-1)
}
function demoAnchor(e){
  const id=e.id
  const route=id.startsWith('optics-print-')?'#gallery':id.startsWith('optics-leitz-')?'#projects/m3':id.startsWith('optics-nikon-')?'#projects/f3':'#projects/rollei'
  return ({'twin-range':route,handling:route,'dw-cowl':'#projects/f3',study:'#projects',negative:'#ideas',optics:'#gallery','film-lab':'#projects/f3'})[e.demo.split('/')[1].split('.')[0]]||
    ({'object-studies':'#projects',print:'#ideas',finder:'#gallery','final-gallery':'#gallery','final-ideas':'#ideas','final-projects':'#projects'})[id]||''
}
export function listenDetail(events){
  event=events
  panel.addEventListener('click',async e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled)return
    const v=b.dataset,act=v.act
    try{
      if(act==='close-entry'){event.clearEntry();return}
      if(act==='step-prev'||act==='step-next'){event.step(act==='step-prev'?-1:1);return}
      if(record){
        if(act==='shot-prev')shotAt(mediaIndex-1)
        if(act==='shot-next')shotAt(mediaIndex+1)
        if(v.frame!=null)shotAt(+v.frame)
        return
      }
      if(!asset)return
      if(act==='bundle')await exportSet([asset.id],b,true)
      if(act==='save-file')await download(asset.files[+v.idx].path)
      if(v.compare)compare(v.compare)
      if(v.back)$('.stage').dataset.base=v.back
      if(v.file!=null){
        const f=asset.files[+v.file]
        if(f.ext==='glb')await three()
        else if(f.width||+v.file===0)view(asset,+v.file)
        else await download(f.path)
      }
      if(act==='model')await three()
      if(act==='flat')view(asset)
      if(act==='zoom')$('.stage').classList.toggle('wide')
      if(act==='motion')play()
      if(act==='printer')await printer()
      if(act==='home-camera')live3d?.home()
      if(act==='save-print'||act==='save-vector')await savePrint(act==='save-vector',b)
    }catch(err){console.error(err);notify(err.message||'无法加载此文件')}
  })
  panel.addEventListener('keydown',e=>{
    if(e.target.closest('input,select,audio,[contenteditable]')||e.ctrlKey||e.altKey)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();const step=e.key==='ArrowLeft'?-1:1
      if(record&&record.images.length>1)shotAt(mediaIndex+step)
      else event.step(step)
    }
  })
}

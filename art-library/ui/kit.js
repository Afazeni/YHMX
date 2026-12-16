import {inflateSync,zipSync,strToU8} from 'fflate'
export const db=window.YHMXLibrary
export const items=new Map(db.entries.map(e=>[e.id,e]))
export const groups=Object.fromEntries(db.groups.map(g=>[g.id,g.title]))
export const versions=Object.fromEntries(db.versions.map(g=>[g.id,g.title]))
export const status={live:'现行',vintage:'往期可用',reserve:'备用', 'history-only':'历史参考'}
export const $=(s,root=document)=>root.querySelector(s)
export const $$=(s,root=document)=>[...root.querySelectorAll(s)]
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const pad=(i,n=2)=>String(i).padStart(n,'0')
export const fmt=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?Math.round(n/1024)+' KB':n+' B'
export const pict={
 search:'M17 17 22 22M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h2m3 0h13M3 12h2m3 0h13M3 19h2m3 0h13',
 folder:'M2 6h8l2-3h6l2 3h2v14H2zM3 10h18',
 download:'M12 2v13m-5-5 5 5 5-5M3 14v7h18v-7',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',tick:'M3 12l6 6L21 5',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1',close:'M5 5l14 14M19 5 5 19',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',down:'M5 9l7 7 7-7',
 arrow:'M4 20 20 4M6 4h14v14',play:'M6 3v18l15-9z',music:'M3 9v6m5-10v14m5-17v20m5-15v10m4-8v6',
 cube:'M12 2 2 7v10l10 5 10-5V7L12 2Zm0 20V12L2 7m10 5 10-5',layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 2l-4 20',scale:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 filter:'M3 6h7m5 0h6M3 18h12m4 0h2M3 12h2m4 0h12M11 4v4M7 10v4m10 2v4',
 reset:'M4 3v6h6M4 9a9 9 0 1 1 0 6',up:'M6 14l6-6 6 6'
}
export const glyph=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="square" stroke-linejoin="miter"><path d="'+pict[name]+'"/></svg>'
export function tool(action,name,symbol,attrs=''){
  return '<button type="button" class="tool" data-act="'+action+'" title="'+esc(name)+'" aria-label="'+esc(name)+'" '+attrs+'>'+glyph(symbol)+'</button>'
}
let timeout
export function notify(msg,delay=2300){
  const live=$('#notice');live.textContent=msg
  const root=$$('dialog[open]').at(-1)||document.body
  if(live.parentElement!==root)root.append(live)
  clearTimeout(timeout);live.classList.add('on')
  timeout=setTimeout(()=>live.classList.remove('on'),delay)
}
export function resetNotice(){if($('#notice'))document.body.append($('#notice'))}
export async function copy(value){
  try{
    if(!navigator.clipboard)throw Error()
    await navigator.clipboard.writeText(value)
  }catch{
    const container=$$('dialog[open]').at(-1)||document.body
    const a=document.createElement('textarea')
    a.value=value;a.style.cssText='position:fixed;top:0;left:0;opacity:0'
    const old=document.activeElement;container.append(a);a.select()
    const ok=document.execCommand('copy');a.remove();old?.focus({preventScroll:true})
    if(!ok){notify('浏览器限制了复制，可在源码中选取文字');return}
  }
  notify('已复制')
}
const scripts=new Map(),bank=new Map()
export function load(name){
  if(!scripts.has(name))scripts.set(name,new Promise((ok,error)=>{
    const s=document.createElement('script')
    s.src=name;s.onload=ok
    s.onerror=()=>{scripts.delete(name);error(new Error('读取失败 '+name))}
    document.head.append(s)
  }))
  return scripts.get(name)
}
export async function historyData(){
  if(!window.YHMXHistory)await load('./data/history.js')
  return window.YHMXHistory
}
window.YHMXBank=pairs=>{for(const [id,data] of pairs)bank.set(id,data)}
export async function bytes(path){
  const info=window.YHMXFiles[path]
  if(!info)throw Error('未登记 '+path)
  // On Pages the GLB bytes are served once, in the same compressed bank as offline.
  if(location.protocol!=='file:'&&!path.endsWith('.glb')){
    const response=await fetch('./'+path)
    if(!response.ok)throw Error('读取失败 '+path)
    return new Uint8Array(await response.arrayBuffer())
  }
  await load('./'+info.bank)
  const encoded=bank.get(info.key)
  let a
  if(Uint8Array.fromBase64)a=Uint8Array.fromBase64(encoded)
  else{
    const s=atob(encoded);a=new Uint8Array(s.length)
    for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)
  }
  const out=info.raw?a:inflateSync(a)
  if(out.length!==info.length)throw Error(path+' 内容不完整')
  return out
}
export function saveBlob(data,name,kind='application/octet-stream'){
  const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:kind}))
  const a=document.createElement('a')
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export async function download(path,name){saveBlob(await bytes(path),name||path.split('/').pop())}
export const keyName='yhmx.art-collection.v1'
export const chosen=new Set()
try{for(const id of JSON.parse(localStorage.getItem(keyName)||'[]'))if(items.has(id))chosen.add(id)}catch{}
export function storeBag(){
  try{localStorage.setItem(keyName,JSON.stringify([...chosen]))}catch{}
  $('#bagCount').textContent=chosen.size
  for(const b of $$('[data-pick]')){
    const picked=chosen.has(b.dataset.pick)
    b.setAttribute('aria-pressed',String(picked))
    b.setAttribute('aria-label',(picked?'从选集移除':'加入选集')+' · '+items.get(b.dataset.pick)?.title)
    b.title=picked?'从选集移除':'加入选集'
    b.innerHTML=glyph(picked?'tick':'plus')+(b.classList.contains('large-pick')?(picked?'已加入选集':'加入选集'):'')
  }
}
export const pick=(e,large=false)=>'<button type="button" data-pick="'+e.id+'" class="'+(large?'large-pick':'pick')+'"></button>'
export async function exportSet(ids,button,withCode){
  const set=ids.map(k=>items.get(k)).filter(Boolean)
  if(!set.length)return
  const files=new Map(),add=entry=>files.set(entry,entry)
  const sourcePaths=new Set()
  const trace=key=>{
    if(sourcePaths.has(key))return
    sourcePaths.add(key)
    const source=db.sources[key]
    if(source?.file)files.set('sources/'+key,source.file)
    for(const next of source?.dependencies||[])trace(next)
  }
  for(const v of set){
    for(const f of v.files)add(f.path)
    if(withCode)for(const p of v.src)trace(p)
  }
  // 样式变量声明了字体，随选集带上字体文件及完整授权。
  for(const v of db.entries.filter(v=>v.kind==='type'))for(const f of v.files)add(f.path)
  for(const notice of ['LICENSE','NOTICE.txt','CC-BY-NC-4.0.txt','three-LICENSE.txt','fflate-LICENSE.txt','taste-LICENSE.txt','glass-LICENSE.txt'])add('standards/'+notice)
  add('files/11-system/tokens.css');add('files/11-system/tokens.json');add('standards/component.css')
  add('standards/DESIGN.md');add('standards/README.md')
  const previous=button.innerHTML
  try{
    button.disabled=true
    const pack={}
    let k=0
    for(const [key,path] of files){
      button.textContent='正在打包 '+(++k)+' / '+files.size
      if(k%7===0)await new Promise(r=>setTimeout(r,1))
      const data=await bytes(path)
      pack[key]=[data,{level:/\.(?:svg|json|js|txt|css|md)$/.test(key)?4:0}]
    }
    pack['selection.json']=strToU8(JSON.stringify(set,null,2))
    const note=['# YHMX · 取用清单','','共 '+set.length+' 件。编号、出处、变体、校验值与复用说明保存在 selection.json。','',
      'YHMX · Field Terminal (2026) https://github.com/Yhmx6/YHMX 。原创代码 MIT，原创美术与文档正文 CC BY-NC 4.0。许可和第三方署名见 standards/NOTICE.txt。使用整套变量时一并保留 02-type 字体目录。源代码为参考片段，构建另需相应依赖。','',
      ...set.flatMap(o=>['## '+o.title+' · '+o.id,'',o.usage,'',o.rights,'','来源 '+o.origin,'',...o.files.map(f=>'- ['+f.label+']('+f.path+')'),''])]
    pack['README.md']=strToU8(note.join('\n'))
    saveBlob(zipSync(pack),'YHMX-'+(set.length===1?set[0].id:'selection-'+set.length)+'.zip','application/zip')
    notify('已导出 '+set.length+' 件资源')
  }finally{button.disabled=false;button.innerHTML=previous}
}
export function wave(row){
  return '<svg class="wave" viewBox="0 0 440 130" aria-hidden="true">'+row.wave.map((level,i)=>'<path d="M'+(i*4+1)+' '+(65-level*.58-1)+'v'+(2+level*1.16)+'"/>').join('')+'</svg>'
}
export function curve(row){
  const {samples,fallback}=row.curve
  const points=samples.length?samples.map((y,i)=>(i*10)+','+(130-100*y)).join('L'):(()=>{
    const [x,y,a,b]=fallback.match(/[\d.]+/g).map(Number)
    return '0 130C'+[x*320,130-100*y,a*320,130-100*b,320,30].join(' ')
  })()
  return '<svg class="curve" viewBox="-12 0 344 150" aria-hidden="true"><path d="M0 30H320V130H0Z" fill="none" stroke="currentColor" opacity=".3" stroke-dasharray="3 6"/><path d="M'+points+'" stroke="currentColor" fill="none" stroke-width="3"/><circle cx="0" cy="130" r="6" fill="currentColor"/><circle cx="320" cy="30" r="6" fill="currentColor"/></svg>'
}

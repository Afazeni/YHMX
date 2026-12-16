// Search tracked catalogs without downloading the artwork or installing dependencies.
import {readFile} from 'node:fs/promises'
const load=async file=>JSON.parse(await readFile(new URL('../../art-library/'+file,import.meta.url),'utf8'))
const [db,book]=await Promise.all([load('catalog.json'),load('archive.json')])
const args=process.argv.slice(2)
const limit=Math.max(1,Math.min(100,Number(args.find(x=>x.startsWith('--limit='))?.slice(8))||10))
const terms=args.filter(k=>!k.startsWith('--')).map(k=>k.trim().toLowerCase())
const home='https://yhmx6.github.io/YHMX/art-library/'
const order=['live','vintage','reserve','history-only']
const state=['现行','往期可用','备用','历史参考']
const labels=Object.fromEntries(db.groups.map(g=>[g.id,g.title]))
const match=fields=>{
  const text=fields.filter(Boolean).join(' ').toLowerCase()
  return terms.every(term=>text.includes(term))
}
const assets=db.entries.filter(e=>match([e.id,e.title,e.origin,e.usage,labels[e.group],db.sites[e.site-1],...e.tags,...e.src,...e.files.map(f=>f.path),e.id==='tokens'&&JSON.stringify(db.rules.base)]))
assets.sort((a,b)=>order.indexOf(a.status)-order.indexOf(b.status))
const sources=Object.entries(db.sources).filter(([name,f])=>match([name,f.sample,...(f.exports||[])])).map(([key,f])=>({key,assets:f.assets,category:labels[f.group]}))
const archive=book.history.filter(x=>match([x.id,'#'+x.number,x.title,x.state,x.ref,x.volume,x.area,x.idea,x.decision,...x.images.map(p=>p.label)]))
if(args.includes('--json')){
  console.log(JSON.stringify({assets:assets.slice(0,limit),sources:sources.slice(0,limit),archive:archive.slice(0,limit)},null,2))
}else{
  console.log('资源',assets.length)
  for(const a of assets.slice(0,limit)){
    console.log('  ['+state[order.indexOf(a.status)]+'] '+a.title+' · '+a.origin)
    console.log('  '+home+'#asset/'+a.id)
  }
  console.log('参考路径',sources.length)
  for(const s of sources.slice(0,limit))console.log('  '+s.key+' · '+s.category)
  console.log('档案',archive.length)
  for(const d of archive.slice(0,limit))console.log('  #'+d.number+' '+d.title+' · '+home+'#archive/'+d.id)
}

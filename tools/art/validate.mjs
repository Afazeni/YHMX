import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,readdir,lstat} from 'node:fs/promises'
import {join,resolve,relative,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inflateSync} from 'fflate'

const sha=b=>createHash('sha256').update(b).digest('hex')
const json=file=>readFile(file,'utf8').then(JSON.parse)
const banned=/indexedDB|yh-mx-field-journal|window\.fieldReader=|id="note-text"|id="edition"|YHMX-LOCAL-NOTES|file:\/\/\/|[a-zA-Z]:[\\/]Users[\\/]/
function pathOf(dir,key){
  const path=resolve(dir,key)
  if(!path.startsWith(resolve(dir)+sep)||key.includes('\\')||key.includes('..'))throw Error('Invalid asset path')
  return path
}

export async function verifyArt(stage,previous=0){
  const library=join(stage,'art-library'),archive=join(stage,'design-archive')
  const catalog=await json(join(library,'catalog.json'))
  const idx=await json(join(library,'data/archive.json'))
  const nonWeb=new Set(),files=new Set()
  const banks=JSON.parse((await readFile(join(library,'data/banks.js'),'utf8')).trim().slice('window.YHMXFiles='.length,-1))
  const assets=catalog.entries
  const notices=['standards/LICENSE','standards/NOTICE.txt','standards/CC-BY-NC-4.0.txt','standards/taste-LICENSE.txt','standards/glass-LICENSE.txt','standards/three-LICENSE.txt','standards/fflate-LICENSE.txt']
  for(const name of notices)assert((await readFile(pathOf(library,name))).length>200,name)
  assert.equal(assets.length,catalog.stats.all)
  assert.equal(assets.filter(e=>e.status==='live').length,catalog.stats.live)
  for(const e of assets){
    if(e.thumb)await lstat(pathOf(library,e.thumb))
    for(const f of e.files){
      let data
      if(f.ext==='glb'){
        const desc=banks[f.path]
        assert(desc?.bank?.match(/^data\/banks\/[0-9]+\.js$/))
        const source=await readFile(pathOf(library,desc.bank),'utf8')
        const items=new Map(JSON.parse(source.trim().slice('window.YHMXBank('.length,-2)))
        const block=Buffer.from(items.get(desc.key),'base64')
        data=desc.raw?block:inflateSync(block)
        nonWeb.add(f.path)
      }else data=await readFile(pathOf(library,f.path))
      assert.equal(data.length,f.size)
      assert.equal(sha(data),f.hash,f.path)
    }
  }
  for(const source of Object.values(catalog.sources))if(source.file){
    assert.match(source.file,/^sources\/.+\.txt$/)
    assert.equal(sha(await readFile(pathOf(library,source.file))),source.hash)
  }
  const demos=new Set(),images=new Set()
  for(const e of idx.history){
    await lstat(pathOf(library,e.thumb))
    if(e.demo)demos.add(e.demo)
    for(const f of e.images){
      const data=await readFile(pathOf(archive,f.file))
      assert.equal(sha(data),f.sha256,f.file)
      images.add(f.sha256)
    }
  }
  assert.equal(idx.history.length,idx.stats.items)
  assert.equal(images.size,idx.stats.unique)
  assert.equal(demos.size,idx.stats.demos)
  assert.equal(sha(await readFile(join(archive,'entries.js'))),idx.registry)
  let size=previous
  for(const dir of [library,archive]){
    for(const file of await readdir(dir,{recursive:true,withFileTypes:true})){
      assert(!file.isSymbolicLink())
      if(file.isDirectory())continue
      const path=join(file.parentPath,file.name)
      const key=relative(dir,path).split(sep).join('/')
      const info=await lstat(path)
      assert(info.isFile()&&info.nlink===1)
      size+=info.size
      assert(!/(?:^|\/)(?:\.git|\.env)|\.(?:sqlite|sqlite3|bak|pem|env|key|zip|mp4|blend)$/i.test(key))
      if(key.startsWith('demos/'))assert(demos.has(key)&&!/(?:handling|film-lab|twin-range|dw-cowl)\.html$/.test(key))
      if(/\.(?:html|js|txt|svg|json)$/.test(key)&&!key.startsWith('data/banks/')){
        const source=await readFile(path,'utf8')
        assert(!banned.test(source),'Private module or local path in '+key)
        if(key.endsWith('.html')){
          for(const m of source.matchAll(/<script id="public-records" type="application\/json">([\s\S]*?)<\/script>/g))assert.deepEqual(JSON.parse(m[1]),[])
        }
      }
      files.add(path)
    }
  }
  assert(size<1_000_000_000,'Check published size before deployment')
  console.log('PASS',assets.length,'entries,',images.size,'archive images,',demos.size,'interactive snapshots,',nonWeb.size,'compressed GLBs,',files.size,'files,',size,'bytes incl. host')
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url))await verifyArt(resolve('.work/art-pages'))

// 直接双击打开时浏览器不能 fetch 相邻任意文件。按需读取分包，导出和模型预览均无需网络。
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {dirname,join,extname} from 'node:path'
import {createHash} from 'node:crypto'
import {deflateSync} from 'fflate'
export async function makeOffline(directory){
const at=path=>join(directory,'art-library',path)
const put=async(path,bytes)=>{await mkdir(dirname(at(path)),{recursive:true});await writeFile(at(path),bytes)}
const ext=p=>extname(p).slice(1)
const json=async path=>JSON.parse(await readFile(path,'utf8'))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const book=await json(at('catalog.json'))
const names=new Set(book.entries.flatMap(e=>e.files.map(f=>f.path)))
for(const s of Object.values(book.sources))if(s.file)names.add(s.file)
for(const name of ['standards/DESIGN.md','standards/component.css','standards/README.md','standards/three-LICENSE.txt','standards/fflate-LICENSE.txt','standards/LICENSE','standards/NOTICE.txt','standards/CC-BY-NC-4.0.txt','standards/taste-LICENSE.txt','standards/glass-LICENSE.txt'])names.add(name)
const table={},unique=new Map()
let assets=[],total=0,size=0,n=0
async function flush(){
  if(!assets.length)return
  const name='data/banks/'+String(++n).padStart(3,'0')+'.js'
  const data=assets.map(([info,payload])=>{
    info.bank=name
    return [info.key,payload]
  })
  await put(name,'window.YHMXBank('+JSON.stringify(data)+');\n')
  size=0;assets=[]
}
for(const path of [...names].sort()){
  const b=await readFile(at(path)),h=digest(b)
  if(unique.has(h)){table[path]=unique.get(h);continue}
  const plain=['webp','png','jpg','bake','woff2'].includes(ext(path))
  const bytes=plain?b:Buffer.from(deflateSync(b,{level:5}))
  const info={key:h.slice(0,20),raw:plain,length:b.length}
  if(size+bytes.length>1600000)await flush()
  size+=bytes.length;total+=bytes.length
  table[path]=info;unique.set(h,info)
  assets.push([info,bytes.toString('base64')])
}
await flush()
await put('data/banks.js','window.YHMXFiles='+JSON.stringify(table)+';\n')
console.log('按需取用',names.size,'个文件，',n,'组，',Math.round(total/1024/1024),'MiB')
}

// Serve only the verified library and the accompanying public design archive.
import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {realpath,stat} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../../.work/art-pages/',import.meta.url))
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',txt:'text/plain; charset=utf-8',md:'text/plain; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg',glb:'model/gltf-binary',woff2:'font/woff2',wav:'audio/wav',bake:'application/octet-stream'}
export async function serve(port=0){
  const basePath=await realpath(root)
  const server=createServer(async(req,res)=>{
    try{
      if(!['HEAD','GET'].includes(req.method))throw Error()
      const href=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
      if(['/','/YHMX/','/YHMX/art-library'].includes(href)){res.writeHead(302,{Location:'/YHMX/art-library/'});res.end();return}
      const parts=(href.endsWith('/')?href+'index.html':href).split('/').slice(1)
      if(parts.shift()!=='YHMX'||!['art-library','design-archive'].includes(parts[0])||parts.some(k=>!k||k.startsWith('.')||/[\\:]/.test(k)))throw Error()
      const target=await realpath(resolve(basePath,...parts))
      const kind=extname(target).slice(1)
      if(!target.startsWith(basePath+sep)||!Object.hasOwn(types,kind)&&!target.endsWith(sep+'LICENSE'))throw Error()
      const info=await stat(target)
      if(!info.isFile())throw Error()
      res.writeHead(200,{'Content-Type':types[kind]||'text/plain','Content-Length':info.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
      if(req.method==='HEAD')res.end()
      else createReadStream(target).on('error',()=>res.destroy()).pipe(res)
    }catch{res.writeHead(404);res.end('Not found')}
  })
  return new Promise((ok,bad)=>{
    server.once('error',bad);server.listen(port,'127.0.0.1',()=>{
      const url='http://127.0.0.1:'+server.address().port+'/YHMX/art-library/'
      console.log(url);ok({server,url})
    })
  })
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url))await serve(Number(process.env.ART_PORT||4174))

// Assemble a separate Pages tree. Leave public/ subject to the portfolio's original allowlist.
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,readFile,readdir,lstat,writeFile,rename} from 'node:fs/promises'
import {join,resolve,dirname,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import {compile} from './compile.mjs'
import {verifyPublic} from '../pages.mjs'
import {verifyArt} from './validate.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
process.chdir(root)
const work=join(root,'.work')
await mkdir(work,{recursive:true})
const stage=await mkdtemp(join(work,'art-stage-'))
const py=process.env.YHMX_PYTHON
const python=[py,'python3','python','py'].filter(Boolean).find(name=>
  spawnSync(name,['-I','-c','import sys;sys.exit(sys.version_info<(3,11))'],{stdio:'ignore',windowsHide:true,timeout:10000}).status===0)
if(!python)throw Error('Set YHMX_PYTHON to a Python 3.11 or later executable')
const result=spawnSync(python,['-I','-X','utf8','tools/art/prepare.py',stage],{stdio:'inherit',windowsHide:true})
if(result.status!==0)throw Error('Unable to restore the verified art pack')
await compile(stage)
let siteBytes=0
if(process.argv.includes('--portfolio')){
  const pub=resolve('public')
  const files=Object.create(null)
  if((await lstat(pub)).isSymbolicLink())throw Error('public must be a real directory')
  for(const ent of await readdir(pub,{recursive:true,withFileTypes:true})){
    if(ent.isSymbolicLink())throw Error('Links are not permitted in public')
    if(ent.isDirectory())continue
    const file=join(ent.parentPath,ent.name)
    if(!ent.isFile()||(await lstat(file)).nlink!==1)throw Error('Unexpected public file')
    const name=relative(pub,file).replaceAll('\\','/')
    files[name]=await readFile(file)
    siteBytes+=files[name].length
  }
  verifyPublic(files)
  if(files['dist/app.js'].toString()!==JSON.parse(await readFile('dist/visitor.txt','utf8')).code)throw Error('Visitor code mismatch')
  for(const [k,v]of Object.entries(files)){
    await mkdir(dirname(join(stage,k)),{recursive:true})
    await writeFile(join(stage,k),v,{flag:'wx'})
  }
}
await verifyArt(stage,siteBytes)
const dest=join(work,'art-pages')
if(existsSync(dest)){
  if((await lstat(dest)).isSymbolicLink()||!existsSync(join(dest,'art-library','index.html')))throw Error('Unknown Pages directory')
  // Preserve the previous staging tree in case it contains local edits.
  const prior=join(work,'art-previous-'+Date.now())
  await rename(dest,prior)
  try{await rename(stage,dest)}catch(e){await rename(prior,dest);throw e}
  console.log('Previous local build preserved in',relative(root,prior))
}else await rename(stage,dest)
console.log('Static files ready in .work/art-pages')

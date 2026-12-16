// Compile the library independently. Only artwork dependencies are bundled.
// The art page does not load the portfolio shell, journal, or a user profile.
import {build} from 'esbuild'
import {resolve,dirname,join} from 'node:path'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
const entries=join(root,'art-library/ui')
export async function compile(dir){
  const out=join(resolve(dir),'art-library')
  await mkdir(out,{recursive:true})
  const common={absWorkingDir:root,bundle:true,target:'es2021',minify:true,legalComments:'inline',format:'iife',metafile:true}
  const jobs=[['main','app'],['model','viewer','YHMXView'],['print','print','YHMXPrint']]
  const results=await Promise.all(jobs.map(([name,file,globalName])=>build({
    ...common,entryPoints:[join(entries,name+'.js')],outfile:join(out,file+'.js'),globalName,
    plugins:name!=='print'?[]:[{name:'art-helpers',setup(b){
      b.onResolve({filter:/runtime\.js$/},()=>({path:'helpers',namespace:'art'}))
      b.onLoad({filter:/.*/,namespace:'art'},()=>({contents:"export const number=n=>String(n).padStart(2,'0')",loader:'js'}))
    }}]
  })))
  for(const {metafile}of results)for(const file of Object.keys(metafile.inputs)){
    if(/src\/(?:journal\/|app\.js|runtime\.js|models\/)/.test(file))throw Error('Unexpected library module: '+file)
  }
  for(const [src,dst]of [['page.html','index.html'],['library.css','library.css']]){
    await writeFile(join(out,dst),await readFile(join(entries,'..',src)))
  }
}

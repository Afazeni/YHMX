import {db,items,esc,glyph,copy,download} from './kit.js'
// 只解析项目内标准文件使用的有限 Markdown 子集。用户数据不进入 HTML。
const direct=path=>path==='art-library/README.md'?'https://github.com/Yhmx6/YHMX/tree/main/art-library':path.replace(/^art-library\//,'').replace(/^design-archive\//,'../design-archive/')
const inline=text=>esc(text).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,title,path)=>'<a href="'+direct(path)+'" target="_blank" rel="noopener">'+title+' ↗</a>')
function markdown(body){
  const output=[]
  let table=false
  for(const line of body.split('\n')){
    if(table&&!line.startsWith('|')){output.push('</tbody></table></div>');table=false}
    if(!line.trim())continue
    if(line.startsWith('### '))output.push('<h3>'+inline(line.slice(4))+'</h3>')
    else if(line.startsWith('|')){
      if(/^\|[\s|:-]+$/.test(line))continue
      const tag=table?'td':'th'
      if(!table){output.push('<div class="table"><table><tbody>');table=true}
      output.push('<tr>'+line.slice(1,-1).split('|').map(t=>'<'+tag+'>'+inline(t.trim())+'</'+tag+'>').join('')+'</tr>')
    }else if(/^(?:-|\d+\.) /.test(line))output.push('<p class="bullet">'+inline(line.replace(/^(?:-|\d+\.) /,''))+'</p>')
    else output.push('<p>'+inline(line)+'</p>')
  }
  if(table)output.push('</tbody></table></div>')
  return output.join('')
}
export function guide(){
  const rules=db.rules
  const samples=(ids)=>'<div class="guide-shots">'+ids.map(k=>'<button data-open="'+k+'"><img loading="lazy" src="'+items.get(k).thumb+'" alt=""><b>'+esc(items.get(k).title)+glyph('arrow')+'</b></button>').join('')+'</div>'
  const swatches=Object.entries(rules.labels).map(([k,v])=>[k,rules.base[k],v]).concat(rules.bands.map((c,i)=>['--band-0'+(i+1),c,db.sites[i]]))
  const chips='<div class="chips">'+swatches.map(([key,color,label])=>'<button data-copy="'+color+'" title="复制 '+color+'"><i style="background:'+color+'"></i><b>'+label+'</b><small>'+color.toUpperCase()+' '+glyph('copy')+'</small><code>'+key+'</code></button>').join('')+'</div>'
  const fonts='<div class="fontcards">'+['font-anybody','font-field-sc','font-martian'].map((k,i)=>'<button data-open="'+k+'"><b style="font-family:var('+items.get(k).font+')">'+['YHMX','山海','01.62'][i]+'</b><small>'+items.get(k).title+'</small></button>').join('')+'</div>'
  const example='<div class="component-strip"><button class="yellow" data-save="standards/component.css">'+glyph('download')+'下载组件样式</button><button class="flat" data-open="tokens">查看变量</button><button class="flat" data-open="symbol-sheet">取用图标</button></div>'
  const intro=[samples(['home-field','gallery-view','badge-01']),chips,fonts,example,samples(['print-desk','dial-night','logbook'])]
  const parts=window.YHMXStandards.doc.split(/^## /m).slice(1).map(t=>[t.slice(0,t.indexOf('\n')),t.slice(t.indexOf('\n'))])
  return '<div class="guide"><aside><b>执行目录</b>'+parts.map(([h],i)=>'<button data-guide="'+i+'">'+esc(h.replace('. ','　'))+'</button>').join('')+
    '<button class="yellow" data-save="standards/DESIGN.md">'+glyph('download')+'标准原文</button><button class="flat" data-open="tokens">'+glyph('layers')+'取用样式包</button></aside><div class="pages">'+parts.map(([h,t],i)=>'<section id="guide-'+i+'"><h2>'+esc(h)+'</h2>'+intro[i]+markdown(t)+'</section>').join('')+'</div></div>'
}
export function listenGuide(){
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-guide]')
    if(el)document.getElementById('guide-'+el.dataset.guide)?.scrollIntoView({block:'start'})
  })
}

import {paperParts,printSvg,press,studies} from '../../src/printworks.js'
export {rasterize} from '../../src/print-export.js'
export function draw(host,n,site){
  host.innerHTML=printSvg(n,paperParts(n,site).join(''))
  const set=press(host,n)
  return v=>{set(v);return studies[n].format(v)}
}
export function serialize(host,style){
  const el=host.querySelector('svg.print').cloneNode(true)
  el.setAttribute('width',500);el.setAttribute('height',700)
  const sheet=document.createElementNS('http://www.w3.org/2000/svg','style')
  sheet.textContent=style
  el.prepend(sheet)
  return new XMLSerializer().serializeToString(el)
}

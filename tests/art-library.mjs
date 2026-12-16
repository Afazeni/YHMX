import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {readFile,mkdir} from 'node:fs/promises'
import {unzipSync} from 'fflate'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {serve} from '../tools/art/serve.mjs'
import {createHash} from 'node:crypto'
const at=name=>resolve('art-library',name)
const digest=buf=>createHash('sha256').update(buf).digest('hex')
const json=async name=>JSON.parse(await readFile(name,'utf8'))
const qa=process.env.ART_SHOTS
if(qa)await mkdir(qa,{recursive:true})
const catalog=await json(at('catalog.json')),basePort=process.env.TEST_ART_URL
const host=basePort?{url:basePort}:await serve()
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',args:['--mute-audio','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const file=process.env.ART_OFFLINE&&pathToFileURL(resolve(process.env.ART_OFFLINE,'art-library/index.html')).href
try{
 for(const [mode,url]of [['offline',file],['http',host.url]]){
  if(!url)continue
  const offline=mode==='offline'
  if(process.env.ART_MODE&&process.env.ART_MODE!==mode)continue
  const context=await browser.newContext({viewport:{width:1440,height:920},hasTouch:true,reducedMotion:'reduce',locale:'zh-CN',offline,acceptDownloads:true})
  const page=await context.newPage()
  // 用隔离的副本接收复制结果，避免覆盖使用者的系统剪贴板。
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.testCopied=t;return Promise.resolve()}}})})
  page.setDefaultTimeout(basePort?55000:22000)
  const errors=[]
  context.on('page',tab=>tab.on('pageerror',e=>errors.push(e.message.slice(0,170))))
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',x=>{if(x.type()==='error')errors.push(x.text().slice(0,144))})
  context.on('response',r=>{if(r.status()>=400)errors.push(String(r.status())+' '+r.url().slice(0,160))})
  context.on('request',r=>{
    const u=r.url()
    if(/^(?:edge|chrome):\/\//.test(u))return // 浏览器自己的下载面板与图标，只检查网页资源请求。
    if(!['data:','blob:',offline?'file:':new URL(url).origin+'/'].some(v=>u.startsWith(v)))errors.push('外部访问 '+u.slice(0,120))
  })
  const loc=s=>page.locator(s).first(),wait=s=>loc(s).waitFor(),click=s=>loc(s).click(),key=k=>page.keyboard.press(k)
  const asset=async id=>{
    await page.goto(url+'#asset/'+id)
    await wait('#entry[open]')
    await page.waitForFunction(id=>document.querySelector('#entry .keycopy')?.textContent===id,id)
  }
  const close=async()=>{await key('Escape');await loc('#entry').waitFor({state:'hidden'})}
  const shot=async id=>{
    if(!qa)return
    await page.mouse.move(1,1);await page.waitForTimeout(370)
    await page.screenshot({path:join(qa,mode+'-'+id+'.png')})
  }
  const download=async selector=>{
    const [d]=await Promise.all([page.waitForEvent('download',{timeout:50000}),click(selector)])
    const bytes=await readFile(await d.path())
    assert.ok(bytes.length)
    return {name:d.suggestedFilename(),bytes}
  }
  try{
    await page.goto(url)
    await wait('[data-open=site-01]')
    await page.evaluate(()=>document.fonts.ready)
    await shot('home')
    const find=loc('#query')
    await find.fill('海岸 线稿')
    await wait('[data-open=ink-02]')
    await click('[data-pick=ink-02]')
    await find.fill('光圈')
    await wait('[data-pick=print-iris]');await click('[data-pick=print-iris]')
    assert.equal(await loc('#bagCount').textContent(),'2')
    await click('[data-act=bag]');await wait('#drawer[open]')
    await click('[data-act=brief]')
    const memo=await page.evaluate(()=>window.testCopied)
    assert(memo.includes('DESIGN.md')&&memo.includes('ink-02')&&memo.includes('print-iris'))
    await shot('selected')
    const zip=await download('[data-act=export]')
    const unpacked=unzipSync(zip.bytes)
    const selection=JSON.parse(new TextDecoder().decode(unpacked['selection.json']))
    assert.equal(selection.length,2)
    for(const item of selection)for(const f of item.files)assert.equal(digest(unpacked[f.path]),f.hash)
    assert(unpacked['files/02-type/field-sc.woff2']&&unpacked['standards/DESIGN.md']&&unpacked['sources/src/printworks.js'])
    console.log(mode,'选集',Object.keys(unpacked).length,'项')
    await key('Escape');await page.reload();await wait('[data-open=site-01]')
    assert.equal(await loc('#bagCount').textContent(),'2')
    await click('[data-act=bag]');await click('[data-act=clear-bag]');await click('[data-act=clear-bag]');await key('Escape')
    await click('[data-scope=vintage]')
    await wait('.card')
    const before=await loc('.matches').innerText()
    assert.equal(before,catalog.entries.filter(v=>v.status==='vintage').length+' 项')
    await loc('#format').selectOption('v:v22')
    assert(await page.locator('.card').count()>0)
    await shot('versions')
    await click('[data-scope=live]')
    await asset('scene-02');await click('[data-compare]')
    await wait('.comparison input')
    await loc('.comparison input').fill('33')
    assert.equal(await loc('.comparison').evaluate(el=>el.style.getPropertyValue('--division')),'33%')
    await shot('compare')
    await click('.comparison + .media-actions [data-open]')
    await wait('#entry [data-compare="scene-02"]');await close()
    await click('[data-filter=icon]')
    await wait('[data-open=icon-gallery]')
    await click('[data-open=icon-gallery]')
    const svg=await download('[data-act=save-file]')
    assert(svg.bytes.toString().includes('<svg'))
    await click('#entry [data-source="src/icons.js"]')
    await page.waitForFunction(()=>document.querySelector('#code pre')?.textContent.includes('function icon'))
    await key('Escape')
    await close()
    await asset('print-ridge')
    await click('[data-act=printer]');await wait('.workprint svg')
    await loc('#setting').fill('54');await loc('#location').selectOption('2')
    const pn=await download('[data-act=save-print]'),vec=await download('[data-act=save-vector]')
    const m=await sharp(pn.bytes).metadata()
    assert.deepEqual([m.width,m.height],[2000,2800])
    assert(vec.bytes.toString().includes('data-pass-ink="2"')&&vec.bytes.toString().includes('@font-face'))
    await shot('poster')
    await close()
    if(offline){
      for(const a of catalog.entries.filter(e=>e.kind==='print')){
        await asset(a.id);await click('[data-act=printer]');await wait('.workprint svg')
        const output=await loc('.media-actions output').innerText()
        assert.equal(output,a.reading,a.id)
        assert.equal(await page.locator('.workprint svg [data-pass-ink]').count(),3)
        for(const i of ['0','1','2']){
          await loc('#location').selectOption(i)
          await loc('#setting').fill('61')
          assert.equal(await loc('.workprint [data-reading]').textContent(),await loc('.media-actions output').innerText())
        }
        await close()
      }
      console.log('8 张 × 3 站印版可调')
    }
    for(const a of catalog.entries.filter(e=>e.geometry&&(offline||!basePort||e.id==='slice-02'))){
      await asset(a.id);await click('[data-act=model]')
      await wait('.three-slot canvas')
      await page.waitForTimeout(430)
      if(a.geometry.cut)await loc('.level input').fill('90')
      await shot(a.id)
      const pixels=await loc('.three-slot canvas').screenshot()
      const d=await sharp(pixels).stats()
      if(d.channels[0].stdev<8)throw Error('疑似空白画面 '+a.id)
      const box=await loc('.three-slot canvas').boundingBox()
      await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5)
      await page.mouse.down();await page.mouse.move(box.x+box.width*.7,box.y+box.height*.38,{steps:4});await page.mouse.up()
      await page.waitForTimeout(180)
      const rotated=await loc('.three-slot canvas').screenshot()
      assert.notEqual(digest(rotated),digest(pixels),a.id)
      await click('[data-act=home-camera]');await close()
      console.log('GLB',a.id,d.channels[0].stdev.toFixed(2))
    }
    await asset('sound-click');await wait('#sample-audio')
    await loc('#sample-audio').evaluate(el=>{el.muted=true;return el.play()})
    await close()
    await click('[href="#archive"]');await wait('.historycard')
    await click('[data-scope="废案"]')
    assert.equal(await loc('.matches').textContent(),catalog.stats.design.counts['废案']+' 项')
    await click('[data-filter="review"]');await click('.historycard [data-open]')
    await wait('.revision a')
    await click('#entry .copy-path')
    const reference=await page.evaluate(()=>window.testCopied)
    assert(reference.includes('design-archive/index.html#')&&reference.includes('废案'))
    await shot('archive')
    const eid=await loc('#original').getAttribute('href')
    const [tab]=await Promise.all([page.waitForEvent('popup'),click('#original')])
    await tab.waitForURL(l=>l.hash===eid.slice(eid.indexOf('#')))
    await tab.locator('#entry[open]').waitFor()
    assert.equal(await tab.locator('#entry h2').first().textContent(),await loc('#entryName').textContent())
    await tab.close();await page.bringToFront()
    await close();await click('[href="#guide"]');await wait('.guide')
    assert.equal(await page.locator('.guide section').count(),5)
    await click('[href="#sources"]');await wait('.source-row')
    await find.fill('pass-art.js');await click('.source-row')
    await wait('#code[open] pre');await key('Escape')
    await click('[href="#assets"]')
    await wait('[data-open=site-01]')
    for(const [width,height]of [[320,568],[360,640],[390,844],[667,375],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]]){
      await page.setViewportSize({width,height})
      const test=await page.evaluate(()=>{
        const miss=[]
        if(document.documentElement.scrollWidth>innerWidth+1)miss.push('page')
        for(const b of document.querySelectorAll('nav a,.bag,.station-tabs button,.filterset input,.filterset select,.density button')){
          const r=b.getBoundingClientRect()
          if(r.width<1||r.height<1)continue
          if(r.left<0||r.right>innerWidth+1)miss.push(b.tagName)
        }
        return miss
      })
      assert.deepEqual(test,[],width+' overflow')
      if(width===390||width===320||width===1280)await shot('home-'+width)
      await click('[data-open=site-01]')
      assert(await loc('#entry').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'详情越界 '+width)
      await close()
    }
    assert.deepEqual(errors,[])
    console.log('PASS',mode,'搜索、筛选、旧版、源码、下载、归档、标准、尺寸')
  }catch(e){
    if(qa){await shot('failed');console.log('出现问题的位置',page.url(),await loc('#notice').textContent().catch(()=>''))}
    throw e
  }finally{if(errors.length)console.log(errors.slice(0,4));await context.close()}
 }
}finally{await browser.close();host.server?.close()}

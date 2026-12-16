import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

export async function mount(host,bytes,info){
  const glb=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  if(!host.isConnected)return
  const model=glb.scene
  const scene=new T.Scene()
  scene.add(model)
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.01
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label','三维视图。拖动旋转，滚轮或双指缩放。')
  host.replaceChildren(canvas)
  const camera=new T.PerspectiveCamera(38,1,.02,1700)
  const sky=new T.HemisphereLight(0xf3f8ff,0x79869c,1.28)
  const light=new T.DirectionalLight(0xfff4e2,2.26),fill=new T.DirectionalLight(0xeaf5ff,.62)
  light.position.set(-8,15,6);fill.position.set(10,5,-2)
  scene.add(sky,light,fill)
  const control=new OrbitControls(camera,canvas)
  control.maxPolarAngle=Math.PI*.95
  const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),span=box.getSize(new T.Vector3())
  const fit=info.recorder||info.cut
  const base=info.start||{}
  const centerPoint=fit?center:new T.Vector3(0,base.focus,0)
  const radius=fit?Math.max(span.x,span.y,span.z)*(info.cut?2.1:1.87):(base.depth||32)*1.14
  const extent=info.recorder?4.8:info.cut?Math.max(span.x,span.z)*.96:36
  const sc=light.shadow.camera
  Object.assign(sc,{left:-extent,right:extent,bottom:-extent,top:extent,near:.02,far:extent*7})
  sc.updateProjectionMatrix()
  light.position.set(-.9,1.65,.68).multiplyScalar(extent).add(centerPoint)
  light.target.position.copy(centerPoint);scene.add(light.target)
  light.castShadow=true;light.shadow.mapSize.set(1536,1536);light.shadow.bias=-.0003;light.shadow.normalBias=extent*.0019
  model.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=true}})
  renderer.shadowMap.needsUpdate=true
  // 原站的透视相机还带移轴。这里给自由相机单独设置抬角，绕轨时不穿进海面以下。
  const angle=base.yaw||0,up=info.cut?.47:info.recorder?base.up:Math.max(.145,base.up||0)
  if(!fit){control.maxPolarAngle=Math.PI*.495;control.enablePan=false}
  let raf=0
  const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;renderer.render(scene,camera)})}
  control.addEventListener('change',draw)
  const home=()=>{
    const distance=radius*Math.max(1,.93/camera.aspect)
    camera.position.set(Math.sin(angle)*Math.cos(up),Math.sin(up),Math.cos(angle)*Math.cos(up)).multiplyScalar(distance).add(centerPoint)
    control.target.copy(centerPoint)
    control.minDistance=radius*.09;control.maxDistance=radius*5
    control.update();draw()
  }
  function resize(){
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight)
    renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix();draw()
  }
  const watch=new ResizeObserver(resize)
  watch.observe(host);resize()
  let mixer
  if(glb.animations[0]){
    mixer=new T.AnimationMixer(model)
    const action=mixer.clipAction(glb.animations[0])
    action.loop=T.LoopOnce;action.clampWhenFinished=true;action.play()
  }
  function separate(t){if(!mixer)return;mixer.setTime(Math.min(.99999,Math.max(0,t)));renderer.shadowMap.needsUpdate=true;draw()}
  separate(.68);home()
  return {home,separate,dispose(){
    watch.disconnect();control.dispose();cancelAnimationFrame(raf);mixer?.stopAllAction()
    const cleanup=new Set()
    model.traverse(v=>{if(v.geometry)cleanup.add(v.geometry);if(v.material)for(const m of [].concat(v.material)){cleanup.add(m);for(const t of Object.values(m))if(t?.isTexture)cleanup.add(t)}})
    for(const v of cleanup){if(v.isTexture)v.image?.close?.();v.dispose()}
    light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }}
}

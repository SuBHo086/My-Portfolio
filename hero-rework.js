(function(){
const kolkataDateFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'long',day:'2-digit',month:'short',year:'numeric'});
const tokyoTimeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const londonTimeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function updateWorldTimes(){
  const now=new Date();
  $('#kolkata-date').textContent=kolkataDateFormat.format(now).replace(',',' /');
  $('#tokyo-time').textContent=tokyoTimeFormat.format(now);
  $('#london-time').textContent=londonTimeFormat.format(now);
}
updateWorldTimes();
setInterval(updateWorldTimes,15000);
const surface=$('#hero-name-canvas'),ctx=surface.getContext('2d')
const mask=document.createElement('canvas'),mc=mask.getContext('2d',{willReadFrequently:true})
const layer=document.createElement('canvas'),lc=layer.getContext('2d')
let tiles=[],w=0,h=0,dpr=1,raf=0,last=0,visible=false
const active=new Set(),pointer={x:-2000,y:-2000}
const cell=3
let initials=[]
const title='SAYAN DHAR'
const heroFooter=$('.hero-footer')
const revealDuration=1450
let titleSize=0, baseline=0, revealStart=null, titleReady=false
function revealTitle(){
  if(titleReady||revealStart!==null)return
  revealStart=performance.now()
  wake()
}
function paintEntrance(ms){
  if(titleReady)return false
  ctx.clearRect(0,0,w,h)
  if(revealStart===null)return true
  const elapsed=ms-revealStart
  if(elapsed>=revealDuration){
    titleReady=true
    return false
  }
  const t=clamp01(elapsed/revealDuration)
  const ease=t*t*(3-2*t)
  // A diagonal band of light picks up the lettering from the same side as the smoke.
  const edge=w*(1.52*ease-.26)
  const feather=w*.23
  const light=ctx.createLinearGradient(edge-feather,baseline,edge+feather,baseline+titleSize*.38)
  light.addColorStop(0,'rgba(255,104,47,0)')
  light.addColorStop(.36,'#ff9b4c')
  light.addColorStop(.53,'#ff5a12')
  light.addColorStop(1,'#ff4200')
  const exposure=ctx.createLinearGradient(edge-feather,baseline,edge+feather,baseline+titleSize*.38)
  exposure.addColorStop(0,'white')
  exposure.addColorStop(.4,'#ffffffeb')
  exposure.addColorStop(1,'transparent')
  ctx.save()
  ctx.translate(w/2,baseline-titleSize*.36)
  const scale=1+.055*(1-t)**3
  ctx.scale(scale,scale)
  ctx.translate(-w/2,-baseline+titleSize*.36)
  ctx.drawImage(mask,0,0,w,h)
  ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle=light
  ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation='destination-in'
  ctx.fillStyle=exposure
  ctx.fillRect(0,0,w,h)
  ctx.restore()
  raf=requestAnimationFrame(paint)
  return true
}
function paint(ms){
  raf=0
  if(!w||!h)return
  if(paintEntrance(ms))return
  const dt=last?Math.min(40,ms-last):16
  last=ms
  lc.clearRect(0,0,w,h)
  lc.drawImage(mask,0,0,w,h)
  lc.globalCompositeOperation='destination-out'
  const radius=Math.min(125,w*.23)
  if(visible && pointer.x >= 0 && hero.dataset.motion!=='off' && (!reduced.matches||hero.dataset.motion==='on')){
    for(const p of tiles){
      const dx=p.x-pointer.x,dy=p.y-pointer.y
      if(Math.abs(dx)>radius||Math.abs(dy)>radius)continue
      const edge=1-Math.hypot(dx,dy)/(radius*(.75+.25*p.seed))
      if(edge>0){p.target=Math.min(1,edge*2.8);active.add(p)}
    }
  }
  let settling=false
  for(const p of active){
    if(Math.abs(p.target-p.a)<.001)p.a=p.target
    else{
      p.a+=(p.target-p.a)*(1-Math.exp(-dt/(p.target>p.a?45:240)))
      settling=true
    }
    p.target=0
    if(p.a<.009){active.delete(p);continue}
    lc.globalAlpha=p.a
    lc.fillRect(p.x,p.y,cell,cell)
  }
  lc.globalAlpha=1
  lc.globalCompositeOperation='source-over'
  ctx.clearRect(0,0,w,h)
  ctx.drawImage(layer,0,0,w,h)
  ctx.fillStyle='#ffffff'
  for(const p of active){
    const distance=p.a*(14+55*p.seed)
    ctx.fillStyle=p.accent?'#ff682f':'#ffffff'
    ctx.globalAlpha=Math.min(1,p.a*1.45)*(.4+p.seed*.6)
    ctx.fillRect(p.x+p.dx*distance,p.y+p.dy*distance-12*p.a,1+p.seed*1.2,1+p.seed)
  }
  ctx.globalAlpha=1
  if(settling&&active.size)raf=requestAnimationFrame(paint)
}
function wake(){if(!raf){last=0;raf=requestAnimationFrame(paint)}}
function layout(){
  w=surface.clientWidth;h=surface.clientHeight
  if(!w||!h)return
  dpr=Math.min(devicePixelRatio,w<=700 ? 1.5 : 2)
  surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr)
  layer.width=surface.width;layer.height=surface.height
  ctx.setTransform(dpr,0,0,dpr,0,0);lc.setTransform(dpr,0,0,dpr,0,0)
  mask.width=layer.width;mask.height=layer.height
  mc.setTransform(dpr,0,0,dpr,0,0)
  mc.font='900 100px Inter, Arial'
  const size=Math.min(h*.72,w*.92/mc.measureText(title).width*100)
  mc.font='900 '+size+'px Inter, Arial';mc.textAlign='center';mc.fillStyle='white'
  // On short screens, lift the name clear of the text and buttons below it.
  const y=Math.min(h*.61+size*.35+43,heroFooter.offsetTop-Math.max(20,size*.16))
  mc.fillText(title,w/2,y)
  const left=(w-mc.measureText(title).width)/2
  baseline=y
  titleSize=size
  // Put each colour boundary in the actual gap between the glyphs.
  const glyphGap=(prefix,next)=>{
    const nextStart=mc.measureText(prefix+next).width-mc.measureText(next).width
    mc.textAlign='left'
    const right=mc.measureText(prefix).actualBoundingBoxRight
    const nextLeft=nextStart-mc.measureText(next).actualBoundingBoxLeft
    mc.textAlign='center'
    return Math.round(left+(right+nextLeft)/2)
  }
  const dStart=left+mc.measureText('SAYAN ').width
  initials=[[0,glyphGap('S','A')],[dStart,glyphGap('SAYAN D','H')-dStart]]
  // Recolour the S and D glyphs themselves; a straight vertical cut left orange on the neighbouring letter.
  mc.textAlign='left'
  for(const [letter,x] of [['S',left],['D',dStart]]){
    mc.globalCompositeOperation='destination-out'
    mc.fillText(letter,x,y)
    mc.globalCompositeOperation='source-over'
    mc.fillStyle='#ff682f'
    mc.fillText(letter,x,y)
  }
  mc.textAlign='center'
  // Only read back the strip containing the letters, especially on high-DPI screens.
  const firstRow=Math.max(0,Math.floor(y-size))
  const lastRow=Math.min(h,Math.ceil(y+3))
  const pixelTop=Math.floor(firstRow*dpr)
  const pixels=mc.getImageData(0,pixelTop,mask.width,Math.ceil(lastRow*dpr)-pixelTop).data
  const alphaAt=(x,row)=>{
    const offset=(Math.floor(row*dpr)-pixelTop)*mask.width+Math.floor(x*dpr)
    return pixels[offset*4+3] ?? 0
  }
  counter=readCounter(alphaAt,left,size,y)
  setZoomLettering(size,y)
  measureZoom()
  tiles=[];active.clear()
  for(let j=firstRow;j<lastRow;j+=cell){
    for(let i=0;i<w;i+=cell){
      if(alphaAt(i+1,j+1)<100)continue
      const seed=Math.random(),angle=seed*63
      tiles.push({x:i,y:j,a:0,target:0,seed,accent:initials.some(([start,width])=>i>=start&&i<start+width),dx:Math.cos(angle),dy:Math.sin(angle)*.76})
    }
  }
  wake()
}
function point(e){
  if(e.pointerType==='touch'||!titleReady||zoom>.05||root.classList.contains('opening'))return
  const rect=surface.getBoundingClientRect()
  pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top
  wake()
}
function leave(){pointer.x=pointer.y=-2000;wake()}
surface.onpointermove=surface.onpointerdown=point
surface.onpointerleave=surface.onpointercancel=leave
surface.onpointerup=e=>{if(e.pointerType!=='mouse')leave()}
// The first ResizeObserver notification builds the title once the font is ready.
const observeTitle=()=>{
  const observer=new ResizeObserver(layout)
  observer.observe(surface);observer.observe(heroFooter)
}
document.fonts.load('900 100px Inter').then(observeTitle,observeTitle)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)leave();wake()}).observe(surface)
new MutationObserver(wake).observe($('.hero'),{attributes:true,attributeFilter:['data-motion']})
document.addEventListener('visibilitychange',wake)
reduced.addEventListener('change',wake)
const hero=$('.hero'), motion=$('#hero-motion')
function syncMotionButton(){
  const override=hero.dataset.motion
  const enabled=override ? override==='on' : !reduced.matches
  motion.textContent=enabled?'Pause motion':'Play motion';
  motion.setAttribute('aria-pressed',String(!enabled))
  return enabled
}
syncMotionButton()
reduced.addEventListener('change',syncMotionButton)
motion.onclick=()=>{
  hero.dataset.motion=syncMotionButton()?'off':'on'
  syncMotionButton()
}
const entranceVideo=$('.hero-entrance')
if(entranceVideo){
  const entranceReduced=matchMedia('(prefers-reduced-motion: reduce)')
  const startTime=matchMedia('(max-width:700px)').matches ? 1.5 : 0
  if(startTime)entranceVideo.poster='assets/hero-entrance-mobile-poster.webp'

  let failed=false,stallTimer=0
  const useStaticHero=()=>{
    clearTimeout(stallTimer)
    titleReady=true
    wake()
    entranceVideo.pause()
    hero.setAttribute('data-video-fallback','')
    hero.setAttribute('data-entrance-complete','')
  }
  const failEntrance=()=>{failed=true;useStaticHero()}
  // The name waits for this video, so a slow or missing file must not hold it back.
  const watchStall=()=>{
    clearTimeout(stallTimer)
    const from=entranceVideo.currentTime
    stallTimer=setTimeout(()=>{
      if(!entranceVideo.paused&&entranceVideo.currentTime===from)failEntrance()
    },5000)
  }
  const syncEntranceVideo=()=>{
    // Let the orange intro finish before starting the hero's entrance clip.
    if(root.classList.contains('opening')){
      entranceVideo.pause()
      return
    }
    const reduceMotion=entranceReduced.matches&&hero.dataset.motion!=='on'
    if(reduceMotion){useStaticHero();return}
    if(failed||entranceVideo.error){useStaticHero();return}
    if(startTime&&!entranceVideo.readyState){
      // Mobile seeks before playing; metadata may never arrive.
      clearTimeout(stallTimer)
      stallTimer=setTimeout(()=>{if(!entranceVideo.readyState)failEntrance()},5000)
      return
    }
    if(hero.hasAttribute('data-video-fallback')){
      hero.removeAttribute('data-video-fallback')
      if(hero.hasAttribute('data-entrance-complete')){
        hero.removeAttribute('data-entrance-complete')
        entranceVideo.currentTime=startTime
      }
    }
    if(hero.dataset.motion==='off'){
      titleReady=true
      wake()
    }
    if(document.hidden||hero.dataset.motion==='off'||hero.hasAttribute('data-entrance-complete')||
      hero.hasAttribute('data-zooming')||hero.hasAttribute('data-through')||!hero.hasAttribute('data-onscreen')){
      entranceVideo.pause();return
    }
    watchStall()
    const attempt=entranceVideo.play()
    if(attempt&&typeof attempt.catch==='function')attempt.catch(error=>{
      if(error.name!=='AbortError')failEntrance()
    })
  }
  entranceVideo.addEventListener('ended',()=>hero.setAttribute('data-entrance-complete',''))
  entranceVideo.addEventListener('ended',revealTitle)
  entranceVideo.addEventListener('error',failEntrance)
  // A missing file reports its error on the source element, not the video.
  entranceVideo.querySelector('source').addEventListener('error',failEntrance)
  entranceVideo.addEventListener('waiting',watchStall)
  entranceVideo.addEventListener('playing',()=>hero.removeAttribute('data-video-fallback'))
  entranceReduced.addEventListener('change',syncEntranceVideo)
  document.addEventListener('visibilitychange',syncEntranceVideo)
  motion.addEventListener('click',()=>{failed=false;syncEntranceVideo()})
  new MutationObserver(syncEntranceVideo).observe(hero,{
    attributes:true,attributeFilter:['data-zooming','data-through','data-onscreen']
  })
  if(startTime){
    if(entranceVideo.readyState)entranceVideo.currentTime=startTime
    else entranceVideo.addEventListener('loadedmetadata',()=>{
      entranceVideo.currentTime=startTime
      syncEntranceVideo()
    },{once:true})
  }
  if(root.classList.contains('opening')){
    entranceVideo.pause()
    const openingObserver=new MutationObserver((_,observer)=>{
      if(root.classList.contains('opening'))return
      observer.disconnect()
      syncEntranceVideo()
    })
    openingObserver.observe(root,{attributes:true,attributeFilter:['class']})
  }else syncEntranceVideo()
}
new IntersectionObserver(([entry])=>{
  hero.toggleAttribute('data-onscreen',entry.isIntersecting)
}).observe(hero)
const smoke=$('.hero-smoke')
function syncSmoke(){
  const enabled=hero.dataset.motion==='on'||(!reduced.matches&&hero.dataset.motion!=='off')
  const visible=hero.hasAttribute('data-onscreen')&&!hero.hasAttribute('data-inside')&&
    !hero.hasAttribute('data-zooming')&&!document.hidden
  // The enhanced still replaces the smoke loop once the entrance ends.
  if(true||!enabled||!visible||!entranceVideo.ended||hero.hasAttribute('data-video-fallback')){
    smoke.pause()
    return
  }
  smoke.play().catch(()=>smoke.removeAttribute('data-playing'))
}
smoke.addEventListener('playing',()=>smoke.setAttribute('data-playing',''))
smoke.addEventListener('error',()=>smoke.removeAttribute('data-playing'))
entranceVideo.addEventListener('ended',syncSmoke)
document.addEventListener('visibilitychange',syncSmoke)
reduced.addEventListener('change',syncSmoke)
new MutationObserver(syncSmoke).observe(hero,{
  attributes:true,
  attributeFilter:['data-onscreen','data-inside','data-zooming','data-motion','data-video-fallback']
})
function moveReveal(event){
  if(root.classList.contains('opening')||hero.hasAttribute('data-inside')||hero.hasAttribute('data-zooming'))return
  if(event.pointerType==='touch'&&event.type!=='pointerdown')return
  const rect=hero.getBoundingClientRect()
  hero.style.setProperty('--spot-x',(event.clientX-rect.left)+'px')
  hero.style.setProperty('--spot-y',(event.clientY-rect.top)+'px')
  hero.setAttribute('data-reveal','')
}
const clearReveal=()=>hero.removeAttribute('data-reveal')
hero.addEventListener('pointermove',moveReveal)
hero.addEventListener('pointerdown',moveReveal)
hero.addEventListener('pointerleave',clearReveal)
hero.addEventListener('pointercancel',clearReveal)
hero.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')clearReveal()})
window.addEventListener('blur',clearReveal)
// Use the measured counter of the first A as the camera's destination.
const clamp01=value=>Math.max(0,Math.min(1,value))
const scene=$('.hero-scroll'),word=$('.hero-word'),portal=$('.clock-portal'),visual=$('.hero-visual')
let zoomFrame=0,zoom=0,scrollLength=1,sceneStart=0,previousFrame=0
let zoomVelocity=0
const clockComplete=.70
let settledTarget
let focus={x:0,y:0,radius:8},viewportWidth=1,viewportHeight=1,maxScale=1
let counter={x:0,y:0,radius:8}
const vector=$('.hero-vector'),vectorName=$('.hero-vector-name'),inkGradient=$('#hero-word-ink')
const zoomA=$('.hero-zoom-a')
function setZoomLettering(size,baseline){
  const top=surface.offsetTop,left=surface.offsetLeft
  const width=hero.clientWidth
  vectorName.setAttribute('x',left+w/2)
  vectorName.setAttribute('y',top+baseline)
  vectorName.setAttribute('font-size',size)
  // Inter Tight 900 outline in thousandths of an em, aligned to the second A.
  vector.removeAttribute('data-outline')
  const origin=vectorName.getStartPositionOfChar(3)
  zoomA.setAttribute('transform',`translate(${origin.x} ${origin.y}) scale(${size/1000})`)
  if(!vectorName.querySelector('tspan')){
    const parts=[['S','#ff682f'],['AYAN ','#fff'],['D','#ff682f'],['HAR','#fff']]
    vectorName.replaceChildren(...parts.map(([text,fill])=>{
      const span=document.createElementNS('http://www.w3.org/2000/svg','tspan')
      span.setAttribute('fill',fill);span.textContent=text
      return span
    }))
  }
}
function readCounter(alphaAt,left,size,baseline){
  const start=left+mc.measureText('SAY').width
  const end=left+mc.measureText('SAYA').width
  const center=(start+end)/2
  const gaps=[]
  for(let y=Math.floor(baseline-size*.60);y<baseline-size*.22;y++){
    if(y<0||y>=h)continue
    const solid=x=>alphaAt(x,y)>160
    let l=Math.round(center),r=l
    if(solid(l))continue
    while(l>start&&!solid(l))l--
    while(r<end&&!solid(r))r++
    if(l>start&&r<end&&r-l>2)gaps.push({x:(l+r)/2,y,width:r-l})
  }
  if(!gaps.length)return {x:center,y:baseline-size*.38,radius:Math.max(2,size*.032)}
  const mid=gaps[Math.floor(gaps.length*.53)]
  return {x:mid.x,y:mid.y,radius:Math.max(2,Math.min(mid.width*.31,gaps.length*.23))}
}
function measureZoom(){
  sceneStart=scene.getBoundingClientRect().top+scrollY
  scrollLength=Math.max(1,scene.offsetHeight-hero.offsetHeight)
  focus={x:surface.offsetLeft+counter.x,y:surface.offsetTop+counter.y,radius:counter.radius}
  viewportWidth=hero.clientWidth||1
  viewportHeight=visual.clientHeight||1
  const distanceToCorner=Math.hypot(Math.max(focus.x,viewportWidth-focus.x),Math.max(focus.y,viewportHeight-focus.y))
  maxScale=distanceToCorner/Math.max(2,focus.radius)*1.16
  settledTarget=undefined
  scheduleZoom()
}
function motionDisabled(){
  return (reduced.matches&&hero.dataset.motion!=='on')||hero.dataset.motion==='off'
}
function zoomTarget(){
  if(motionDisabled())return 0
  const progress=(scrollY-sceneStart)/scrollLength
  // Let the clock settle just before the sticky scene releases on phones.
  return Math.min(clockComplete,Math.max(0,progress)*(viewportWidth<=700 ? .78 : 1))
}
// Skip unchanged custom properties: each write restyles the element's whole subtree.
const varCache=new WeakMap()
function setVar(el,name,value){
  const v=typeof value==='number'?Math.round(value*1000)/1000:value
  let c=varCache.get(el);if(!c)varCache.set(el,c={})
  if(c[name]!==v){c[name]=v;el.style.setProperty(name,v)}
}
function renderZoom(now){
  zoomFrame=0
  const disabled=motionDisabled()
  const mobile=viewportWidth<=700
  const target=zoomTarget()
  const delta=target-zoom
  const dt=previousFrame?Math.min(42,now-previousFrame):16.7
  previousFrame=now
  // A critically damped spring preserves velocity between wheel events and reversals.
  const rate=1/(mobile ? 44 : 76)
  const decay=Math.exp(-rate*dt)
  const change=zoomVelocity-rate*delta
  zoom=target+(change*dt-delta)*decay
  zoomVelocity=(zoomVelocity-rate*change*dt)*decay
  const settled=disabled||(Math.abs(target-zoom)<.00001&&Math.abs(zoomVelocity)<.000001)
  if(settled){
    zoom=target
    zoomVelocity=0
  }
  // Scrolling early should still take the visitor through a visible A.
  if(!titleReady&&zoom>.001){
    revealTitle()
    revealStart=Math.min(revealStart,now-revealDuration*clamp01(zoom/.035))
    wake()
  }
  const smooth=t=>{t=clamp01(t);return t*t*(3-2*t)}
  const dive=smooth((zoom-.04)/.53)
  const scale=Math.pow(maxScale,dive)
  const center=smooth((zoom-.075)/.29)
  const cx=focus.x+(viewportWidth/2-focus.x)*center
  const cy=focus.y+(viewportHeight/2-focus.y)*center
  setVar(word,'--vector-in',smooth((zoom-.022)/.018))
  setVar(visual,'--dive',smooth((zoom-.08)/.22))
  setVar(visual,'--header-out',smooth((zoom-.015)/.115))

  // The clip extends under the strokes of the A. Its edges stay hidden behind the type.
  const unit=titleSize*scale
  // Switch before the browser reaches its large-font rasterization limit.
  const outline=unit>(mobile ? 1.8*viewportWidth : 1.55*Math.max(viewportWidth,viewportHeight))
  vector.toggleAttribute('data-outline',outline)
  hero.toggleAttribute('data-zooming',mobile&&!disabled&&zoom>.022)
  // Keep the full title at a fixed SVG viewport during the first part of the
  // mobile zoom. Once only the A is visible, draw its outline at full resolution.
  if(mobile&&!outline){
    const viewBox=`0 0 ${viewportWidth} ${viewportHeight}`
    if(vector.getAttribute('viewBox')!==viewBox)vector.setAttribute('viewBox',viewBox)
    vector.style.transform=scale===1&&center===0?'':
      `translate3d(${cx-focus.x*scale}px,${cy-focus.y*scale}px,0) scale(${scale})`
  }else{
    vector.style.transform=''
    const viewBox=[focus.x-cx/scale,focus.y-cy/scale,viewportWidth/scale,viewportHeight/scale].join(' ')
    if(vector.getAttribute('viewBox')!==viewBox)vector.setAttribute('viewBox',viewBox)
  }
  const top=cy-unit*.35
  const base=cy+unit*.16
  const half=unit*.145
  // Keep drawing the A until its measured opening covers the farthest corner.
  const through=focus.radius*scale>Math.hypot(
    Math.max(cx,viewportWidth-cx),Math.max(cy,viewportHeight-cy)
  )+2
  portal.style.clipPath=disabled||through?'none':
    `polygon(${cx}px ${top}px,${cx+half}px ${base}px,${cx-half}px ${base}px)`
  portal.style.visibility=disabled||zoom>.04?'visible':'hidden'
  word.style.visibility=through&&!disabled?'hidden':'visible'
  hero.toggleAttribute('data-through',through&&!disabled)
  setVar(portal,'--portal-cover',smooth((zoom-.04)/.06))
  setVar(portal,'--portal-in',smooth((zoom-.215)/.085))
  setVar(portal,'--details-in',smooth((zoom-.52)/.16))
  const portalSize=smooth((zoom-.21)/.46)
  setVar(portal,'--portal-size',portalSize)
  const lift=Math.min(mobile ? 52 : 88,viewportHeight*(mobile ? .06 : .08))
  setVar(portal,'--portal-lift',`${Math.round(lift*portalSize*10)/10}px`)
  setVar(portal,'--origin-x',`${Math.round((cx-viewportWidth/2)*10)/10}px`)
  setVar(portal,'--origin-y',`${Math.round((cy-viewportHeight/2)*10)/10}px`)
  hero.toggleAttribute('data-inside',zoom>.20)
  portal.toggleAttribute('data-ready',zoom>.69)
  if(!settled)scheduleZoom()
  else{
    settledTarget=target
    previousFrame=0
  }
}
function scheduleZoom(){
  if(!zoomFrame&&zoomTarget()!==settledTarget)zoomFrame=requestAnimationFrame(renderZoom)
}
function syncZoom(){
  scene.classList.toggle('force-motion',hero.dataset.motion==='on')
  scene.classList.toggle('pause-motion',hero.dataset.motion==='off')
  measureZoom()
}
window.addEventListener('scroll',scheduleZoom,{passive:true})
new ResizeObserver(measureZoom).observe(scene)
new MutationObserver(syncZoom).observe(hero,{attributes:true,attributeFilter:['data-motion']})
reduced.addEventListener('change',syncZoom)
measureZoom()
})();

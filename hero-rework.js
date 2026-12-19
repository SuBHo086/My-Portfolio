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
let tiles=[],w=0,h=0,dpr=1,raf=0,last=0,elapsed=0,visible=false
const active=new Set(),pointer={x:-2000,y:-2000}
const cell=3
let initials=[]
function paint(ms){
  raf=0
  if(!w||!h)return
  const running=visible&&(!reduced.matches||$('.hero').dataset.motion==='on')&&$('.hero').dataset.motion!=='off'&&!document.hidden
  const dt=last?Math.min(40,ms-last):16
  last=ms
  if(running)elapsed+=dt
  lc.clearRect(0,0,w,h)
  lc.drawImage(mask,0,0,w,h)
  lc.globalCompositeOperation='source-in'
  lc.fillStyle='#ffffff'
  lc.fillRect(0,0,w,h)
  lc.globalCompositeOperation='source-atop'
  lc.fillStyle='#ff682f'
  for(const [left,width] of initials)lc.fillRect(left,0,width,h)
  lc.globalCompositeOperation='destination-out'
  const radius=Math.min(125,w*.23)
  if(!reduced.matches||$('.hero').dataset.motion==='on'){
    for(const p of tiles){
      const dx=p.x-pointer.x,dy=p.y-pointer.y
      if(Math.abs(dx)>radius||Math.abs(dy)>radius)continue
      const edge=1-Math.hypot(dx,dy)/(radius*(.75+.25*p.seed))
      if(edge>0){p.target=Math.min(1,edge*2.8);active.add(p)}
    }
  }
  for(const p of active){
    p.a+=(p.target-p.a)*(1-Math.exp(-dt/(p.target>p.a?45:240)))
    p.target=0
    if(p.a<.009){active.delete(p);continue}
    lc.globalAlpha=p.a
    lc.fillRect(p.x,p.y,cell,cell)
  }
  lc.globalAlpha=1
  lc.globalCompositeOperation='source-over'
  ctx.clearRect(0,0,w,h)
  const aperture=counter.radius
  ctx.fillStyle='#110f0e'
  ctx.beginPath()
  ctx.moveTo(counter.x,counter.y-aperture*2.5)
  ctx.lineTo(counter.x+aperture*2.25,counter.y+aperture*1.85)
  ctx.lineTo(counter.x-aperture*2.25,counter.y+aperture*1.85)
  ctx.closePath();ctx.fill()
  ctx.drawImage(layer,0,0,w,h)
  ctx.fillStyle='#ffffff'
  for(const p of active){
    const distance=p.a*(14+55*p.seed)
    ctx.fillStyle=p.accent?'#ff682f':'#ffffff'
    ctx.globalAlpha=Math.min(1,p.a*1.45)*(.4+p.seed*.6)
    ctx.fillRect(p.x+p.dx*distance,p.y+p.dy*distance-12*p.a,1+p.seed*1.2,1+p.seed)
  }
  ctx.globalAlpha=1
  if(active.size||(running&&pointer.x>-1000))raf=requestAnimationFrame(paint)
}
function wake(){if(!raf){last=0;raf=requestAnimationFrame(paint)}}
function layout(){
  w=surface.clientWidth;h=surface.clientHeight
  if(!w||!h)return
  dpr=Math.min(devicePixelRatio,2)
  surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr)
  layer.width=surface.width;layer.height=surface.height
  ctx.setTransform(dpr,0,0,dpr,0,0);lc.setTransform(dpr,0,0,dpr,0,0)
  mask.width=layer.width;mask.height=layer.height
  mc.setTransform(dpr,0,0,dpr,0,0)
  mc.font='900 100px Inter, Arial'
  const size=Math.min(h*.72,w*.92/mc.measureText('SAYAN DHAR').width*100)
  mc.font='900 '+size+'px Inter, Arial';mc.textAlign='center';mc.fillStyle='white'
  const y=h*.61+size*.35+43
  mc.fillText('SAYAN DHAR',w/2,y)
  const left=(w-mc.measureText('SAYAN DHAR').width)/2
  initials=[[left-size*.1,mc.measureText('S').width+size*.1],[left+mc.measureText('SAYAN ').width,mc.measureText('D').width]]
  const data=mc.getImageData(0,0,mask.width,mask.height).data
  counter=readCounter(data,left,size,y)
  setZoomLettering(size,y)
  measureZoom()
  tiles=[];active.clear()
  for(let j=Math.max(0,Math.floor(y-size));j<Math.min(h,y+3);j+=cell){
    for(let i=0;i<w;i+=cell){
      if(data[(Math.floor((j+1)*dpr)*mask.width+Math.floor((i+1)*dpr))*4+3]<100)continue
      const seed=Math.random(),angle=seed*63
      tiles.push({x:i,y:j,a:0,target:0,seed,accent:initials.some(([start,width])=>i>=start&&i<start+width),dx:Math.cos(angle),dy:Math.sin(angle)*.76})
    }
  }
  wake()
}
function point(e){
  const rect=surface.getBoundingClientRect()
  pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top
  wake()
}
function leave(){pointer.x=pointer.y=-2000;wake()}
surface.onpointermove=surface.onpointerdown=point
surface.onpointerleave=surface.onpointercancel=leave
surface.onpointerup=e=>{if(e.pointerType!=='mouse')leave()}
new ResizeObserver(layout).observe(surface)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)leave();wake()}).observe(surface)
new MutationObserver(wake).observe($('.hero'),{attributes:true,attributeFilter:['data-motion']})
document.addEventListener('visibilitychange',wake)
reduced.addEventListener('change',wake)
document.fonts.ready.then(layout)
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
  const useStaticHero=()=>{
    entranceVideo.pause()
    hero.setAttribute('data-video-fallback','')
    hero.setAttribute('data-entrance-complete','')
  }
  const syncEntranceVideo=()=>{
    // Let the orange intro finish before starting the hero's entrance clip.
    if(root.classList.contains('opening')){
      entranceVideo.pause()
      return
    }
    const reduceMotion=entranceReduced.matches&&hero.dataset.motion!=='on'
    if(reduceMotion){useStaticHero();return}
    if(entranceVideo.error){useStaticHero();return}
    if(hero.hasAttribute('data-video-fallback')){
      hero.removeAttribute('data-video-fallback')
      if(hero.hasAttribute('data-entrance-complete')){
        hero.removeAttribute('data-entrance-complete')
        try{entranceVideo.currentTime=0}catch{}
      }
    }
    if(document.hidden||hero.dataset.motion==='off'||hero.hasAttribute('data-entrance-complete')){
      entranceVideo.pause();return
    }
    const attempt=entranceVideo.play()
    if(attempt&&typeof attempt.catch==='function')attempt.catch(useStaticHero)
  }
  entranceVideo.addEventListener('ended',()=>hero.setAttribute('data-entrance-complete',''))
  entranceVideo.addEventListener('error',useStaticHero)
  entranceVideo.addEventListener('playing',()=>hero.removeAttribute('data-video-fallback'))
  entranceReduced.addEventListener('change',syncEntranceVideo)
  document.addEventListener('visibilitychange',syncEntranceVideo)
  motion.addEventListener('click',syncEntranceVideo)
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
function moveReveal(event){
  if(event.pointerType==='touch'&&event.buttons===0)return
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
let focus={x:0,y:0,radius:8},viewportWidth=1,viewportHeight=1,maxScale=1
let counter={x:0,y:0,radius:8}
const vector=$('.hero-vector'),vectorName=$('.hero-vector-name'),inkGradient=$('#hero-word-ink')
function setZoomLettering(size,baseline){
  const top=surface.offsetTop,left=surface.offsetLeft
  const x=left+counter.x,y=top+counter.y,r=counter.radius
  const width=hero.clientWidth
  vectorName.setAttribute('x',left+w/2)
  vectorName.setAttribute('y',top+baseline)
  vectorName.setAttribute('font-size',size)
  inkGradient.setAttribute('x1','0')
  inkGradient.setAttribute('x2',width)
  const [s,d]=initials
  const stops=[[0,'#ff682f'],[s[0]+s[1],'#ff682f'],[s[0]+s[1],'#fff'],[d[0],'#fff'],[d[0],'#ff682f'],[d[0]+d[1],'#ff682f'],[d[0]+d[1],'#fff'],[width,'#fff']]
  inkGradient.replaceChildren(...stops.map(([position,color])=>{
    const stop=document.createElementNS('http://www.w3.org/2000/svg','stop')
    stop.setAttribute('offset',clamp01(position/width))
    stop.setAttribute('stop-color',color)
    return stop
  }))
  $('.hero-aperture').setAttribute('d','M '+x+' '+(y-r*2.5)+' L '+(x+r*2.25)+' '+(y+r*1.85)+' H '+(x-r*2.25)+' Z')
}
function readCounter(data,left,size,baseline){
  const start=left+mc.measureText('SAY').width
  const end=left+mc.measureText('SAYA').width
  const center=(start+end)/2
  const gaps=[]
  for(let y=Math.floor(baseline-size*.60);y<baseline-size*.22;y++){
    if(y<0||y>=h)continue
    const solid=x=>data[(Math.floor(y*dpr)*mask.width+Math.floor(x*dpr))*4+3]>160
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
  scheduleZoom()
}
function renderZoom(now){
  zoomFrame=0
  const disabled=(reduced.matches&&hero.dataset.motion!=='on')||hero.dataset.motion==='off'
  const target=disabled?0:clamp01((scrollY-sceneStart)/scrollLength)
  const delta=target-zoom
  const dt=previousFrame?Math.min(42,now-previousFrame):16.7
  previousFrame=now
  zoom=disabled||Math.abs(delta)<.0004?target:zoom+delta*(1-Math.exp(-dt/115))
  const smooth=t=>{t=clamp01(t);return t*t*(3-2*t)}
  // Complete the letter dive sooner; the clock then has a clear, settled hold
  // while the remaining scroll continues through the transition runway.
  const dive=smooth((zoom-.025)/.42)
  const scale=Math.pow(maxScale,dive)
  // Project the counter back onto its original screen coordinates at every scale.
  const x=focus.x-focus.x/scale
  const y=focus.y-focus.y/scale
  vector.setAttribute('viewBox',[x,y,viewportWidth/scale,viewportHeight/scale].join(' '))
  word.style.setProperty('--vector-in',smooth(zoom/.05))
  visual.style.setProperty('--dive',smooth((zoom-.11)/.27))
  visual.style.setProperty('--exit-ink',smooth((zoom-.22)/.28))
  visual.style.setProperty('--header-out',smooth((zoom-.025)/.19))
  portal.style.setProperty('--portal-in',smooth((zoom-.17)/.16))
  portal.style.setProperty('--portal-cover',smooth((zoom-.15)/.22))
  const portalSize=smooth((zoom-.18)/.48)
  portal.style.setProperty('--portal-size',portalSize)
  const smallScreen=matchMedia('(max-width:700px)').matches
  const lift=Math.min(smallScreen?52:88,Math.max(smallScreen?28:42,viewportHeight*(smallScreen?.06:.08)))*portalSize
  portal.style.setProperty('--portal-lift',`${lift}px`)
  hero.toggleAttribute('data-inside',zoom>.13)
  portal.toggleAttribute('data-ready',zoom>.86)
  if(Math.abs(target-zoom)>.0004&&!disabled)scheduleZoom()
  else previousFrame=0
}
function scheduleZoom(){if(!zoomFrame)zoomFrame=requestAnimationFrame(renderZoom)}
function syncZoom(){
  scene.classList.toggle('force-motion',hero.dataset.motion==='on')
  scene.classList.toggle('pause-motion',hero.dataset.motion==='off')
  measureZoom()
}
window.addEventListener('scroll',scheduleZoom,{passive:true})
window.addEventListener('resize',measureZoom,{passive:true})
new ResizeObserver(measureZoom).observe(scene)
new MutationObserver(syncZoom).observe(hero,{attributes:true,attributeFilter:['data-motion']})
reduced.addEventListener('change',syncZoom)
measureZoom()
})();

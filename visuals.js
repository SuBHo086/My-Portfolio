// Pause the clock canvas offscreen and redraw on resize, theme or motion changes.
const phone=matchMedia('(max-width:700px)')
let lastScroll=-1e3
addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true})
function animatePanel(canvas,paint,gl){
  const ctx=gl ? null : canvas.getContext('2d')
  const cursor={x:0,y:0}
  let width,height,visible=false,frame,tx=0,ty=0,previous=0
  const panel=canvas.parentNode
  const hero=panel.closest('.hero')
  function track(event){
    const box=canvas.getBoundingClientRect()
    tx=2*(event.clientX-box.left)/box.width-1
    ty=2*(event.clientY-box.top)/box.height-1
    cursor.active=true
    cursor.px=event.clientX-box.left-box.width/2
    cursor.py=event.clientY-box.top-box.height/2
  }
  function release(){cursor.active=false;tx=ty=0}
  panel.addEventListener('pointermove',track)
  panel.addEventListener('pointerdown',track)
  panel.addEventListener('pointerleave',release)
  panel.addEventListener('pointercancel',release)
  panel.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()})
  window.addEventListener('blur',release)
  function draw(ms){
    // Phones: the dial paints 60 curves and 60 labels, which competes with the scroll zoom.
    // Redraw at ~30fps, ~15fps while scrolling; the slow drift is not noticeable.
    const gap=!phone.matches||reduced.matches?0:ms-lastScroll<200?66:33
    if(previous&&ms-previous<gap-4){if(visible&&!reduced.matches)frame=requestAnimationFrame(draw);return}
    const ease=1-Math.exp(-Math.min(80,ms-previous)/180)
    cursor.dt=Math.min(.035,(ms-previous)/1000)
    previous=ms
    cursor.x=reduced.matches?0:cursor.x+(tx-cursor.x)*ease
    cursor.y=reduced.matches?0:cursor.y+(ty-cursor.y)*ease
    ctx?.clearRect(0,0,width,height)
    ctx?.save()
    ctx?.translate(width/2,height/2)
    paint(ctx,width,height,reduced.matches?0:ms/1000,cursor)
    ctx?.restore()
    if(visible&&!reduced.matches)frame=requestAnimationFrame(draw)
  }
  function refresh(){
    cancelAnimationFrame(frame)
    // The sticky clock intersects the viewport even behind the intro and video.
    const staticLayout=hero?.dataset.motion==='off'||(reduced.matches&&hero?.dataset.motion!=='on')
    if(hero&&!staticLayout&&!hero.hasAttribute('data-inside'))return
    if(visible&&width)draw(performance.now())
  }
  if(hero)new MutationObserver(refresh).observe(hero,{attributes:true,attributeFilter:['data-inside','data-motion']})
  new ResizeObserver(()=>{
    width=canvas.clientWidth
    height=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,gl||matchMedia('(max-width:700px)').matches ? 1.5 : 2.5,3600/width)
    canvas.width=Math.round(width*ratio)
    canvas.height=Math.round(height*ratio)
    ctx?.setTransform(ratio,0,0,ratio,0,0)
    refresh()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
  if(gl)canvas.addEventListener('webglcontextrestored',refresh)
  reduced.addEventListener('change',refresh)
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-theme']})
  document.fonts.ready.then(refresh)
}

const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function showTime(){
  const now=new Date()
  $('time').textContent=localTime.format(now)
  setTimeout(showTime,60005-now.getSeconds()*1000-now.getMilliseconds())
}
showTime()
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)$('time').textContent=localTime.format(new Date())
})

animatePanel($('.dial'),(ctx,w,h,t,pointer)=>{
  const seconds=reduced.matches?59.99:(Date.now()%60000)/1000
  const ink=root.dataset.theme==='dark'?'#f7f5ef':'#181816'
  ctx.scale(w/500,h/500)
  ctx.font=(w<420?'12':'10.5')+'px Geist, monospace'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=ctx.strokeStyle=ink
  ctx.lineWidth=.64
  // The arc grows clockwise from nine o’clock. Fade the previous minute's fan away.
  for(let n=0;n<60;n++){
    const age=seconds-n
    const previous=age<0
    const opacity=previous?Math.max(0,1-seconds/1.25):Math.min(1,age*3)
    if(!opacity)continue
    const angle=Math.PI+(previous?60+age:age)*Math.PI/30
    const x=Math.cos(angle),y=Math.sin(angle)
    const phase=t*1.22-n*.48
    const bend=22*Math.sin(phase)+17*Math.sin(n*1.76-t*.78)
    const sway=28*Math.cos(t*.92+n*.53)
    const pull=45*(pointer.y*x-pointer.x*y)
    const r=211+3*Math.sin(t*.9+n*.5)
    ctx.globalAlpha=opacity*.39
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.bezierCurveTo(65*x-y*(bend+pull),65*y+x*(bend+pull),
      138*x-y*(sway+pull),138*y+x*(sway+pull),x*r,y*r)
    ctx.stroke()
    ctx.globalAlpha=opacity*.83
    ctx.fillText(pad(n),x*228,y*228)
  }
})

// Keep particle offsets relative to their moving orbit, so the knot can
// continue drifting while individual points scatter and spring home.
// Submit the entire particle field as a single batch, retaining the CPU
// spring simulation so the Canvas fallback behaves the same on hover.

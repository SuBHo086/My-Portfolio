// Both canvases pause offscreen and redraw on resize, theme or motion changes.
function animatePanel(canvas,paint){
  const ctx=canvas.getContext('2d')
  const cursor={x:0,y:0}
  let width,height,visible=false,frame,tx=0,ty=0,previous=0
  const panel=canvas.parentNode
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
    const ease=1-Math.exp(-Math.min(80,ms-previous)/180)
    cursor.dt=Math.min(.035,(ms-previous)/1000)
    previous=ms
    cursor.x=reduced.matches?0:cursor.x+(tx-cursor.x)*ease
    cursor.y=reduced.matches?0:cursor.y+(ty-cursor.y)*ease
    ctx.clearRect(0,0,width,height)
    ctx.save()
    ctx.translate(width/2,height/2)
    paint(ctx,width,height,reduced.matches?0:ms/1000,cursor)
    ctx.restore()
    if(visible&&!reduced.matches)frame=requestAnimationFrame(draw)
  }
  function refresh(){
    cancelAnimationFrame(frame)
    if(visible&&width)draw(performance.now())
  }
  new ResizeObserver(()=>{
    width=canvas.clientWidth
    height=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,2.5,3600/width)
    canvas.width=Math.round(width*ratio)
    canvas.height=Math.round(height*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    refresh()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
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

// Keep particle offsets relative to their moving orbit, so the ribbon can
// continue drifting while individual points scatter and spring home.
let particles, columns=0
const rows=76
function seedRibbon(n){
  columns=n
  particles=new Float32Array(rows*n*7)
  for(let i=0;i<rows*n;i++){
    const angle=2*Math.PI*(i%columns+Math.random()*.55)/columns
    particles[i*7]=Math.cos(angle)
    particles[i*7+1]=Math.sin(angle)
    particles[i*7+2]=Math.random()-.5
  }
}
animatePanel($('.waves'),(ctx,w,h,t,pointer)=>{
  const dark=root.dataset.theme==='dark'
  const size=Math.min(w,h*2.1)
  const samples=Math.round(Math.min(540,Math.max(170,size*.32)))
  if(columns!==samples)seedRibbon(samples)
  const twist=Math.sin(t*.45)*.17+pointer.x*.13
  const radius=Math.max(66,Math.min(165,w*.125))
  const dot=Math.min(2.5,Math.max(1.15,w/830))
  const dt=pointer.dt
  const damping=Math.exp(-9*dt)
  const hover=pointer.active&&!reduced.matches
  const a=particles
  ctx.fillStyle=dark?'#d73e0d':'#ff6829'
  for(let i=0;i<rows;i++){
    const u=i/(rows-1)
    const phase=u*Math.PI*2+t*.32
    const x=size*(.065*Math.sin(phase)+pointer.x*.025)
    const y=h*(.085*Math.cos(phase)+pointer.y*.04)
    const tilt=twist+.44*Math.sin(phase)
    const cos=Math.cos(tilt),sin=Math.sin(tilt)
    const rx=size*(.37+.23*u),ry=h*(.26+.18*u)
    ctx.globalAlpha=(dark ? .62 : .92)*Math.pow(Math.sin(Math.PI*u),.55)
    for(let j=0;j<columns;j++){
      const k=(i*columns+j)*7
      const xx=rx*a[k],yy=ry*a[k+1],noise=a[k+2]
      const bx=x+xx*cos-yy*sin,by=y+xx*sin+yy*cos
      let dx=a[k+3],dy=a[k+4],vx=a[k+5],vy=a[k+6]
      if(reduced.matches){dx=dy=vx=vy=0}
      if(hover){
        const px=bx+dx-pointer.px,py=by+dy-pointer.py
        const d2=px*px+py*py
        if(d2<radius*radius){
          const d=Math.sqrt(d2)+.001
          const impulse=(1-d/radius)**2*radius*(290+noise*350)*dt/d
          vx+=(px-py*noise*1.7)*impulse
          vy+=(py+px*noise*1.7)*impulse
        }
      }
      if(dx||dy||vx||vy){
        vx=(vx-dx*64*dt)*damping
        vy=(vy-dy*64*dt)*damping
        dx+=vx*dt
        dy+=vy*dt
        if(Math.abs(dx)+Math.abs(dy)+Math.abs(vx)+Math.abs(vy)<.05)dx=dy=vx=vy=0
        a[k+3]=dx;a[k+4]=dy;a[k+5]=vx;a[k+6]=vy
      }
      const width=dot*(1+noise*.65+Math.min(.9,(Math.abs(dx)+Math.abs(dy))/radius))
      ctx.fillRect(bx+dx,by+dy,width,width)
    }
  }
})

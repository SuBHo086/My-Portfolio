// Both canvases pause offscreen and redraw on resize, theme or motion changes.
function animatePanel(canvas,paint,gl){
  const ctx=gl ? null : canvas.getContext('2d')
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
    ctx?.clearRect(0,0,width,height)
    ctx?.save()
    ctx?.translate(width/2,height/2)
    paint(ctx,width,height,reduced.matches?0:ms/1000,cursor)
    ctx?.restore()
    if(visible&&!reduced.matches){
      if(root.classList.contains('opening')&&ms<1230){
        frame=requestAnimationFrame(function wait(t){frame=requestAnimationFrame(t<1230&&root.classList.contains('opening')?wait:draw)})
      }else frame=requestAnimationFrame(draw)
    }
  }
  function refresh(){
    cancelAnimationFrame(frame)
    if(visible&&width)draw(performance.now())
  }
  new ResizeObserver(()=>{
    width=canvas.clientWidth
    height=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,gl ? 1.5 : 2.5,3600/width)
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
function pointRenderer(gl){
  const program=gl.createProgram()
  function attach(type,source){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec4 dotData;
    uniform vec3 scale;
    out float alpha;
    void main(){
      gl_Position=vec4(dotData.xy*scale.xy,0.,1.);
      float size=dotData.z*scale.z;
      gl_PointSize=max(1.,size);
      alpha=dotData.w*min(1.,size*size);
    }`)
  attach(gl.FRAGMENT_SHADER,`#version 300 es
    precision mediump float;
    uniform vec3 tint;
    in float alpha;
    out vec4 color;
    void main(){color=vec4(mix(tint,vec3(1.,.84,.54),smoothstep(.54,.91,alpha)),alpha);}`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const scale=gl.getUniformLocation(program,'scale')
  const tint=gl.getUniformLocation(program,'tint')
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
  return (data,count,w,h,dark)=>{
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform3f(scale,2/w,-2/h,gl.canvas.width/w)
    if(dark)gl.uniform3f(tint,215/255,62/255,13/255)
    else gl.uniform3f(tint,1,104/255,41/255)
    if(!count)return
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,0,count)
    gl.drawArrays(gl.POINTS,0,count/4)
  }
}

near($('.waves'),450).then(()=>{
const waves=$('.waves')
const waveGL=waves.getContext('webgl2',{antialias:false})
let drawPoints=waveGL && pointRenderer(waveGL)
waves.addEventListener('webglcontextlost',event=>event.preventDefault())
waves.addEventListener('webglcontextrestored',()=>{drawPoints=pointRenderer(waveGL)})
let points
let particles, columns=0
const rows=76
function seedKnot(n){
  columns=n
  if(drawPoints)points=new Float32Array(rows*n*4)
  particles=new Float32Array(rows*n*7)
  for(let i=0;i<rows*n;i++){
    const angle=2*Math.PI*(i%rows+Math.random()*.24)/rows
    particles[i*7]=Math.cos(angle)
    particles[i*7+1]=Math.sin(angle)
    particles[i*7+2]=Math.random()-.5
  }
}
animatePanel(waves,(ctx,w,h,t,pointer)=>{
  const dark=root.dataset.theme==='dark'
  const size=Math.min(w,h*2.1)
  const density=Math.round(Math.min(540,Math.max(165,size*.36)))
  const samples=drawPoints ? density : Math.min(220,density)
  if(columns!==samples)seedKnot(samples)
  const radius=Math.max(66,Math.min(165,w*.125))
  const dot=Math.min(2.5,Math.max(1.15,w/830))*Math.sqrt(density/samples)
  const dt=pointer.dt
  const damping=Math.exp(-9*dt)
  const hover=pointer.active&&!reduced.matches
  const a=particles
  let count=0
  const still=reduced.matches
  if(ctx)ctx.fillStyle=dark?'#d73e0d':'#ff6829'
  // Project a figure eight with a twisting elliptical cross-section.
  // Compute the spine and its local frame once per slice, not per particle.
  const vertical=w<h*.95
  const long=vertical?h:w,short=vertical?w:h
  const sweep=t*.48
  const bank=.18*Math.sin(sweep)+.28*pointer.y
  const yaw=.16*Math.cos(sweep*.77)+.24*pointer.x
  const scale=Math.min(long*.092,short*.207)
  for(let j=0;j<columns;j++){
    const angle=(j/columns)*Math.PI*2+t*.105
    const s=Math.sin(angle),c=Math.cos(angle)
    const cross=2*s*c,derivative=c*c-s*s
    const wave=3*angle-sweep
    const depth=c*.78+.22*Math.sin(wave)
    const perspective=1+.077*depth
    const centerX=long*(.378*s+.069*depth*yaw)
    const centerY=short*(.249*cross+.18*depth*bank+.031*Math.sin(wave))
    const tx=.378*long*c,ty=.498*short*derivative
    const norm=1/Math.sqrt(tx*tx+ty*ty)
    const nx=-ty*norm,ny=tx*norm
    const roll=2*angle+sweep+.52*Math.sin(wave)+pointer.x*.38
    const cr=Math.cos(roll),sr=Math.sin(roll)
    const thickness=scale*(.88+.18*Math.sin(4*angle+sweep))
    const base=(dark ? .65 : .84)*(.77+.23*depth)
    if(ctx)ctx.globalAlpha=base
    for(let i=0;i<rows;i++){
      const k=(j*rows+i)*7
      const noise=a[k+2]
      const u=a[k],v=a[k+1]
      const offset=thickness*(u*cr-.48*v*sr)
      const z=u*sr+.48*v*cr
      const along=thickness*(.38*z+.08*noise)
      const proj=perspective+.045*z
      const ax=(centerX+nx*offset+ny*along)*proj
      const ay=(centerY+ny*offset-nx*along)*proj
      const bx=vertical?-ay:ax,by=vertical?ax:ay
      const alpha=base*(.79+.21*z)
      let dx=a[k+3],dy=a[k+4],vx=a[k+5],vy=a[k+6]
      if(still){dx=dy=vx=vy=0}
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
      const width=dot*proj*(.9+.13*z+noise*.55+Math.min(.9,(Math.abs(dx)+Math.abs(dy))/radius))
      const px=bx+dx,py=by+dy
      if(Math.abs(px)>w/2+width || Math.abs(py)>h/2+width)continue
      if(drawPoints){
        points[count++]=px+width/2
        points[count++]=py+width/2
        points[count++]=width
        points[count++]=alpha
      }else ctx.fillRect(px,py,width,width)
    }
  }
  if(drawPoints)drawPoints(points,count,w,h,dark)
},waveGL)
})

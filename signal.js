// All movement stays inside the mockup. The form owns its two independent drafts.
;(()=>{
  const panel=$('#message'), canvas=$('.pulse'), plane=$('.plane')
  const ctx=canvas.getContext('2d'), tau=Math.PI*2
  let w,h,r,glow,visible=false,frame=0,previous=0,elapsed=0
  let x=0,y=0,tx=0,ty=0,energy=0,boost=0,hover=0,typingTimer
  const turns=Array.from({length:137},(_,i)=>{
    const a=tau*i/136
    return [Math.cos(a),Math.sin(a),Math.cos(a*3),Math.sin(a*3),Math.cos(a*2),Math.sin(a*2)]
  })
  const palette=['#ff6121','#ff5419','#ff7233','#ff9762','#ff5624']
  function render(ms){
    frame=0
    if(!visible || !w || document.hidden)return
    const still=reduced.matches
    const dt=Math.min(.045,Math.max(0,(ms-previous)/1000))
    previous=ms
    if(!still)elapsed+=dt
    const t=still?0:elapsed
    const blend=1-Math.exp(-dt*6)
    x=still?0:x+(tx-x)*blend
    y=still?0:y+(ty-y)*blend
    hover=still?0:hover+(boost-hover)*blend
    energy=still?0:energy*Math.exp(-dt*2.8)
    const pressure=energy*.14+hover*.105
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.translate(w*.5,h*.5)
    ctx.fillStyle=glow
    ctx.fillRect(-w/2,-h/2,w,h)
    ctx.rotate(-.52+.11*Math.sin(t*.48)+x*.22)
    ctx.globalCompositeOperation='lighter'
    const spin=t*.53
    const count=w>450?68:45
    // Draw a family of closed curves through the same moving radial field.
    for(let i=0;i<count;i++){
      const f=i/count, phi=tau*f
      const v=Math.cos(phi),z=Math.sin(phi)
      const depth=Math.sin(phi+spin)
      const p=spin+.76*v, q=t*.36+z
      const cp=Math.cos(p),sp=Math.sin(p),cq=Math.cos(q),sq=Math.sin(q)
      ctx.beginPath()
      for(let j=0;j<turns.length;j++){
        const [ca,sa,c3,s3,c2,s2]=turns[j]
        const ripple=(.113+pressure)*(s3*cp+c3*sp)+.17*(c2*sq+s2*cq)
        const radius=r*(.85+.22*v+.15*z*ca+ripple)
        const px=radius*ca+r*(.09*z+x*.1*sa)
        const py=radius*sa*(.79+.075*depth+.12*y)+r*(.17*z+.055*depth*ca)
        ctx.lineTo(px,py)
      }
      ctx.closePath()
      ctx.lineWidth=.65+r*.0016
      ctx.strokeStyle=palette[i%palette.length]
      ctx.globalAlpha=.21+.27*(.5+.5*depth)+.12*energy
      ctx.stroke()
    }
    ctx.globalAlpha=1
    // Tiny orbiting lights travel faster when the visitor types.
    for(let j=0;j<4;j++){
      const angle=t*(.36+j*.07)+j*1.86+pressure
      const radius=r*(1.33+.04*j)
      const x1=radius*Math.cos(angle),y1=radius*.79*Math.sin(angle)
      ctx.strokeStyle='#ff935b70';ctx.lineWidth=1
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*.79,0,angle-.48,angle);ctx.stroke()
      ctx.fillStyle=j%2?'#ff6428':'#ffceb1'
      ctx.beginPath();ctx.arc(x1,y1,Math.max(1.6,r*.019),0,tau);ctx.fill()
    }
    ctx.restore()
    const dx=r*(x*.16+.027*Math.sin(t*.9)+pressure*.86)
    const dy=r*(y*.13+.048*Math.sin(t*1.6)-pressure)
    plane.style.transform='translate3d('+dx+'px,calc(-50% + '+dy+'px),0) rotate('+(x*8+Math.sin(t*1.2)*3-hover*10)+'deg)'
    if(!still)queue()
  }
  function queue(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,1.65)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    r=Math.min(w*.29,h*.31)
    glow=ctx.createRadialGradient(0,0,0,0,0,r*1.65)
    glow.addColorStop(0,'#ff632918')
    glow.addColorStop(.54,'#ec370c29')
    glow.addColorStop(1,'#ff550000')
    queue()
  }).observe(canvas)
  let entered=false
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(!visible)return
    queue()
    if(!entered&&!reduced.matches){
      entered=true
      const ease='cubic-bezier(.18,.8,.21,1)'
      $('.plane svg').animate([{transform:'translate(-135%,80%) rotate(38deg)',opacity:0},{transform:'translate(8%,-6%) rotate(-5deg)',opacity:1,offset:.76},{transform:'none'}],{duration:1040,easing:ease})
      ;['.signal h3','.pulse','.fields','.mode-row','.bubble','#wa'].forEach((sel,i)=>{
        $(sel).animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:550,delay:50*i,fill:'backwards',easing:ease})
      })
    }
  },{rootMargin:'0px 0px -8% 0px'}).observe(panel)
  panel.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType==='touch')return
    const rect=panel.getBoundingClientRect()
    tx=2*(e.clientX-rect.left)/rect.width-1
    ty=2*(e.clientY-rect.top)/rect.height-1
  })
  panel.onpointerleave=()=>{tx=ty=0}
  $('#chat').addEventListener('input',()=>{
    if(reduced.matches)return
    energy=Math.min(1,energy+.36)
    panel.classList.add('is-typing')
    clearTimeout(typingTimer)
    typingTimer=setTimeout(()=>panel.classList.remove('is-typing'),950)
  })
  for(const btn of [$('#auto-mode'),$('#own-mode'),$('#use'),$('.direct')]){
    btn.addEventListener('click',()=>{
      if(reduced.matches)return
      energy=1
      $('.bubble').animate([{transform:'scale(.94) translateY(6px)'},{transform:'scale(1.012)'},{transform:'scale(1)'}],{duration:350,easing:'ease-out'})
    })
  }
  $('#wa').onpointerenter=()=>boost=1
  $('#wa').onpointerleave=()=>boost=0
  document.addEventListener('visibilitychange',queue)
  reduced.addEventListener('change',queue)
})()

if(location.hash==='#message'||location.hash==='#brief'){
  const target=document.querySelector(location.hash)
  const jump=()=>target.scrollIntoView({behavior:'instant',block:'start'})
  jump()
  window.addEventListener('load',()=>document.fonts.ready.then(jump),{once:true})
}

async function flyToWhatsApp(){
  const plane=$('.plane')
  const box=plane.getBoundingClientRect()
  const button=$('#wa').getBoundingClientRect()
  const w=innerWidth,h=innerHeight
  const visible=box.top>=0 && box.bottom<=h
  const x=visible ? box.left+box.width/2 : button.right-30
  const y=visible ? box.top+box.height/2 : button.top+button.height/2
  const size=visible ? plane.offsetWidth : 44
  const start=new DOMMatrix(getComputedStyle(plane).transform)
  const angle=visible ? Math.atan2(start.b,start.a) : 0
  const layer=document.createElement('div')
  layer.className='flight-lights'
  layer.setAttribute('aria-hidden','true')
  const trail=document.createElement('div')
  trail.className='flight-trail'
  const craft=plane.querySelector('svg').cloneNode(true)
  const peak=Math.max(size,Math.min(w,h)*.24)
  craft.style.width=peak+'px'
  layer.append(trail,craft)
  document.body.append(layer)
  plane.style.visibility='hidden'

  const theta=w>h?-.59:-.86
  const cos=Math.cos(theta),sin=Math.sin(theta)
  const ox=Math.min(w*.34,Math.max(.12*w,x-size*.54))
  const oy=Math.min(h*.87,Math.max(h*.59,y+size*.55))
  const after=(w-ox)*cos-oy*sin
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
  function paint(t){
    const windup=smooth(t/.215)
    const launch=Math.max(0,(t-.215)/.54)
    const distance=(after+peak)*(.28*launch+.72*launch*launch)
    const px=x+(ox-x)*windup+cos*distance
    const py=y+(oy-y)*windup+sin*distance
    const turn=angle+(theta+.66-angle)*windup+.31*Math.sin(windup*Math.PI)
    const zoom=size/peak*(1-.13*windup)+.56*smooth((t-.2)/.29)-.49*smooth((t-.49)/.29)
    craft.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) rotate('+turn+'rad) scale('+zoom+')'
    const trailLength=Math.min(distance,Math.min(w,h)*.28,144)
    const tailOffset=peak*zoom*.18
    const tailX=px-cos*tailOffset
    const tailY=py-sin*tailOffset
    trail.style.opacity=smooth(launch*6)
    trail.style.transform='translate3d('+tailX+'px,'+tailY+'px,0) rotate('+theta+'rad) scaleX('+trailLength/144+')'
  }
  try{
    await new Promise(resolve=>{
      const start=performance.now()
      function frame(now){
        const t=Math.min(1,(now-start)/1050)
        paint(t)
        if(t<1&&!reduced.matches)requestAnimationFrame(frame)
        else resolve()
      }
      frame(start)
    })
  }finally{
    const remove=()=>{
      layer.remove()
      plane.style.visibility=''
      window.removeEventListener('pagehide',remove)
    }
    window.addEventListener('pagehide',remove,{once:true})
    layer.animate([{opacity:1},{opacity:0}],{delay:100,duration:320,fill:'forwards'}).finished.then(remove,remove)
  }
}

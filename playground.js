// Each experiment draws only while visible, or in response to input when paused.
;(()=>{
  const canvas=$('.stage canvas'), ctx=canvas.getContext('2d',{alpha:false})
  const tabs=[...document.querySelectorAll('.modes button')]
  const slider=$('.lab-controls input'), pause=$('.pause')
  const experiments=[
    ['Terrain','Height','Move or swipe across the ridges to lift them.'],
    ['Echo','Mirrors','Draw on the canvas to build a mirrored pattern.'],
    ['Orbit','Loops','Move or tap to bend the orbit around a new centre.']
  ]
  const tau=Math.PI*2
  let w=0,h=0,mode=0,visible=false,frame=0,paused=reduced.matches,last=0,time=0
  let x=.5,y=.45,down=false,paths=[]
  function terrain(value){
    const scale=Math.min(w,h*1.75)
    ctx.lineWidth=1.25
    for(let i=0;i<62;i++){
      const u=i/61
      const base=h*(.47+.6*u)
      ctx.beginPath()
      for(let px=-4;px<=w+5;px+=4){
        const v=px/w
        const hill=Math.exp(-14*(v-.49-.19*Math.sin(4*u+time*.42))**2)
        const lift=Math.exp(-35*(v-x)**2)*(.88-y)
        const wave=Math.sin(v*11+u*5+time)*.23+Math.sin(21*v-6*u-time*.6)*.09
        const rise=(hill*.6+wave+lift*.75)*(.36+value*.09)*(1-.58*u)
        ctx.lineTo(px,base-rise*scale*.24)
      }
      ctx.strokeStyle=i%9===0?'#ffe1b9':'hsl('+(12+u*15)+' 100% '+(63-24*u)+'%)'
      ctx.stroke()
      ctx.lineTo(w+5,h*2);ctx.lineTo(-5,h*2);ctx.closePath()
      ctx.fillStyle='#121210';ctx.fill()
    }
  }
  function echo(value){
    const size=Math.min(w,h)
    ctx.save()
    ctx.translate(w/2,h/2)
    ctx.rotate(time*.09)
    ctx.lineWidth=Math.max(1.5,size*.004)
    ctx.lineCap='round';ctx.lineJoin='round'
    for(let i=0;i<value;i++){
      ctx.rotate(tau/value)
      for(let mirror=0;mirror<2;mirror++){
        ctx.scale(1,-1)
        paths.forEach((path,index)=>{
          ctx.strokeStyle=['#ff6026','#ffdfbd','#bfadff'][index%3]
          ctx.beginPath()
          for(const [px,py] of path)ctx.lineTo(px*size,py*size)
          ctx.stroke()
        })
      }
    }
    ctx.restore()
  }
  function orbit(value){
    const size=Math.min(w*.41,h*.39)
    ctx.save();ctx.translate(w/2,h/2)
    ctx.globalCompositeOperation='lighter'
    for(let j=0;j<52;j++){
      const p=j/52
      ctx.beginPath()
      for(let i=0;i<=500;i++){
        const a=i*tau/500,b=a*value+time*.52+p*2.2
        const r=size*(.64+.29*Math.sin(b)+.06*Math.sin(2*a+time))
        const phi=a+p*.3+time*.12
        ctx.lineTo(r*Math.cos(phi)+(x-.5)*size*.58*Math.cos(b+p),r*Math.sin(phi)+(y-.5)*size*.58*Math.sin(b-p))
      }
      ctx.strokeStyle=j%7?'rgba(255,73,17,.46)':'rgba(231,208,169,.73)'
      ctx.lineWidth=1.1
      ctx.stroke()
    }
    ctx.restore()
  }
  function paint(){
    if(!w||!h)return
    ctx.fillStyle='#121210'
    ctx.fillRect(0,0,w,h)
    ;[terrain,echo,orbit][mode](Number(slider.value))
  }
  function tick(ms){
    frame=0
    if(!visible||paused||document.hidden)return
    time+=Math.min(.045,(ms-last)/1000)
    last=ms
    paint()
    frame=requestAnimationFrame(tick)
  }
  function resume(){
    if(visible&&!paused&&!frame&&!document.hidden){
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }
    pause.textContent=paused?'Play':'Pause'
  }
  function choose(n){
    mode=n;x=.5;y=.45;time=0
    paths=[Array.from({length:120},(_,i)=>{
      const a=i/119*tau
      return [.24+.157*Math.cos(a),.075*Math.sin(a)*Math.cos(a*.5)]
    })]
    canvas.classList.toggle('drawing',n===1)
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
    $('.experiment').textContent='0'+(n+1)+' / '+experiments[n][0]
    $('.parameter').textContent=experiments[n][1]
    $('#hint').textContent=experiments[n][2]
    slider.value=[6,9,5][n]
    paint()
  }
  function point(e){
    const rect=canvas.getBoundingClientRect()
    x=(e.clientX-rect.left)/w;y=(e.clientY-rect.top)/h
    if(mode===1&&down){
      const a=-time*.09,dx=(x-.5)*w/Math.min(w,h),dy=(y-.5)*h/Math.min(w,h)
      const path=paths[paths.length-1]
      if(path.length<600)path.push([dx*Math.cos(a)-dy*Math.sin(a),dy*Math.cos(a)+dx*Math.sin(a)])
    }
    if(paused)paint()
  }
  canvas.onpointerdown=e=>{
    if(down||!e.isPrimary)return
    down=true
    canvas.setPointerCapture(e.pointerId)
    if(mode===1){
      if(paths.length>=14)paths.shift()
      paths.push([])
    }
    point(e)
  }
  canvas.onpointermove=e=>{if(e.isPrimary)point(e)}
  canvas.onlostpointercapture=()=>down=false
  tabs.forEach((tab,i)=>tab.onclick=()=>choose(i))
  $('.reset').onclick=()=>choose(mode)
  pause.onclick=()=>{paused=!paused;resume()}
  slider.oninput=paint
  $('.save').onclick=()=>{
    const a=document.createElement('a')
    a.download='Sayan-Dhar-'+experiments[mode][0]+'.png'
    a.href=canvas.toDataURL()
    a.click()
  }
  reduced.addEventListener('change',()=>{paused=reduced.matches;resume()})
  document.addEventListener('visibilitychange',resume)
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,1.6)
    w=canvas.clientWidth;h=canvas.clientHeight
    canvas.width=w*ratio;canvas.height=h*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
    paint()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(canvas)
  choose(0)
})()

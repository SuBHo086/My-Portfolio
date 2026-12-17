// Small pointer offsets keep the original hit targets within reach.
;(()=>{
  const fine=matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)')
  document.addEventListener('pointerover',event=>{
    const el=event.target.closest('.pill,.circle,.resume,.search,.save,.stack-tools button')
    if(!el || el.contains(event.relatedTarget) || !fine.matches || event.pointerType!=='mouse')return
    const box=el.getBoundingClientRect()
    function move(e){
      gsap.to(el,{x:(e.clientX-box.left-box.width/2)*.13,y:(e.clientY-box.top-box.height/2)*.22,duration:.23,overwrite:'auto'})
    }
    move(event)
    el.addEventListener('pointermove',move)
    el.addEventListener('pointerleave',()=>{
      el.removeEventListener('pointermove',move)
      gsap.to(el,{x:0,y:0,duration:.52,ease:'elastic.out(1,.55)',overwrite:true,clearProps:'transform'})
    },{once:true})
  })

  const dialog=$('#commands'), input=$('.finder input'), list=$('#results')
  const commands=[
    ...[['Home','top'],['Selected work','work'],['About me','about'],['Skills & tools','skills'],['Build a brief','brief'],['Contact','contact']].map(([name,id])=>
      [name,'Go to',()=>{
        const target=$('#'+id)
        if(lenis)lenis.scrollTo(target)
        else target.scrollIntoView()
        target.tabIndex=-1
        target.focus({preventScroll:true})
      }]),
    ['Download résumé (PDF)','Action',()=>$('.resume').click()],
    ['Switch light / dark mode','Action',()=>theme.click()],
    ['WhatsApp Sayan','Action',()=>$('.talk').click()],
    ...projects.map((p,i)=>[p.name,'Project',()=>{select(i);openProject()}])
  ]
  let matches=[],index=0
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  function highlight(n){
    index=(n+matches.length)%matches.length
    Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-selected',i===index))
    const item=list.children[index]
    input.setAttribute('aria-activedescendant',item.id)
    item.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  function choose(i){
    dialog.close()
    lenis?.start()
    matches[i][2]()
  }
  function filter(){
    const query=normalize(input.value.trim())
    matches=commands.filter(([name,type])=>normalize(name+' '+type).includes(query))
    list.replaceChildren(...matches.map(([name,type],i)=>{
      const row=document.createElement('div')
      row.id='option-'+i
      row.setAttribute('role','option')
      row.innerHTML=name+'<span class="mono">'+type+'</span>'
      row.onclick=()=>choose(i)
      return row
    }))
    if(matches.length)highlight(0)
    else{
      input.removeAttribute('aria-activedescendant')
      list.innerHTML='<p>No matching commands</p>'
    }
  }
  function show(){
    if(dialog.open){dialog.close();return}
    dialog.showModal()
    lenis?.stop()
    input.value=''
    input.focus()
    filter()
  }
  dialog.onclose=()=>{if(!modal.open)lenis?.start()}
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  $('.finder button').onclick=()=>dialog.close()
  $('.search').onclick=show
  if(/Mac|iPhone|iPad/.test(navigator.platform))$('.search kbd').textContent='⌘ K'
  input.oninput=filter
  input.onkeydown=e=>{
    if(!matches.length || e.isComposing)return
    if(e.key==='Enter'){e.preventDefault();choose(index)}
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault()
      highlight(index+(e.key==='ArrowDown'?1:-1))
    }
  }
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      if(e.repeat)return
      if(modal.open)modal.close()
      show()
    }
  })
})()

// Fixed-step circle simulation with impulse collisions and pointer throws.
;(()=>{
  const field=$('.tokens')
  const items=[
    ['JS','#ffdf49'],['TS','#2569bd','#fff'],['React','#112333','#60dfff'],
    ['CSS','#6639bc','#fff'],['HTML','#fa5428'],['Node','#b8e994'],
    ['GSAP','#b5ff45'],['Dart','#086bad','#fff'],['SQL','#ffc291'],['Three.js','#242421','#fff']
  ].map(([name,bg,fg])=>{
    const el=document.createElement('span')
    el.style.background=bg
    el.style.color=fg||'#151513'
    el.textContent=name
    if(name==='React')el.innerHTML='<svg viewBox="-27 -27 54 54" fill="none" stroke="currentColor" stroke-width="2">'+[0,60,120].map(angle=>'<ellipse rx="24" ry="9" transform="rotate('+angle+')"/>').join('')+'<circle r="3" fill="currentColor"/></svg>'
    if(name.length<=2)el.style.fontSize='1.8em'
    field.append(el)
    return {el}
  })
  let w,h,r,held,visible=false,frame=0,last=0,rest=0
  function paint(){
    for(const b of items)b.el.style.transform='translate3d('+(b.x-r)+'px,'+(b.y-r)+'px,0) rotate('+b.angle+'rad)'
  }
  function scatter(){
    w=field.clientWidth;h=field.clientHeight
    const cols=w<360?4:5
    r=Math.min(w/(cols*2.15),h/(Math.ceil(items.length/cols)*2.45),54)
    field.style.setProperty('--d',2*r+'px')
    items.forEach((b,i)=>{
      b.x=(i%cols+.5)*w/cols
      b.y=r+Math.floor(i/cols)*2.04*r+2
      b.vx=(Math.random()-.5)*400;b.vy=0;b.angle=(Math.random()-.5)*.55
    })
    paint();wake()
  }
  function solve(dt){
    for(const b of items){
      if(b===held)continue
      b.vy+=1340*dt
      b.x+=dt*b.vx;b.y+=dt*b.vy
      b.angle+=b.vx*dt*.006
      b.angle*=Math.exp(-dt*1.8)
    }
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<items.length;i++){
        const a=items[i]
        for(let j=i+1;j<items.length;j++){
          const b=items[j],dx=b.x-a.x,dy=b.y-a.y
          const d=Math.hypot(dx,dy)||.01
          if(d>=2*r)continue
          const nx=dx/d,ny=dy/d
          const share=(a===held||b===held)?1:.5
          const gap=(2*r-d)*share
          const impulse=Math.min(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny)*1.45*share
          if(a!==held){a.x-=gap*nx;a.y-=gap*ny;a.vx+=impulse*nx;a.vy+=impulse*ny}
          if(b!==held){b.x+=gap*nx;b.y+=gap*ny;b.vx-=impulse*nx;b.vy-=impulse*ny}
        }
      }
      for(const b of items){
        if(b===held)continue
        if(b.x<r||b.x>w-r){b.x=Math.min(w-r,Math.max(r,b.x));b.vx*=-.65}
        if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)*.5}
        if(b.y>=h-r){b.y=h-r;b.vy=Math.abs(b.vy)>45?-Math.abs(b.vy)*.63:0;b.vx*=.96}
      }
    }
  }
  function tick(now){
    frame=0
    if(!visible||reduced.matches)return
    const dt=Math.min(1/30,(now-last)/1000)
    last=now
    const steps=Math.max(1,Math.ceil(dt*120))
    for(let i=0;i<steps;i++)solve(dt/steps)
    paint()
    rest=held||items.some(b=>Math.abs(b.vx)+Math.abs(b.vy)>27)?0:rest+dt
    if(rest<.5)frame=requestAnimationFrame(tick)
  }
  function wake(){
    rest=0
    if(visible&&!frame&&!reduced.matches){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  let prev,ox,oy
  field.onpointerdown=e=>{
    if(held||e.button!==0)return
    held=items.find(b=>b.el.contains(e.target))
    if(!held)return
    const box=field.getBoundingClientRect()
    ox=e.clientX-box.left-held.x;oy=e.clientY-box.top-held.y
    prev=e.timeStamp
    held.vx=held.vy=0
    held.el.setPointerCapture(e.pointerId)
    held.el.classList.add('gripped')
    wake()
  }
  field.onpointermove=e=>{
    if(!held?.el.hasPointerCapture(e.pointerId))return
    const box=field.getBoundingClientRect()
    const dt=Math.max(.012,(e.timeStamp-prev)/1000)
    const x=Math.max(r,Math.min(w-r,e.clientX-box.left-ox))
    const y=Math.max(r,Math.min(h-r,e.clientY-box.top-oy))
    held.vx=Math.max(-920,Math.min(920,(x-held.x)/dt))
    held.vy=Math.max(-920,Math.min(920,(y-held.y)/dt))
    held.x=x;held.y=y;prev=e.timeStamp
    if(reduced.matches)paint()
  }
  field.onlostpointercapture=e=>{
    if(!held||e.target!==held.el)return
    if(e.timeStamp-prev>80)held.vx=held.vy=0
    held.el.classList.remove('gripped')
    held=null
    wake()
  }
  $('.stack-tools button').onclick=()=>{items.sort(()=>Math.random()-.5);scatter()}
  new ResizeObserver(scatter).observe(field)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(field)
  reduced.addEventListener('change',scatter)
})()

;(()=>{
  const halo = document.createElement('div')
  halo.className = 'halo'
  halo.setAttribute('aria-hidden','true')
  const rail = document.createElement('div')
  rail.className = 'rail'
  rail.setAttribute('aria-hidden','true')
  rail.innerHTML = '<div class="thumb"><svg><use href="#star"/></svg></div>'
  const thumb = rail.firstChild
  document.body.append(rail,halo)

  const desktop = matchMedia('(pointer:fine) and (hover:hover) and (forced-colors:none) and (prefers-reduced-motion:no-preference)')
  let x,y,frame,offset,travel,limit
  function position(){
    if(!desktop.matches)return
    const fraction = Math.max(0,Math.min(1,scrollY/limit))
    thumb.style.transform = 'translateY('+travel*fraction+'px)'
    thumb.firstChild.style.rotate = fraction*540+'deg'
    if(x!=null) hover(document.elementFromPoint(x,y))
  }
  function resize(){
    root.classList.toggle('custom',desktop.matches)
    if(!desktop.matches){hide();return}
    travel = rail.clientHeight-thumb.offsetHeight
    limit = Math.max(1,root.scrollHeight-innerHeight)
    position()
  }
  function seek(e){
    const ratio = (e.clientY-rail.getBoundingClientRect().top-offset)/travel
    const top = limit*Math.min(1,Math.max(0,ratio))
    if(lenis) lenis.scrollTo(top,{immediate:true})
    else window.scrollTo(0,top)
  }
  rail.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    rail.setPointerCapture(e.pointerId)
    offset = thumb.contains(e.target) ? e.clientY-thumb.getBoundingClientRect().top : thumb.offsetHeight/2
    rail.classList.add('held')
    seek(e)
  }
  rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))seek(e)}
  rail.onlostpointercapture=()=>rail.classList.remove('held')
  desktop.addEventListener('change',resize)
  new ResizeObserver(resize).observe(document.body)
  window.addEventListener('resize',resize)
  window.addEventListener('scroll',position,{passive:true})
  resize()

  function hover(el){
    if(!el || el.closest('dialog,.rail,.bio p,dd,dt,.particle-stage') || rail.classList.contains('held')){
      halo.removeAttribute('data-mode')
      return
    }
    const mode = el.closest('a,button')?'link':el.closest('.gallery')?'drag':'idle'
    if(halo.dataset.mode!==mode)halo.dataset.mode=mode
  }
  function hide(){
    x=null
    halo.removeAttribute('data-mode')
    halo.classList.remove('pressed')
  }
  window.addEventListener('pointermove',e=>{
    if(!desktop.matches || e.pointerType!=='mouse'){hide();return}
    x=e.clientX
    y=e.clientY
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0
      if(x==null)return
      halo.style.transform='translate3d('+x+'px,'+y+'px,0)'
      hover(document.elementFromPoint(x,y))
    })
  })
  window.addEventListener('pointerdown',()=>halo.classList.add('pressed'))
  window.addEventListener('pointerup',()=>halo.classList.remove('pressed'))
  document.documentElement.addEventListener('pointerleave',hide)
  window.addEventListener('blur',hide)
  window.addEventListener('keydown',hide)
})()

const $ = selector => document.querySelector(selector)
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pad = value => String(value).padStart(2,'0')
const theme = $('.theme')
function setTheme(dark){
  root.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-checked',dark)
}
setTheme(root.dataset.theme === 'dark')
theme.onclick = () => {
  setTheme(root.dataset.theme !== 'dark')
  try { localStorage.setItem('sayan-theme',root.dataset.theme) } catch {}
}
$('#year').textContent = new Date().getFullYear()

const projects = [
  {id:'neevora',name:'Neevora Homes',summary:'A real estate website for exploring homes and neighbourhoods in Kolkata.',story:'I planned the site architecture and designed a searchable catalogue with location filters, property pages and interactive maps. Static listings keep the image-heavy site lightweight, while a Cloudflare Worker handles enquiries.',stack:'HTML, CSS, JavaScript, Leaflet, OpenStreetMap, Cloudflare Workers',url:'https://neevorahomes.com/'},
  {id:'buzzy',name:'Buzzy Bizz',summary:'An interactive agency website with a publishing dashboard for the team.',story:'I designed the site and mapped the flow between the public pages and the editorial dashboard. The team can publish articles through a blog with two-factor authentication for administrators.',stack:'JavaScript, GSAP, Motion, Node.js, Express, MongoDB, Mongoose',url:'https://thebuzzybizz.com/'},
  {id:'showbo',name:'ShowBo',summary:'An open-source media player for Windows and Android that works offline.',story:'I designed and built a player for people who want to watch local videos without ads or uploads. The interface gives people control over the appearance, playback and keyboard shortcuts.',stack:'Flutter, Dart, media_kit, libmpv, JavaScript',url:'https://showbo.vercel.app/',repo:'showbo-video-player',app:'showbo-windows-appearance'},
  {id:'freeground',name:'Free Ground',summary:'A privacy-focused toolkit for working with PDFs and images on your own device.',story:'I designed the interface and file-processing workflow so people can compress images, merge PDFs, extract pages and remove metadata without uploading their documents.',stack:'React, TypeScript, Tauri, Rust, Capacitor, MuPDF, PDF.js',url:'https://free-ground.vercel.app/',repo:'Free-Ground',app:'freegroundUI-desktop'},
  {id:'matri',name:'Matri Jewellers',summary:'A jewellery storefront with live search and a catalogue managed by the shop.',story:'Shoppers can browse rings, necklaces, earrings and bangles by collection. A separate dashboard lets the store team change featured pieces and manage product images without editing the website code.',stack:'HTML, CSS, JavaScript, Node.js, Express, TypeScript, Prisma, MariaDB, Cloudinary'}
]
const covers = {
  neevora:['homes.svg','neevora-desktop.webp','#0b332f'],
  buzzy:['agency.svg','buzzy-desktop.webp','#ffce55'],
  showbo:['showbo-icon.webp','showbo-windows-appearance.webp','#211027'],
  freeground:['freeground-icon.png','freegroundUI-desktop.webp','#c4a7ee'],
  matri:['matri-icon.png','matri-desktop.webp','#481119']
}
function flatCover(p){
  const [icon,bg,tint]=covers[p.id]
  const card=document.createElement('div')
  card.className='flat '+p.id
  card.style.backgroundColor=tint
  card.innerHTML='<img draggable="false" src="assets/'+bg+'" alt=""><img draggable="false" src="assets/'+icon+'" alt="">'
  return card
}
const gallery = $('.gallery')
const strip = $('.strip')
const modal = $('#project')
const count = projects.length
const wrap = n => ((n % count)+count)%count
let active = 0, position = {value:0}, renderScene, lenis
const links = projects.map((project,i)=>{
  const button=document.createElement('button')
  button.textContent=pad(i+1)+'  /  '+project.name
  button.onclick=()=>select(i)
  $('.index').append(button)
  return button
})
function update(){
  const project=projects[active]
  links.forEach((link,i)=>link.setAttribute('aria-current',i===active))
  $('.detail span').textContent=project.name
  $('.current p').textContent=project.summary
  $('.view').setAttribute('aria-label','View '+project.name)
  if(!renderScene) strip.replaceChildren(...[-1,0,1].map(offset=>flatCover(projects[wrap(active+offset)])))
}
function slideTo(n){
  active=wrap(n)
  update()
  gsap.to(position,{value:n,duration:reduced.matches?0:.85,ease:'power3.out',overwrite:true,onUpdate:()=>renderScene?.()})
}
function select(i){
  const nearest=Math.round((position.value-i)/count)*count+i
  slideTo(nearest)
}
function step(direction){
  slideTo(Math.round((position.value-active)/count)*count+active+direction)
}
$('.prev').onclick=()=>step(-1)
$('.next').onclick=()=>step(1)
update()

function openProject(){
  const p=projects[active]
  const external=(label,url)=>'<a class="pill" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>'
  const picture=(id,alt)=>'<div class="screen"><div class="screen-label mono"><img alt="" src="assets/'+covers[p.id][0]+'">'+alt+'</div><picture><source media="(max-width:600px)" srcset="assets/'+id+'-mobile.webp"><img alt="'+alt+'" src="assets/'+id+'-desktop.webp"></picture></div>'
  const cover=flatCover(p)
  cover.classList.add('case-cover')
  $('article').innerHTML='<div class="case-intro"><div class="mono">Selected work / '+pad(active+1)+'</div><h2 id="project-title">'+p.name+'</h2><p class="lead">'+p.summary+'</p></div><div class="case-body"><h3>Approach</h3><p>'+p.story+'</p><h3>Technology</h3><div class="mono">'+p.stack+'</div>'+
    (p.url?external('Visit website',p.url):'')+(p.repo?external('GitHub','https://github.com/SuBHo086/'+p.repo):'')+
    (p.app?(p.id==='freeground'?picture('freegroundUI','Free Ground tool selection'):'<div class="screen"><div class="screen-label mono"><img alt="" src="assets/showbo-icon.webp">ShowBo for Windows</div><img src="assets/'+p.app+'.webp" alt="ShowBo appearance settings on Windows"></div>'):'')+
    picture(p.id,p.name+' homepage')+'</div><button class="next-case">Next project · '+projects[wrap(active+1)].name+' ↗</button>'
  $('.case-intro').append(cover)
  $('.next-case').onclick=()=>{select(wrap(active+1));openProject()}
  const box=gallery.getBoundingClientRect()
  const fromGallery=!modal.open && box.bottom>0 && box.top<innerHeight
  gsap.killTweensOf(modal)
  modal.style.clipPath=''
  modal.showModal()
  modal.scrollTop=0
  lenis?.stop()
  $('.close').focus({preventScroll:true})
  if(!reduced.matches){
    if(fromGallery){
      const width=box.width*(box.width<=700 ? .78 : .49)
      const height=width/1.6
      const left=box.left+(box.width-width)/2
      const top=box.top+(box.height-height)/2
      const destination=cover.getBoundingClientRect()
      const clip='inset('+top+'px '+(innerWidth-left-width)+'px '+(innerHeight-top-height)+'px '+left+'px round 12px)'
      const ease='power3.inOut'
      gsap.fromTo(modal,{clipPath:clip},{clipPath:'inset(0px 0px 0px 0px round 0px)',duration:.62,ease,clearProps:'clipPath'})
      gsap.from(cover,{transformOrigin:'top left',x:left-destination.left,y:top-destination.top,
        scaleX:width/destination.width,scaleY:height/destination.height,duration:.62,ease,clearProps:'transform'})
    }else{
      gsap.from(cover,{opacity:0,scale:.96,duration:.5,ease:'power3.out'})
    }
    gsap.from('.case-intro> :not(.case-cover),.case-body',{y:25,opacity:0,delay:fromGallery ? .33 : 0,stagger:.06,duration:.4})
  }
}
$('.view').onclick=$('.detail').onclick=openProject
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onclose=()=>{if(!$('#commands').open)lenis?.start()}
gallery.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    step(e.key==='ArrowLeft'?-1:1)
  } else if(e.key==='Enter' && e.target===gallery) openProject()
}

let drag=null
gallery.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button'))return
  gallery.setPointerCapture(e.pointerId)
  drag={x:e.clientX,start:position.value}
  gsap.killTweensOf(position)
}
gallery.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x
  position.value=drag.start-dx/(gallery.clientWidth*(innerWidth<=700 ? .82 : .52))
  if(renderScene&&!reduced.matches)renderScene()
  else if(!reduced.matches){
    const shift=(position.value-drag.start)*gallery.clientWidth*(innerWidth<=700 ? .82 : .52)
    strip.querySelectorAll('.flat').forEach(card=>card.style.translate=shift+'px 0')
  }
}
gallery.onpointercancel=()=>{strip.querySelectorAll('.flat').forEach(card=>card.style.removeProperty('translate'));drag=null;select(active)}
gallery.onpointerup=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x
  const x=(e.clientX-gallery.getBoundingClientRect().left)/gallery.clientWidth
  const margin=innerWidth<=700 ? .1 : .23
  strip.querySelectorAll('.flat').forEach(card=>card.style.removeProperty('translate'))
  if(Math.abs(dx)>30){
    const n=Math.round(position.value)
    slideTo(wrap(n)===active?Math.round(drag.start)-Math.sign(dx):n)
  }else{
    select(active)
    if(Math.abs(dx)<8){
      if(x<margin)step(-1)
      else if(x>1-margin)step(1)
      else openProject()
    }
  }
  drag=null
}

let lastWheel=0
gallery.addEventListener('wheel',e=>{
  if(e.ctrlKey||reduced.matches)return
  const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
  const delta=horizontal?e.deltaX:e.deltaY
  const rect=gallery.getBoundingClientRect()
  if(!horizontal && (rect.top>innerHeight*.35 || rect.bottom<innerHeight*.5 ||
     (delta>0&&active===count-1)||(delta<0&&active===0)))return
  if(!delta)return
  e.preventDefault()
  e.stopPropagation()
  if(Math.abs(delta)>=3 && performance.now()-lastWheel>500){
    step(Math.sign(delta))
    lastWheel=performance.now()
  }
},{passive:false})

gsap.registerPlugin(ScrollTrigger)
const motion=gsap.matchMedia()
motion.add('(prefers-reduced-motion: no-preference)',()=>{
  if(matchMedia('(pointer:fine)').matches){
    lenis=new Lenis({duration:1.04,anchors:true})
    lenis.on('scroll',ScrollTrigger.update)
  }
  const frame=t=>lenis?.raf(t*1000)
  gsap.ticker.add(frame)
  document.querySelectorAll('.bio-block').forEach(block=>{
    gsap.from(block,{scrollTrigger:{trigger:block,start:'top 96%',once:true},y:24,duration:.8,ease:'power2.out'})
  })
  gsap.from('.talk',{scrollTrigger:{trigger:'footer',start:'top 90%'},y:35,opacity:0,duration:.7})
  return ()=>{gsap.ticker.remove(frame);lenis?.destroy();lenis=null}
})
// Keep the lettering rasterized during the opening. Only transforms change.
function playOpening(){
  const panel=$('.loader')
  let done=false
  const initialWidth=innerWidth
  function resized(){if(innerWidth!==initialWidth)finish()}
  window.addEventListener('resize',resized)
  function finish(){
    if(done)return
    done=true
    clearTimeout(window.openingFallback)
    root.classList.remove('opening')
    window.removeEventListener("resize",resized)
    panel.replaceChildren()
    for(const key of ['keydown','pointerdown','wheel'])window.removeEventListener(key,finish)
    reduced.removeEventListener('change',finish)
  }
  for(const key of ['keydown','pointerdown','wheel'])window.addEventListener(key,finish,{passive:true})
  reduced.addEventListener('change',finish)
  function start(){
    if(done||!root.classList.contains('opening')||reduced.matches)return finish()
    const w=panel.clientWidth,h=panel.clientHeight
    const size=Math.min(.159*w,.215*h)
    const pitch=Math.ceil(size*.965)
    const count=Math.ceil(h*.55/pitch)
    panel.style.fontSize=size+'px'
    const stripes=document.createElement('div')
    stripes.className='opening-stripes'
    const exits=[]
    for(let i=-count;i<=count;i++){
      const top=Math.round(.46*h+(i-.5)*pitch)
      if(top>h || top+pitch<0)continue
      const row=document.createElement('div')
      row.className='stripe'
      row.style.top=top+'px'
      row.style.height=pitch+1+'px'
      const word=document.createElement('span')
      word.innerHTML='Sayan Dhar'
      if(!i){
        word.className='solid'
        word.innerHTML+='<svg><use href="#star"/></svg>'
      }
      row.append(word)
      stripes.append(row)
      const sign=i%2?1:-1
      const d=Math.min(Math.abs(i),5)
      const shift=sign*size*d*.46
      const translate=x=>'translate3d('+x+'px,0,0)'
      word.animate([
        {transform:translate(sign*w*1.12)},
        {transform:translate(.42*shift)}
      ],{delay:d*55,duration:1050,easing:'cubic-bezier(.42,0,.12,1)',fill:'both'})
      const exit=row.animate([
        {transform:translate(0)},
        {transform:translate(-sign*(w+2))}
      ],{delay:1320+d*42,duration:920,easing:'cubic-bezier(.65,0,.22,1)',fill:'both'})
      exits.push(exit.finished)
    }
    panel.replaceChildren(stripes)
    panel.querySelector('svg').animate([{transform:'rotate(0turn)'},{transform:'rotate(.8turn)'}],{duration:2100,fill:'both'})
    panel.style.background='transparent'
    Promise.all(exits).then(finish,finish)
    clearTimeout(window.openingFallback)
  }
  Promise.race([document.fonts.load('660 88px Inter'),new Promise(resolve=>setTimeout(resolve,150))]).then(start,finish)
}
if(root.classList.contains('opening')) playOpening()

// Mount expensive off-screen effects shortly before they enter the viewport.
function near(el,margin=280){
  return new Promise(resolve=>{
    const io=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      io.disconnect()
      resolve()
    },{rootMargin:margin+'px'})
    io.observe(el)
  })
}
// The HTML strip remains usable if WebGL is unavailable.
function loadScript(src){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src=src
    script.onload=resolve
    script.onerror=reject
    document.head.append(script)
  })
}
// Both WebGL surfaces need origin-clean artwork when opened directly from disk.
const artworkReady=location.protocol==='file:' ? near(gallery).then(()=>loadScript('assets/local-covers.js')) : Promise.resolve()
async function startGallery(){
  // Keep touch layouts on the lightweight HTML card slider. Initializing the
  // 3D renderer during the hero-to-work scroll can stall mobile browsers.
  if(reduced.matches||matchMedia('(pointer:coarse), (max-width:700px)').matches)return
  await near(gallery)
  if(root.classList.contains("opening")) await new Promise(resolve=>new MutationObserver((_,obs)=>{if(!root.classList.contains("opening")){obs.disconnect();resolve()}}).observe(root,{attributes:true,attributeFilter:["class"]}))
  await artworkReady
  await loadScript('vendor/three.min.js')
  await loadScript('gallery.js')
}
startGallery().catch(()=>console.warn('Using flat project previews'))

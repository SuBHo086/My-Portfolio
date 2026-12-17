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
  if(!reduced.matches)renderScene?.()
}
gallery.onpointercancel=()=>{drag=null;select(active)}
gallery.onpointerup=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x
  const x=(e.clientX-gallery.getBoundingClientRect().left)/gallery.clientWidth
  const margin=innerWidth<=700 ? .1 : .23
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
// Kinetic typography, with alternating rows wiping away to reveal the hero.
function playOpening(){
  const canvas = $('.loader')
  const ctx = canvas.getContext('2d')
  const smooth = value=>{
    const x = Math.max(0,Math.min(1,value))
    return x*x*(3-2*x)
  }
  function finish(){
    root.classList.remove('opening')
    canvas.width = canvas.height = 1
    window.removeEventListener('keydown',finish)
    window.removeEventListener('pointerdown',finish)
  }
  window.addEventListener('keydown',finish)
  window.addEventListener('pointerdown',finish)
  let start
  function draw(now){
    start ??= now
    const t = (now-start)/2250
    if(t>=1 || reduced.matches || !root.classList.contains('opening')) return finish()
    const w = canvas.clientWidth, h = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*ratio) || canvas.height!==Math.round(h*ratio)){
      canvas.width = Math.round(w*ratio)
      canvas.height = Math.round(h*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    const size = Math.min(w*.159,h*.215)
    const pitch = size*.945
    const rows = Math.ceil(h*.55/pitch)+1
    const exit = smooth((t-.61)/.39)
    ctx.fillStyle = '#ff531c'
    ctx.fillRect(0,0,w,h)
    canvas.style.background = 'transparent'
    ctx.save()
    ctx.translate(w/2,h*.46)
    ctx.font = '660 '+size+'px Inter,Arial'
    ctx.letterSpacing = -size*.055+'px'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.strokeStyle = '#1c1816'
    ctx.lineWidth = Math.max(1,size*.008)
    for(let i=-rows;i<=rows;i++){
      const depth = Math.min(Math.abs(i),5)
      const arrive = smooth((t-.042*depth)/.36)
      const x = (i%2?1:-1)*((1-arrive)*1.13*w+(t-.48)*depth*size*.46)
      if(i){
        ctx.strokeText('Sayan Dhar',x,i*pitch)
      }else{
        ctx.fillStyle = '#171715'
        ctx.fillText('Sayan Dhar',x,0)
        ctx.save()
        ctx.translate(x+ctx.measureText('Sayan Dhar').width/2+size*.29,-size*.17)
        ctx.rotate(t*5)
        ctx.fillStyle = '#f8f7f2'
        const r = size*.216
        for(let arm=0;arm<4;arm++){
          ctx.fillRect(-r,-r*.145,2*r,r*.29)
          ctx.rotate(Math.PI/4)
        }
        ctx.restore()
      }
    }
    ctx.restore()
    if(exit){
      for(let i=-rows;i<=rows;i++){
        const f = smooth((exit-.048*Math.min(6,Math.abs(i)))*1.55)
        ctx.clearRect(i%2?w*(1-f):0,h*.46+(i-.5)*pitch,w*f,pitch+1)
      }
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
if(root.classList.contains('opening')) playOpening()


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
const artworkReady=location.protocol==='file:' ? loadScript('assets/local-covers.js') : Promise.resolve()
async function startGallery(){
  if(reduced.matches)return
  await artworkReady
  await loadScript('vendor/three.min.js')
  await loadScript('gallery.js')
}
startGallery().catch(()=>console.warn('Using flat project previews'))

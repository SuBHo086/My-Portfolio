// A cylindrical strip seen from inside. Only redraw when the camera or selection moves.
async function mountStrip(){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const camera=new THREE.PerspectiveCamera(40,1,.1,8)
  const scene=new THREE.Scene()
  camera.position.z=1.26
  const pictures={}
  async function load(file){
    const img=new Image()
    img.src=window.localCovers?.[file] || 'assets/'+file
    await img.decode()
    pictures[file]=img
  }
  for(const [icon,bg] of Object.values(covers)) await Promise.all([load(icon),load(bg)])
  await document.fonts.ready
  const cards=projects.map(p=>{
    const [icon,bg,tint]=covers[p.id]
    const art=document.createElement('canvas')
    art.width=1440
    art.height=900
    const ctx=art.getContext('2d')
    const image=pictures[bg], logo=pictures[icon]
    const scale=Math.max(1500/image.width,960/image.height)
    const w=image.width*scale,h=image.height*scale
    ctx.filter='blur(6px)'
    ctx.drawImage(image,(1440-w)/2,(900-h)/2,w,h)
    ctx.filter='none'
    ctx.fillStyle=tint
    ctx.globalAlpha=.67
    ctx.fillRect(0,0,1440,900)
    ctx.globalAlpha=1
    const wordmark=['neevora','buzzy'].includes(p.id)
    const size=wordmark?670:220
    const height=p.id==='neevora'?236:size*logo.height/logo.width
    if(p.id==='buzzy'){
      const glow=ctx.createRadialGradient(720,425,160,720,425,760)
      glow.addColorStop(0,'#fff5dc')
      glow.addColorStop(.48,'#fff5dceb')
      glow.addColorStop(1,'#fff5dc00')
      ctx.fillStyle=glow
      ctx.fillRect(0,0,1440,900)
    }
    ctx.shadowColor='#0003'
    ctx.shadowBlur=32
    const mid=wordmark?425:368
    ctx.save()
    if(p.id==='showbo'||p.id==='freeground'){
      ctx.beginPath()
      ctx.roundRect(720-size/2,mid-height/2,size,height,p.id==='showbo'?size/2:48)
      ctx.clip()
    }
    ctx.drawImage(logo,720-size/2,mid-height/2,size,height)
    ctx.restore()
    if(!wordmark){
      ctx.font='600 76px Inter'
      ctx.fillStyle=p.id==='freeground'?'#271537':'white'
      ctx.textAlign='center'
      ctx.fillText(p.name,720,577)
    }
    const texture=new THREE.CanvasTexture(art)
    texture.colorSpace=THREE.SRGBColorSpace
    const material=new THREE.MeshBasicMaterial({map:texture})
    // Gradual peripheral softening, preserving the original colours.
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
       'float edge=smoothstep(0.36, 0.94, abs(vViewX)); diffuseColor *= texture2D(map, vMapUv, edge*3.1);')
      shader.vertexShader='varying float vViewX;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvViewX = position.x;')
      shader.fragmentShader='varying float vViewX;\n'+shader.fragmentShader
    }
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,.625,56,1),material)
    scene.add(mesh)
    return mesh
  })
  function draw(){
    const radius=.94
    cards.forEach((card,i)=>{
      const offset=wrap(i-position.value+count/2)-count/2
      card.visible=Math.abs(offset)<1.6
      if(!card.visible)return
      const attributes=card.geometry.attributes
      const points=attributes.position
      for(let k=0;k<points.count;k++){
        const a=(offset*1.023+attributes.uv.getX(k)-.5)/radius
        points.setX(k,Math.sin(a)*radius)
        points.setZ(k,(1-Math.cos(a))*radius)
      }
      points.needsUpdate=true
      card.frustumCulled=false
    })
    renderer.render(scene,camera)
  }
  function resize(){
    const w=gallery.clientWidth,h=gallery.clientHeight
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,3000/w))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    const fraction=w<=700 ? .78 : .49
    camera.fov=360/Math.PI*Math.atan(.5/(camera.aspect*fraction*camera.position.z))
    camera.updateProjectionMatrix()
    draw()
  }
  renderScene=draw
  resize()
  strip.replaceChildren(canvas)
  const observer=new ResizeObserver(resize)
  observer.observe(gallery)
  canvas.addEventListener('webglcontextlost',()=>{
    observer.disconnect()
    renderScene=null
    update()
  })
}
mountStrip().catch(error=>console.warn('Using flat gallery',error))






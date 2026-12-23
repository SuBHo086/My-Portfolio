// Print both sides of a continuous strip with the site's own artwork.
(() => {
  const section = $('#about')
  const canvas = $('.ribbon canvas')
  const panels = [
    ['sd','#ff5b20'], ['buzzy','#f6f3e9'], ['neevora','#103a35'],
    ['star','#e1dfd6'], ['showbo','#211c2a'], ['freeground','#d5c3f2'],
    ['matri','#47141e'], ['star','#f8f5eb']
  ]

  async function printStrip(){
    await artworkReady
    const art = document.createElement('canvas')
    const w = art.width = 512, h = 384
    art.height = panels.length*h
    const ctx = art.getContext('2d')
    const logos = {}
    await Promise.all(projects.map(async ({id})=>{
      const img = new Image()
      const file = covers[id][0]
      img.src = window.localCovers?.[file] || 'assets/'+file
      await img.decode()
      logos[id] = img
    }))
    panels.forEach(([id,color],i)=>{
      ctx.save()
      ctx.fillStyle = color
      ctx.fillRect(0,i*h,w,h)
      ctx.translate(w/2,(i+.5)*h)
      if(id==='sd'){
        ctx.scale(3.7,3.7)
        ctx.translate(-38,-21)
        ctx.fillStyle = '#171816'
        ctx.fill(new Path2D($('.brand path').getAttribute('d')),'evenodd')
      }else if(id==='star'){
        ctx.scale(1.92,1.92)
        ctx.translate(-50,-50)
        ctx.strokeStyle = i===3 ? '#191918' : '#ff531c'
        ctx.lineWidth = 15
        ctx.stroke(new Path2D($('#star path').getAttribute('d')))
      }else{
        const logo = logos[id]
        const width = (id==='buzzy'||id==='neevora') ? 370 : 206
        const height = id==='neevora' ? 130 : width*logo.height/logo.width
        if(id==='showbo'||id==='freeground'){
          ctx.beginPath()
          ctx.arc(0,0,width*.48,0,2*Math.PI)
          ctx.clip()
        }
        ctx.drawImage(logo,-width/2,-height/2,width,height)
      }
      ctx.restore()
    })
    return art
  }

  // A swept surface. Rotate each cross-section about the tangent of the
  // centre line, then project the near and far edges with perspective.
  const vertex = `#version 300 es
    uniform float aspect, breadth, turn, drift, feed, repeats, rate, coil;
    out vec3 point, normal;
    out vec2 uv;
    vec3 position(float t, float side){
      float wave = rate*t + drift - .62;
      float amplitude = min(.16*aspect,.113);
      vec3 center = vec3(amplitude*sin(wave),t-.5,.065*cos(wave));
      vec3 tangent = normalize(vec3(amplitude*rate*cos(wave),1.,-.065*rate*sin(wave)));
      vec3 across = normalize(vec3(tangent.y,-tangent.x,0.));
      float angle = (t-.5)*coil + turn + .32*sin(wave+.5);
      return center + side*breadth*(cos(angle)*across + sin(angle)*cross(across,tangent));
    }
    void main(){
      float t = float(gl_VertexID / 33)/256.0*1.6-.3;
      float side = float(gl_VertexID % 33)/32.-.5;
      point = position(t,side);
      vec3 along = position(t+.001,side) - position(t-.001,side);
      vec3 across = position(t,.5) - position(t,-.5);
      normal = normalize(cross(across,along));
      float w = 1.-point.z*.57;
      gl_Position = vec4(2.*point.x/aspect,-2.*point.y,-point.z,w);
      uv = vec2(side+.5,(t*repeats+feed)/8.);
    }`
  const fragment = `#version 300 es
    precision highp float;
    uniform sampler2D artwork;
    uniform float breadth, repeats;
    in vec3 point, normal;
    in vec2 uv;
    out vec4 color;
    void main(){
      vec3 n = normalize(normal)*(gl_FrontFacing ? -1. : 1.);
      // Leave extra space between marks on narrow screens without stretching them.
      float scale = max(1.,1./(.75*breadth*repeats));
      float panel = uv.y*8.;
      float v = (floor(panel)+clamp((fract(panel)-.5)*scale+.5,.018,.982))/8.;
      vec2 printUV = vec2(gl_FrontFacing ? 1.-uv.x : uv.x,v);
      vec3 ink = textureGrad(artwork,printUV,dFdx(uv)*vec2(1.,scale),dFdy(uv)*vec2(1.,scale)).rgb;
      float light = dot(n,normalize(vec3(-.58,-.42,.82)));
      float sheen = pow(max(0.,dot(n,normalize(vec3(.4,-.25,1.)))),14.);
      float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      float hem = smoothstep(.494,.5,abs(uv.x-.5));
      vec3 surface = ink*(.62+.47*light+.39*point.z)+.105*sheen+.045*grain+.085*hem;
      color = vec4(surface,1.);
    }`

  function surface(gl,art){
    const program = gl.createProgram()
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader = gl.createShader(type)
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.generateMipmap(gl.TEXTURE_2D)
    // Subdivide across the width too, so the artwork follows each fold.
    const indices = []
    for(let row=0;row<256;row++){
      for(let column=0;column<32;column++){
        const i = row*33+column
        indices.push(i,i+1,i+33,i+33,i+1,i+34)
      }
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
    const uniforms = ['aspect','breadth','turn','drift','feed','repeats','rate','coil'].map(key=>gl.getUniformLocation(program,key))
    return (...values)=>{
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      uniforms.forEach((location,i)=>gl.uniform1f(location,values[i]))
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }

  // Keep the strip moving on devices without WebGL 2.
  function canvasSurface(art){
    const ctx = canvas.getContext('2d')
    const panel = art.height/panels.length
    return (aspect,breadth,turn,drift,feed,repeats,rate,coil)=>{
      const {width:w,height:h} = canvas
      const step = Math.max(1,Math.round(h/canvas.clientHeight))
      ctx.clearRect(0,0,w,h)
      ctx.fillStyle = '#15120e'
      for(let y=0;y<h;y+=step){
        const t = y/h
        const wave = rate*t+drift-.62
        const face = Math.abs(Math.cos((t-.5)*coil+turn+.32*Math.sin(wave+.5)))
        const width = Math.max(1,h*breadth*face)
        const x = w*(.5+.16*Math.sin(wave))-width/2
        const index = t*repeats+feed
        const row = (index%panels.length+panels.length)%panels.length
        const scale = Math.max(1,1/(.75*breadth*repeats))
        const v = Math.max(.01,Math.min(.99,(row%1-.5)*scale+.5))
        ctx.drawImage(art,0,(Math.floor(row)+v)*panel,art.width,1,x,y,width,step)
        ctx.globalAlpha = .55*(1-face)
        ctx.fillRect(x,y,width,step)
        ctx.globalAlpha = 1
      }
    }
  }

  async function mount(){
    await near(section,400)
    const art = await printStrip()
    const gl = canvas.getContext('webgl2',{alpha:true,antialias:true})
    let draw = gl ? surface(gl,art) : canvasSurface(art)
    const mobile = matchMedia('(pointer:coarse), (max-width:700px)')
    let visible = false, frame = 0, last = 0, time = 0
    let distance = 0, target = 0
    function measure(){
      const scale = Math.min(devicePixelRatio,mobile.matches ? 1.5 : 2)
      canvas.width = Math.round(canvas.clientWidth*scale)
      canvas.height = Math.round(canvas.clientHeight*scale)
      scroll()
      request()
    }
    function scroll(){
      if(!visible) return
      target = -section.getBoundingClientRect().top / canvas.clientHeight
    }
    function request(){
      if(visible && !frame && !document.hidden) frame = requestAnimationFrame(render)
    }
    function render(now){
      frame = 0
      if(!visible || document.hidden || gl?.isContextLost()) return
      const dt = Math.min(.05,(now-last)/1000)
      last = now
      const still = reduced.matches
      if(!still) time += dt
      // Sample native momentum scrolling on the frame that draws it.
      const direct = mobile.matches
      if(direct) scroll()
      distance += (target-distance)*(direct ? 1 : 1-Math.exp(-dt*9))
      const move = still ? 0 : distance
      const aspect = canvas.width/canvas.height
      const breadth = Math.min(aspect*.61,.35)
      const repeats = Math.min(9,1/(.75*breadth))
      // The canvas rides with the page, pins, then rides again. Add its own offset back so
      // the strip travels at page speed throughout, while the slower folds twist it as it goes.
      const offset = still ? 0 : canvas.getBoundingClientRect().top/canvas.clientHeight
      const bend = Math.max(0,Math.min(1,(aspect-.15)/.3))
      const rate = 9-2.9*bend*bend*(3-2*bend)
      const coil = rate*(1.05-.35*bend) // Radians of twist per screen; narrow strips need more to read as a twist.
      const twist = 1.48 + (move*.45+offset)*coil + time*.35
      const drift = (move*.25+offset)*rate + Math.sin(time*.26)*.65
      const travel = (move+offset)*repeats
      draw(aspect,breadth,twist,drift,travel+time*.14-.3,repeats,rate,coil)
      if(!still) request()
    }
    new ResizeObserver(measure).observe(canvas)
    new IntersectionObserver(entries=>{
      visible = entries.at(-1).isIntersecting
      scroll()
      distance = target
      request()
    }).observe(canvas)
    window.addEventListener('scroll',()=>{scroll();request()},{passive:true})
    reduced.addEventListener('change',request)
    document.addEventListener('visibilitychange',request)
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
    canvas.addEventListener('webglcontextrestored',()=>{
      draw = surface(gl,art)
      request()
    })
  }
  mount().catch(error=>console.warn('About ribbon unavailable',error))
})()

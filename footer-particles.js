// Particle loop and text for the portfolio footer.
(()=>{
const canvas=document.querySelector('.waves');
const context=canvas.getContext('2d');
const stage=document.querySelector('.particle-stage');
const pointer={x:0,y:0,active:false};
stage.addEventListener('pointermove',event=>{
  const bounds=canvas.getBoundingClientRect();
  pointer.x=event.clientX-bounds.left;
  pointer.y=event.clientY-bounds.top;
  pointer.active=true;
});
stage.addEventListener('pointerleave',()=>{pointer.active=false});
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const lettering=document.createElement('canvas');
const letterContext=lettering.getContext('2d',{willReadFrequently:true});
const words=[
  "BE\nLOYAL\nTO WHAT\nMATTERS", "WE’RE\nALL\nDOOMED\nREVEREND", "GO\nTO\nYOUR\nFAMILY",
  "HONOR\nDIED\nON THE\nBEACH", "THEN\nCOME\nCLAIM\nIT", "I AM\nTRYING TO\nSAVE OUR\nPEOPLE",
  "MAY\nCHAOS\nTAKE THE\nWORLD", "I AM\nMALENIA\nBLADE OF\nMIQUELLA", "YOU WILL\nWITNESS\nTRUE\nHORROR",
  "NO\nCOST\nTOO\nGREAT", "NO\nWILL\nTO\nBREAK", "NO\nVOICE\nTO CRY\nSUFFERING",
  "I\nAM\nNO\nPILGRIM", "I AM\nNOT\nMY KIN\nMAKER", "IF THERE\nCAN BE\nANOTHER END\nTO THIS",
  "FEAR\nTHE\nOLD\nBLOOD", "A HUNTER\nIS A HUNTER\nEVEN IN\nA DREAM", "TONIGHT\nGEHRMAN\nJOINS THE\nHUNT",
  "DO NOT\nBE SORRY\nBE\nBETTER", "THE\nCYCLE\nENDS\nHERE", "FOCUS\nON\nWHAT\nIS",
  "YOU HAVE\nNO IDEA\nWHAT LOSS\nIS", "MAKE\nEVERY\nSHOT\nCOUNT", "YOU KEEP\nFINDING\nSOMETHING\nTO FIGHT FOR",
  "THE\nCAKE\nIS\nA LIE", "THIS IS\nYOUR\nLAST\nCHANCE", "GOOD PEOPLE\nDON’T END\nUP\nHERE",
  "DON’T YOU\nDARE\nGO\nHOLLOW", "A LIE\nWILL\nREMAIN\nA LIE", "SEEK\nSTRENGTH\nTHE REST\nWILL FOLLOW",
  "I’LL\nBE\nALWAYS\nSINGLE", "YOU MADE IT\nTO THE\nLAST\nPOINT"
];
let width=0,height=0,last=0,wordIndex=-1,cycle=-1,letterPoints=[],upcoming=null,routes=[],deck=[],visible=false;
const ease=value=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t)};
function shapeWord(word){
  // One pixel per dot: reading a full-size canvas back drops a frame on phones.
  const grid=3;
  lettering.width=Math.ceil(width/grid);
  lettering.height=Math.ceil(height/grid);
  letterContext.setTransform(1/grid,0,0,1/grid,0,0);
  const lines=width>700?[word.replace(/\n/g,' ')]:word.split('\n');
  let fontSize=Math.min(width>700?108:66,width*.26,height/(lines.length*1.23));
  letterContext.font='750 '+fontSize+'px Inter,Arial,sans-serif';
  while(lines.some(line=>letterContext.measureText(line).width>width*.94)){
    fontSize-=2;
    letterContext.font='750 '+fontSize+'px Inter,Arial,sans-serif';
  }
  letterContext.textAlign='center';
  letterContext.textBaseline='middle';
  const lineHeight=fontSize*1.1;
  const firstLine=height/2-lineHeight*(lines.length-1)/2;
  lines.forEach((line,index)=>letterContext.fillText(line,width/2,firstLine+index*lineHeight));
  const pixels=letterContext.getImageData(0,0,lettering.width,lettering.height).data;
  const points=[];
  for(let y=0;y<lettering.height;y++){
    for(let x=0;x<lettering.width;x++){
      if(pixels[(y*lettering.width+x)*4+3]>120)points.push([x*grid,y*grid]);
    }
  }
  return points;
}
function prepareWord(){
  if(!deck.length){
    deck=Array.from({length:words.length-1},(_,index)=>index);
    for(let index=deck.length-1;index>0;index--){
      const other=Math.floor(Math.random()*(index+1));
      [deck[index],deck[other]]=[deck[other],deck[index]];
    }
    deck.unshift(words.length-1);
  }
  const index=deck.pop();
  return {index,points:shapeWord(words[index])};
}
function sizeCanvas(){
  const bounds=canvas.getBoundingClientRect();
  width=bounds.width;height=bounds.height;
  const ratio=Math.min(devicePixelRatio,1.5);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  context.setTransform(ratio,0,0,ratio,0,0);
  if(wordIndex>=0)letterPoints=shapeWord(words[wordIndex]);
  if(upcoming)upcoming.points=shapeWord(words[upcoming.index]);
}
new ResizeObserver(sizeCanvas).observe(canvas);
new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!visible){visible=true;last=performance.now();requestAnimationFrame(draw)}
  else if(!entry.isIntersecting)visible=false;
},{rootMargin:'250px'}).observe(canvas);
function draw(time){
  if(!visible)return;
  if(!width||!height){requestAnimationFrame(draw);return}
  const delta=Math.min(.04,Math.max(0,(time-last)/1000));
  last=time;
  context.clearRect(0,0,width,height);
  const desktop=width>700;
  const columns=165,rows=desktop?42:32;
  const currentCycle=Math.floor(time/9600);
  // Rotating a phone past 700px changes the number of dots mid-cycle.
  if(currentCycle!==cycle||routes.length!==columns*rows){
    cycle=currentCycle;
    const word=upcoming||prepareWord();
    upcoming=null;
    wordIndex=word.index;
    letterPoints=word.points;
    // Dots keep their place in the loop for good; new places would make the whole loop jump.
    if(routes.length!==columns*rows)routes=Array.from({length:columns*rows},(_,index)=>({
      target:index/(columns*rows),
      cloudX:(Math.random()-.5)*2,
      cloudY:(Math.random()-.5)*2,
      arrive:0,depart:0,entryX:0,entryY:0,exitX:0,exitY:0,
      dx:0,dy:0,vx:0,vy:0
    }));
    for(const route of routes){
      route.arrive=Math.random()*700;
      route.depart=Math.random()*750;
      route.entryX=(Math.random()-.5)*230;
      route.entryY=(Math.random()-.5)*230;
      route.exitX=(Math.random()-.5)*270;
      route.exitY=(Math.random()-.5)*270;
    }
  }
  const moment=time%9600;
  // Shape the next word while this one stands still, where a slow frame cannot be seen.
  if(!upcoming&&moment>5700&&moment<6400&&!motion.matches)upcoming=prepareWord();
  const dark=document.documentElement.dataset.theme==='dark';
  const colors=Array.from({length:24},(_,i)=>'hsl('+((time*.055+i*15)%360)+' 95% '+(dark?72:46)+'%)');
  const paths=colors.map(()=>new Path2D());
  const phase=motion.matches?0:time*.00018;
  const damping=Math.exp(-5*delta);
  const radius=desktop?190:95;
  for(let j=0;j<columns;j++){
    const angle=j/columns*Math.PI*2+phase;
    const s=Math.sin(angle),c=Math.cos(angle);
    const centerX=width*.5+width*(desktop?.36*s:.39*(2*s*c));
    const centerY=height*.5+height*(desktop?.42*(2*s*c):.38*s);
    const spread=desktop?34+14*Math.sin(angle*4+phase):23+9*Math.sin(angle*4+phase);
    for(let i=0;i<rows;i++){
      const route=routes[j*rows+i];
      let x=centerX+spread*route.cloudX;
      let y=centerY+spread*route.cloudY;
      const arriving=motion.matches?0:ease((moment-3700-route.arrive)/1150);
      const departing=motion.matches?0:ease((moment-6550-route.depart)/1150);
      const gathered=arriving*(1-departing);
      let targetY=y;
      if(gathered&&letterPoints.length){
        const target=letterPoints[Math.floor(route.target*letterPoints.length)];
        targetY=target[1];
        x+=(target[0]-x)*gathered;
        y+=(target[1]-y)*gathered;
        const entryArc=Math.sin(Math.PI*arriving)*(1-departing);
        const exitArc=Math.sin(Math.PI*departing)*arriving;
        x+=route.entryX*entryArc+route.exitX*exitArc;
        y+=route.entryY*entryArc+route.exitY*exitArc;
      }
      if(!motion.matches&&(pointer.active||route.dx||route.dy)){
        const fromX=x+route.dx-pointer.x;
        const fromY=y+route.dy-pointer.y;
        const distance=pointer.active?Math.hypot(fromX,fromY):Infinity;
        const reach=radius*(.85+.18*route.cloudX);
        if(distance<reach){
          const impulse=(1-distance/reach)**2*52000*delta/(distance+1);
          route.vx+=(fromX-route.cloudY*fromY*.2)*impulse;
          route.vy+=(fromY+route.cloudX*fromX*.2)*impulse;
        }
        route.vx=(route.vx-route.dx*32*delta)*damping;
        route.vy=(route.vy-route.dy*32*delta)*damping;
        route.dx+=route.vx*delta;
        route.dy+=route.vy*delta;
        x+=route.dx;
        y+=route.dy;
      }
      if(x<0||x>width||y<0||y>height)continue;
      const loopColor=(Math.floor(i/3)+Math.floor(j/9))%colors.length;
      const textColor=targetY/height*colors.length;
      const color=Math.floor(loopColor*(1-gathered)+textColor*gathered)%colors.length;
      const dot=(1.2+1.05*gathered)*(desktop?1.7:dark?1.4:1);
      paths[color].rect(x,y,dot,dot);
    }
  }
  context.globalAlpha=dark?1:.78;
  colors.forEach((color,index)=>{context.fillStyle=color;context.fill(paths[index])});
  context.globalAlpha=1;
  if(!motion.matches)requestAnimationFrame(draw);
}
motion.addEventListener('change',()=>{if(visible)requestAnimationFrame(draw)});
})();

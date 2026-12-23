/* Shared parts for every device: renderer, plastics, shapes, circuit boards and sound.
   Uses THREE and, from index.html, FLAVOURS, PROJECTS, root and $. */
{
const T=THREE,cv=$('#gl'),face=n=>getComputedStyle(root).getPropertyValue(n).trim(),font={display:face('--display'),text:face('--text')};
const gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});gl.toneMapping=T.NoToneMapping;
function env(r){ // a grey room with softboxes, baked for one renderer
  const room=new T.Scene();room.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:0x8d8d92,side:T.BackSide})));
  for(const [x,y,z,w,h,k] of [[-5,9,-5,9,4,7],[9,5,2,3,9,4],[-9,3,5,2,8,3],[0,6,10,8,1.2,3],[0,-9,0,14,14,.9]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
  return new T.PMREMGenerator(r).fromScene(room,.02).texture;
}
/* ---- shapes ---- */
const outline=(w,d,r,n=9)=>{const p=[];r=Math.min(r,w/2,d/2);
  for(const [sx,sz,a] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<n;i++){const t=(a+i/(n-1))*Math.PI/2;p.push([sx*(w/2-r)+Math.cos(t)*r,sz*(d/2-r)+Math.sin(t)*r])}
  return p};
function loft(rings){
  const pos=[],idx=[],N=36;
  for(const [w,d,r,y] of rings)for(const [x,z] of outline(w,d,r))pos.push(x,y,z);
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<N;i++){const a=k*N+i,b=k*N+(i+1)%N;idx.push(a,a+N,b,b,a+N,b+N)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const H=.62,DISH=.05;
function capGeo(w,d){
  const r=[[w-.06,d-.06,.15,.03],[w,d,.17,.08]],f=.1,tw=w-.2,td=d-.18;
  for(let i=0;i<=6;i++){const a=i*Math.PI/12;r.push([tw-2*f*(1-Math.cos(a)),td-2*f*(1-Math.cos(a)),.24-.05*(1-Math.cos(a)),H-f+f*Math.sin(a)])}
  for(let i=1;i<=10;i++){const s=1-i/10;r.push([(tw-2*f)*s,(td-2*f)*s,.19*s,H-DISH*(1-s*s)])}
  return loft(r);
}
function decalGeo(w,d,k=.66){
  const s=Math.min(w,d)*k,g=new T.PlaneGeometry(w>1.5?s*3:s,s,16,16).rotateX(-Math.PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const q=Math.max(Math.abs(p.getX(i))/((w-.4)/2),Math.abs(p.getZ(i))/((d-.38)/2));p.setY(i,H-DISH*(1-Math.min(1,q*q))+.008)}
  return g;
}
function discGeo(R,h,q=.07){
  const r=[[R,R,R/2,0]];for(let i=0;i<=6;i++){const a=i*Math.PI/12,w=R-2*q*(1-Math.cos(a));r.push([w,w,w/2,h-q+q*Math.sin(a)])}
  for(let i=1;i<=6;i++){const w=(R-2*q)*(1-i/6);r.push([w,w,w/2,h])}
  return loft(r);
}
const rr=(w,h,r,cx=0,cy=0)=>{const s=new T.Shape(),x=cx-w/2,y=cy-h/2,P=Math.PI;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-P/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,P/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,P/2,P);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,P,P*1.5);return s};
const slab=(shape,h,b)=>new T.ExtrudeGeometry(shape,{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:20}).rotateX(-Math.PI/2).translate(0,b,0);
const mesh=(g,m,x=0,y=0,z=0,to)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);to?.add(o);return o};
const cyl=(r,h,n=28)=>new T.CylinderGeometry(r,r,h,n);
/* ---- plastics ---- */
const clearcoat=1,glass=o=>new T.MeshPhysicalMaterial({transmission:1,clearcoat,clearcoatRoughness:.05,...o});
const metal=(c,r)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:1}),matte=r=>new T.MeshStandardMaterial({roughness:r});
const M={
  shell:glass({roughness:.12,thickness:1.1,ior:1.32,attenuationDistance:.95,side:T.DoubleSide}),
  plate:glass({roughness:.1,thickness:.35,ior:1.2,attenuationDistance:.42}),
  cap:glass({roughness:.2,thickness:.4,ior:1.22,attenuationDistance:1.1}),
  clear:glass({roughness:.08,thickness:.12,ior:1.15,attenuationDistance:1}),
  tint:glass({roughness:.16,thickness:.6,ior:1.3,attenuationDistance:.5}),
  floor:matte(.35),chip:matte(.45),house:matte(.4),stem:matte(.4),btn:matte(.32),reel:matte(.3),
  metal:metal(0xf2f2f2,.22),gold:metal(0xffc861,.28)
};
const paints=[]; // every texture that depends on the plastic registers here: fn(flavour,dark)
function canvasTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{c,g:c.getContext('2d'),t}}
function legend(k,wide){
  const {c,g,t}=canvasTex(wide?768:256,256);
  paints.push((f,dark)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,256);g.fillStyle=g.strokeStyle=k.invert?(dark?f.deep:f.lite):(dark?f.lite:f.deep);
    if(k.icon){g.scale(2.56,2.56);g.lineWidth=k.fat||8;g.lineCap=g.lineJoin='round';const p=new Path2D(k.icon);k.fill&&g.fill(p);g.stroke(p)}
    else{g.font=`700 ${k.size||(wide?122:104)}px ${font.display}`;g.textAlign='center';g.textBaseline='middle';g.fillText(k.text,c.width/2,134)}
    t.needsUpdate=true});
  return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});
}
/* a printed circuit board w by d, with chips at [x,z,w,d] */
function board(w,d,chips,to){
  const {c,g,t}=canvasTex(1024,Math.round(1024*d/w)),u=1024/w,m=matte(.5);m.map=t;
  paints.push((f,dark)=>{
    g.fillStyle=dark?f.deep:'#fff6ea';g.fillRect(0,0,c.width,c.height);g.strokeStyle=g.fillStyle=dark?f.lite:f.name==='Clear'?f.lite:f.pop;g.lineWidth=u*.02;g.lineJoin='round';
    for(let z=-.05;z<d;z++)for(let x=-.05;x<w;x++){const X=(x+.5)*u,Y=(z+.5)*u,s=u/245,line=(...p)=>{g.beginPath();p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X+a*s,Y+b*s));g.stroke()};
      for(const o of [-15,0,15])line([60+o,70],[60+o,100-o],[95+o,135-o],[185,135-o]);
      line([-92,-60],[-92,40],[-62,70]);
      for(const [a,b] of [[-92,-60],[60,70],[45,70],[75,70],[-62,70]]){g.beginPath();g.arc(X+a*s,Y+b*s,9*s,0,7);g.fill()}}
    t.needsUpdate=true});
  mesh(new T.BoxGeometry(w,.08,d),[M.chip,M.chip,m,M.chip,M.chip,M.chip],0,.1,0,to);
  for(const [x,z,a,b] of chips){mesh(new T.BoxGeometry(a,.09,b),M.chip,x,.18,z,to);
    for(let i=0;i<5;i++)for(const s of [-1,1])mesh(pin,M.gold,x-a/2+a*(i+.5)/5,.15,z+s*(b/2+.02),to)}
}
const pin=new T.BoxGeometry(.025,.03,.05);
class Coil extends T.Curve{getPoint(t){const a=t*Math.PI*10;return new T.Vector3(Math.cos(a)*.13,t*.3,Math.sin(a)*.13)}}
/* a see-through tray: ring wall, coloured floor, corner screws */
function tray(w,d,r,h,to,rim=.29){
  const ring=rr(w,d,r);ring.holes.push(rr(w-2*rim,d-2*rim,Math.max(.1,r-.3)));
  mesh(slab(ring,h,.07),M.shell,0,0,0,to);mesh(slab(rr(w-.06,d-.06,r-.06),.12,.04),M.floor,0,-.1,0,to);
  for(const x of [-1,1])for(const z of [-1,1])mesh(cyl(.075,h-.16,20),M.metal,x*(w/2-.2),h/2-.03,z*(d/2-.2),to);
}
function paint(f,dark){
  const white=new T.Color(0xffffff),pop=new T.Color(f.pop),att=new T.Color(f.att);
  for(const [m,mixW,a,e] of [[M.shell,.6,att,.13],[M.plate,.62,att,.06],[M.tint,.5,att,.12],[M.cap,1,new T.Color(f.cap),0],[M.clear,1,new T.Color(f.cap),0]]){m.color.copy(m===M.tint?pop:att).lerp(white,mixW);m.attenuationColor=a;m.emissive.copy(pop);m.emissiveIntensity=dark?e:0}
  M.floor.color.copy(pop);M.floor.emissive.copy(pop);M.floor.emissiveIntensity=dark?.55:0;
  M.chip.color.set(f.deep).multiplyScalar(.6);M.house.color.set(f.cap);M.reel.color.set(dark?f.pop:f.deep).multiplyScalar(dark?.6:.8);
  M.stem.color.copy(accent(f,dark));M.btn.color.set(dark?f.cap:f.deep);
  for(const m of Object.values(M))m.envMapIntensity=dark?.55:1;
  paints.forEach(p=>p(f,dark));
}
const accent=(f,dark)=>new T.Color(dark&&f.glow?f.glow:f.name==='Clear'?f.lite:f.pop);
/* ---- sound ---- */
let ctx,master,on=false;
const audio={
  get on(){return on},
  set(v){on=v;if(v){if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination)}ctx.resume()}master?.gain.setTargetAtTime(v?1:0,ctx.currentTime,.02);
    const b=$('#snd');b.textContent=v?'Sound on':'Sound off';b.setAttribute('aria-pressed',v)},
  get now(){return ctx?.currentTime||0},
  noise(freq,gain,len=.05,at=0){if(!on||!ctx)return;const n=ctx.sampleRate*len,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**9;
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.1;g.gain.value=gain;s.connect(f).connect(g).connect(master);s.start(at||ctx.currentTime)},
  note(freq,{type='triangle',gain=.12,len=.5,at=0,cut=2400}={}){if(!on||!ctx)return;const t=at||ctx.currentTime,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type=type;o.frequency.value=freq;f.frequency.value=cut;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(f).connect(g).connect(master);o.start(t);o.stop(t+len+.02)},
  clack(v=1){audio.noise(1500+500*v+Math.random()*250,.55*v)}
};
/* ---- motion: ease a value toward a goal and remember that something still moves ---- */
const Kit={T,cv,gl,font,env,M,H,capGeo,decalGeo,discGeo,rr,slab,mesh,cyl,legend,board,tray,canvasTex,paints,paint,accent,audio,
  coil:new T.TubeGeometry(new Coil(),90,.017,6),houseG:slab(rr(.56,.56,.08),.2,.03),stemG:new T.CylinderGeometry(.075,.09,.34,20),ledG:new T.CylinderGeometry(.21,.21,.02,24),
  calm:matchMedia('(prefers-reduced-motion: reduce)'),moving:false,dark:false,flavour:()=>FLAVOURS[flav],
  to(a,b,r=.14){if(Kit.calm.matches)r=1;const d=b-a;if(Math.abs(d)<.0006)return b;Kit.moving=true;return a+d*r},
  devices:{},lit:-1,
  select(i){Kit.lit=(i+PROJECTS.length)%PROJECTS.length;show(Kit.lit);for(const d of Object.values(Kit.devices))d.selected?.(Kit.lit)},
  go(sel){setTimeout(()=>$(sel).scrollIntoView(),160)}
};
window.Kit=Kit;
}

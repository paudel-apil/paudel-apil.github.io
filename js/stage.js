/* The stage: camera, light, scrolling, switching devices, pointer and keyboard. */
try{
const {T,cv,gl,M,to,audio,calm}=Kit,night=matchMedia('(prefers-color-scheme: dark)');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,100),rig=new T.Group();scene.add(rig);scene.environment=Kit.env(gl);
const sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(-4,8,-2);scene.add(sun);
const torch=new T.PointLight(0xffffff,0,9,1.6);torch.position.set(0,2.2,0);scene.add(torch); // follows the cursor on dark plastics
for(const d of Object.values(Kit.devices)){d.root=new T.Group();d.root.add(...d.layers);d.root.visible=false;rig.add(d.root)}
let dev=Kit.devices[device],wake=3,queue=[];dev.root.visible=true;Kit.wake=()=>wake=3;
/* coloured shadow, opaque so the plastic can refract it */
const sh=Kit.canvasTex(512,512),shade=new T.Mesh(new T.PlaneGeometry(13,13).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:sh.t}));scene.add(shade);
function paintShade(bg,col,k0){
  const d=sh.g.createImageData(512,512),A=new T.Color(bg).getHex(),B=new T.Color(col).getHex(),ch=(h,s)=>h>>s&255;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const X=Math.max(0,Math.abs(x-256)/256*6.5-1.5),Z=Math.max(0,Math.abs(y-262)/256*6.5-1.05),r=Math.hypot(X,Z)/2.6,k=(r>=1?0:(1-r)**2*(1+2*r))*k0,i=(y*512+x)*4;
    for(const [o,s] of [[0,16],[1,8],[2,0]])d.data[i+o]=ch(A,s)+(ch(B,s)-ch(A,s))*k+(k>0?Math.random()-.5:0);d.data[i+3]=255}
  sh.g.putImageData(d,0,0);sh.t.needsUpdate=true;
}
function recolour(){
  const f=FLAVOURS[flav];Kit.dark=f.dark||(root.dataset.theme?root.dataset.theme==='dark':night.matches);
  const bg=Kit.dark?f.deep:f.lite;scene.background=new T.Color(bg);sun.intensity=Kit.dark?.7:1.6;torch.intensity=Kit.dark?9:0;torch.color.set(f.dark?f.cap:'#fff');
  Kit.paint(f,Kit.dark);paintShade(bg,f.name==='Clear'?f.deep:f.pop,Kit.dark?.4:.62);
  queue=[0,1,2,3,4,5];wake=3;
}
/* ---- the keycaps in the Work section are live: they follow the pointer and press ---- */
const tiny=document.createElement('canvas'),g2=new T.WebGLRenderer({canvas:tiny,antialias:true});g2.toneMapping=T.NoToneMapping;g2.setSize(480,480,false);
const s2=new T.Scene(),c2=new T.PerspectiveCamera(18.5,1,.1,50),one=new T.Group();s2.environment=Kit.env(g2);c2.position.set(0,2.9,3.1);c2.lookAt(0,.12,0);
const sun2=sun.clone();s2.add(one,sun2);
const parts={h:Kit.mesh(Kit.houseG,M.house,0,-.32,0,one),l:Kit.mesh(Kit.ledG,new T.MeshBasicMaterial(),0,-.11,0,one),s:Kit.mesh(Kit.coil,M.metal,0,-.12,0,one),t:Kit.mesh(Kit.stemG,M.stem,0,.06,0,one)};
const stills=[...document.querySelectorAll('article')].map((el,i)=>{
  const s={x:0,y:0,p:0,tx:0,ty:0,tp:0,c:el.querySelector('canvas'),cap:new T.Group()};s.cap.add(new T.Mesh(Kit.keys[i].mesh.geometry,i%3===1?M.tint:M.cap),new T.Mesh(Kit.keys[i].decal.geometry,Kit.keys[i].decal.material));
  if(!calm.matches){el.addEventListener('pointermove',ev=>{if(ev.pointerType==='touch')return;const r=s.c.getBoundingClientRect();s.ty=Math.max(-1,Math.min(1,(ev.clientX-r.left-r.width/2)/r.width/1.5))*.9;s.tx=Math.max(-1,Math.min(1,(ev.clientY-r.top-r.height/2)/r.height))*.35;s.live=1});el.addEventListener('pointerleave',()=>{s.tx=s.ty=s.tp=0;s.live=1})}
  s.c.addEventListener('pointerdown',()=>{s.tp=1;s.live=1;audio.clack(1)});s.c.addEventListener('pointerup',()=>{if(s.tp)audio.clack(.5);s.tp=0;s.live=1});s.c.addEventListener('pointercancel',()=>{s.tp=0;s.live=1});
  return s});
function still(i){
  const s=stills[i],f=FLAVOURS[flav];s2.background=scene.background;sun2.intensity=sun.intensity;parts.l.material.color.copy(Kit.accent(f,Kit.dark)).lerp(new T.Color(0xffffff),s.p*.5);
  one.rotation.set(s.x,-.5+s.y,0);one.add(s.cap);s.cap.position.y=-s.p*.2;parts.t.position.y=.06-s.p*.14;parts.s.scale.y=1-s.p*.35;g2.render(s2,c2);s.c.getContext('2d').drawImage(tiny,0,0);one.remove(s.cap);
}
/* ---- layout ---- */
let W=0,V=0,box=null;
function size(){W=cv.clientWidth;V=cv.clientHeight;gl.setPixelRatio(Math.min(devicePixelRatio||1,1.75));gl.setSize(W,V,false);cam.aspect=W/V;box=null;wake=3}
function region(){ // on a phone the device sits between the headline and the readout
  const h=$('#hero').getBoundingClientRect().top,a=$('h1').getBoundingClientRect().bottom-h,b=$('#out').getBoundingClientRect().top-h;
  return W<=860?{cx:W/2,cy:(a+b)/2,w:W*.92,h:Math.max(200,(b-a)*.94)}:{cx:W*.665,cy:(64+V-84)/2,w:W*.62,h:V-140};
}
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),cl=x=>Math.min(1,Math.max(0,x));
let e=0,stepAt=-2,yaw=0,tilt=0,yawT=0,tiltT=0,spin=0,slide=[0,0,0,0],intro=calm.matches?1:0,size1=1,going=null,then=performance.now();
function swap(id){
  if(Kit.devices[id]===dev){going=null;return}
  going=Kit.devices[id];audio.clack(.8);wake=3;
}
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-then)/1000);then=now;
  if(queue.length)still(queue.shift());
  const tape=$('#deck'),hide=!Kit.tape.state.playing||scrollY<V*.6;if(tape.hidden!==hide)tape.hidden=hide;
  stills.forEach((s,i)=>{if(!s.live)return;const r=calm.matches?1:.18;s.x+=(s.tx-s.x)*r;s.y+=(s.ty-s.y)*r;s.p+=(s.tp-s.p)*(calm.matches?1:.4);still(i);if(Math.abs(s.tx-s.x)+Math.abs(s.ty-s.y)+Math.abs(s.tp-s.p)<.004)s.live=0});
  if(scrollY>$('#stage').offsetHeight)return;
  const st=$('#stack'),top=st.offsetTop,q=cl((scrollY-top)/(st.offsetHeight-V)),n=scrollY<top-V*.4?-1:Math.min(3,Math.floor(q*4)),narrow=W<=860;
  if(n!==stepAt){stepAt=n;markRow(n)}
  Kit.moving=false;
  if(going){size1=to(size1,0,.3);if(size1<.04){dev.release?.();dev.root.visible=false;dev=going;going=null;dev.root.visible=true;intro=calm.matches?1:0;spin=0;box=null;dev.hello?.()}Kit.moving=true}else size1=to(size1,1,.13);
  e=to(e,ease(cl((scrollY-V*.25)/(V*.75))));yaw=to(yaw,yawT+spin,.1);tilt=to(tilt,tiltT,.1);intro=to(intro,1,.06);slide=slide.map((v,i)=>to(v,n===i?1:0,.12));
  dev.tick(now,intro,dt);
  if(!Kit.moving&&wake<=0)return;wake--;
  const gap=narrow?1.05:1.3,o=narrow?.3:.55;
  dev.layers.forEach((g,i)=>{g.position.set(-slide[i]*e*o*.7,e*gap*(1.35-i*.95),slide[i]*e*o)});
  rig.scale.setScalar(size1);rig.rotation.set(calm.matches?0:tilt,mix(dev.yaw,dev.yaw-.2,e)+yaw+(1-size1)*(going?-1.6:1.6),0);
  shade.position.y=mix(-.75,-2.75,e);shade.rotation.y=rig.rotation.y;shade.scale.set(dev.shadow[0],1,dev.shadow[1]);
  box??=region();const b=box,el=mix(dev.el[0]+(narrow?.08:0),dev.el[1],e),bw=mix(b.w,narrow?W*.92:W*.5,e),bh=mix(b.h,narrow?V*.5:V*.9,e),cx=mix(b.cx,narrow?W/2:W*.72,e),cy=mix(b.cy,narrow?V*.33:V*.5,e);
  const need=Math.max(mix(dev.flat[0],dev.open[0],e)*V/bw,mix(dev.flat[1],dev.open[1],e)*V/bh),dist=need/2/Math.tan(cam.fov*Math.PI/360);
  cam.position.set(0,Math.sin(el)*dist,Math.cos(el)*dist);cam.lookAt(0,mix(.3,0,e),0);cam.setViewOffset(W,V,W/2-cx,V/2-cy,W,V);
  gl.render(scene,cam);
}
/* ---- pointer ---- */
const ray=new T.Raycaster(),pt=new T.Vector2(),flat=new T.Plane(new T.Vector3(0,1,0),-2);
function aim(ev){const r=cv.getBoundingClientRect();pt.set((ev.clientX-r.left)/r.width*2-1,1-(ev.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam)}
const pick=ev=>{aim(ev);return ray.intersectObjects(dev.hits)[0]?.object.userData};
let grab=null;
addEventListener('pointermove',ev=>{
  if(grab){const dx=ev.clientX-grab.x;if(grab.u?.drag){grab.u.drag(ev.clientX);return}
    if(Math.abs(dx)>6&&!grab.moved){grab.moved=true;dev.release?.()}if(grab.moved){spin=grab.s+dx*.008;cv.className='drag'}return}
  if(ev.pointerType!=='touch'){if(!calm.matches){yawT=(ev.clientX/innerWidth-.5)*.36;tiltT=(ev.clientY/innerHeight-.5)*.2}
    if(ev.target===cv){const u=pick(ev);cv.className=u?(u.drag?'wind':'hot'):'';if(Kit.dark){ray.ray.intersectPlane(flat,torch.position);wake=2}}}
});
cv.addEventListener('pointerdown',ev=>{const u=pick(ev);grab={x:ev.clientX,s:spin,u,moved:false};u?.down?.(ev.clientX);wake=3});
addEventListener('pointerup',()=>{if(!grab)return;const {u,moved}=grab;grab=null;cv.className='';u?.up?.(moved)});
addEventListener('pointercancel',()=>{dev.release?.();grab=null;cv.className=''});
document.querySelectorAll('[data-layer]').forEach(b=>b.addEventListener('click',()=>{const s=$('#stack');scrollTo({top:s.offsetTop+(s.offsetHeight-V)*(+b.dataset.layer+.5)/4})}));
/* ---- keyboard: goes to the device while the first screen is showing ---- */
addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey||scrollY>V*.5||ev.key==='Tab')return;
  if((ev.key==='Enter'||ev.key===' ')&&document.activeElement?.matches('a,button'))return;
  if(ev.repeat){if(ev.key===' ')ev.preventDefault();return}
  if(dev.key(ev))ev.preventDefault();
});
addEventListener('keyup',ev=>dev.keyup?.(ev));addEventListener('blur',()=>dev.release?.());
$('#snd').onclick=()=>{audio.set(!audio.on);audio.clack(1)};

onFlavour=recolour;onDevice=swap;night.addEventListener('change',recolour);
const themeWatch=new MutationObserver(recolour);themeWatch.observe(root,{attributes:true,attributeFilter:['data-theme']});
const sizeWatch=new ResizeObserver(size);sizeWatch.observe(cv);
const outWatch=new ResizeObserver(()=>{box=null;wake=3});outWatch.observe($('#out'));
addEventListener('scroll',()=>{wake=3},{passive:true});
size();recolour();dev.hello?.();requestAnimationFrame(frame);
Promise.all([['700',Kit.font.display],['700',Kit.font.text],['800',Kit.font.text]].map(([w,f])=>document.fonts.load(`${w} 40px ${f}`))).then(()=>{box=null;recolour()},()=>{});
}catch(err){console.error(err);root.classList.add('flat')}

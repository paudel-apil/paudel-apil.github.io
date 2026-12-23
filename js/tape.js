/* Tape player: one generated tune per project. Press play, or drag the reels to wind. */
{
const {T,M,mesh,audio,to,rr,slab}=Kit,base=new T.Group(),brd=new T.Group(),deck=new T.Group(),lid=new T.Group(),hits=[];
const HX=.74,HZ=-.32,CZ=-.42;
Kit.tray(5.2,4.1,.44,.78,base,.2);
Kit.board(4.7,3.6,[[-1.7,1.1,.5,.3],[-.8,1.15,.3,.2],[.3,1.1,.6,.26]],brd);
mesh(Kit.cyl(.42,.36),M.metal,1.75,.32,1.05,brd);mesh(Kit.cyl(.12,.44),M.gold,1.75,.36,1.05,brd);
for(const s of [-1,1]){mesh(Kit.cyl(.34,.14),M.house,s*HX,.21,HZ,brd);mesh(Kit.cyl(.1,.34),M.metal,s*HX,.33,HZ,brd)}
mesh(new T.TorusGeometry(1.05,.022,8,60).rotateX(Math.PI/2).scale(1.12,1,.42),M.stem,0,.27,HZ,brd);
/* cassette */
const cass=new T.Group();cass.position.set(0,.42,CZ);deck.add(cass);
const cm=mesh(slab(rr(3.72,2.34,.16),.34,.05),M.clear,0,0,0,cass);
const reels=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*HX,.17,HZ-CZ+.02);cass.add(g);
  const pack=mesh(Kit.cyl(1,.2,64),M.reel,0,0,0,g);mesh(Kit.cyl(.35,.24,40),M.house,0,0,0,g);mesh(Kit.cyl(.21,.245),M.chip,0,0,0,g);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;mesh(new T.BoxGeometry(.09,.25,.07),i?M.house:M.stem,Math.cos(a)*.185,0,Math.sin(a)*.185,g).rotation.y=-a}
  return{g,pack}});
for(const s of [-1,1]){mesh(Kit.cyl(.09,.24),M.metal,s*1.6,.17,.92,cass);mesh(Kit.cyl(.05,.02,16),M.metal,s*1.72,.345,-1.02,cass)}
mesh(new T.BoxGeometry(3.1,.14,.03),M.reel,0,.17,1.02,cass);
const lab=Kit.canvasTex(1056,200);mesh(new T.PlaneGeometry(3.3,.625).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:lab.t,transparent:true}),0,.352,-.77,cass);
/* lid, transport keys, level lights */
{const p=rr(5.2,4.1,.44);p.holes.push(rr(3.94,2.56,.2,0,-CZ));mesh(slab(p,.18,.055),M.plate,0,.8,0,lid)}
const ICON={prev:'M50 28L22 50l28 22zM80 28L52 50l28 22z',play:'M34 24l42 26-42 26z',next:'M50 28l28 22-28 22zM20 28l28 22-28 22z',open:'M32 68L68 32M40 30h30v30'},BTN={};
Object.keys(ICON).forEach((id,i)=>{const g=new T.Group(),k={v:0,t:0,g};g.position.set(-1.44+i*.96,.9,1.42);g.scale.y=.5;lid.add(g);
  const m=mesh(Kit.capGeo(.92,.68),id==='play'?M.tint:M.cap,0,0,0,g);mesh(Kit.decalGeo(.92,.68,.72),Kit.legend({icon:ICON[id],fill:id!=='open'}),0,0,0,g);
  m.userData={down:()=>{k.t=1;audio.clack(1)},up:moved=>{k.t=0;audio.clack(.5);moved||act(id)}};hits.push(m);BTN[id]=k});
const leds=Array.from({length:9},(_,i)=>mesh(slab(rr(.2,.07,.03),.03,.008),new T.MeshBasicMaterial(),-1.12+i*.28,.985,.96,lid));
/* ---- playing ---- */
let track=0,pos=0,playing=false,angle=0,av=0,step=0,due=0,clock=0,level=0,dirty=true;
const LEN=26,S=60/94/4,ROOT=[110,98,130.8,87.3,116.5,103.8],SC=[0,3,5,7,10,12,15,17];
const seq=i=>{let s=i*977+31;const r=()=>(s=(s*16807)%2147483647)/2147483647;return{arp:Array.from({length:32},()=>r()<.62?Math.floor(r()*8):-1),bass:Array.from({length:4},(_,k)=>k?[0,-2,3,5][Math.floor(r()*4)]:0),wave:i%2?'square':'sawtooth'}};
const TUNES=PROJECTS.map((_,i)=>seq(i));
function beat(n,at){
  const u=TUNES[track],b=Math.floor(n/16)%4,q=n%16,root=ROOT[track]*2**(u.bass[b]/12);
  if(q%8===0){audio.note(58,{type:'sine',gain:.4,len:.16,at});level=1}
  if(q%8===4)audio.noise(1900,.28,.09,at);if(q%2===0)audio.noise(8000,.07,.03,at);
  if([0,3,6,10,14].includes(q))audio.note(root/2,{gain:.24,len:.3,at,cut:500});
  const a=u.arp[n%32];if(a>=0){audio.note(root*2*2**(SC[a]/12),{type:u.wave,gain:.045,len:.34,at,cut:900+700*Math.sin(n/40)**2});level=Math.max(level,.55+a/18)}
}
function pump(){ // runs off the clock, so the tune carries on while you read the rest of the page
  if(!playing)return;const now=performance.now();pos+=(now-clock)/1000/LEN;clock=now;
  if(audio.now){if(due<audio.now)due=audio.now+.05;while(due<audio.now+.22){beat(step++,due);due+=S}}
  if(pos>=1){pos=0;step=0;set(track+1)}
}
setInterval(pump,60);
function toggle(v=!playing){playing=v;clock=performance.now();if(v){if(!audio.on)audio.set(true);due=0;Kit.lit!==track&&Kit.select(track)}}
function set(i){track=(i+6)%6;pos=Math.min(Math.max(pos,0),1);Kit.select(track);dirty=true}
function act(id){if(id==='play')toggle();else if(id==='open'){Kit.select(track);Kit.go('#'+PROJECTS[track].id)}else{pos=0;step=0;set(track+(id==='next'?1:-1))}}
let gx=0;
cm.userData={down:x=>{gx=x},drag(x){const d=(x-gx)/420;gx=x;pos+=d;angle+=d*26;audio.noise(700+Math.abs(d)*9000,.25,.03);if(pos>1){pos-=1;step=0;set(track+1)}else if(pos<0){pos+=1;step=0;set(track-1)}Kit.wake()}};hits.push(cm);
function label(){
  const {g,t}=lab,f=Kit.flavour(),d=Kit.dark,ink=d?f.deep:f.deep,p=PROJECTS[track];g.clearRect(0,0,1056,200);g.fillStyle=f.cap;g.beginPath();g.roundRect(0,0,1056,200,26);g.fill();
  g.fillStyle='#'+new T.Color(f.pop).getHexString();g.fillRect(0,164,1056,20);
  g.strokeStyle=g.fillStyle=ink;g.lineWidth=8;g.lineCap=g.lineJoin='round';g.save();g.translate(34,22);g.scale(1.2,1.2);g.stroke(new Path2D(p.icon));g.restore();
  let z=76;do g.font=`700 ${z}px ${Kit.font.display}`;while(g.measureText(p.name).width>530&&(z-=4)>30);g.textBaseline='middle';g.fillText(p.name,184,86);g.textAlign='right';g.font=`700 42px ${Kit.font.text}`;g.fillText(`Track ${track+1} of 6`,1020,88);g.textAlign='left';t.needsUpdate=true;dirty=false}
Kit.paints.push(()=>dirty=true);
Kit.devices.tape={
  layers:[lid,deck,brd,base],hits,yaw:-.36,el:[.98,.46],flat:[6.3,5.5],open:[6.6,7.5],shadow:[1.06,1.1],
  tick(now,intro,dt){
    av=to(av,playing?1:0,.08);if(playing)Kit.moving=true;angle+=av*dt*2.6;
    const p=Math.min(1,Math.max(0,pos)),R=q=>Math.sqrt(.14+q*.5);
    reels.forEach(({g,pack},i)=>{const r=R(i?p:1-p);g.rotation.y=-angle/(r*1.6);pack.scale.set(r,1,r)});
    level*=.9;const f=Kit.flavour(),c=Kit.accent(f,Kit.dark),off=new T.Color(Kit.dark?f.deep:f.cap).lerp(c,.22),on=Kit.dark?c.clone().lerp(new T.Color(0xffffff),.25):c;
    leds.forEach((l,i)=>{l.material.color.copy(playing&&(Math.abs(i-4)/4<=level*1.05)?on:off);l.position.y=.985+(1-intro)*1.3});
    for(const [id,k] of Object.entries(BTN)){k.v=to(k.v,k.t||(id==='play'&&playing?.6:0),.4);k.g.position.y=.9-k.v*.13+(1-intro)*1.3}
    if(dirty){label();Kit.moving=true}
  },
  key(ev){const id={' ':'play',Enter:'open',ArrowRight:'next',ArrowLeft:'prev'}[ev.key]||(ev.key>='1'&&ev.key<='6'?+ev.key:0);if(!id)return;
    if(typeof id==='number'){pos=0;step=0;set(id-1);toggle(true)}else{BTN[id].t=1;audio.clack(1);setTimeout(()=>BTN[id].t=0,130);act(id)}return true},
  selected(i){if(i!==track){track=i;pos=0;step=0}dirty=true},release(){for(const k of Object.values(BTN))k.t=0}
};
$('#deck').onclick=()=>toggle(false);
Kit.tape={get state(){return{track,pos,playing}}};
}

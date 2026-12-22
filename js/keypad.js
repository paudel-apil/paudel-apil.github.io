/* Keypad: six project keys, a colour knob, and light that ripples out from every press. */
{
const {T,M,mesh,audio,to}=Kit,base=new T.Group(),brd=new T.Group(),switches=new T.Group(),caps=new T.Group(),hits=[];
Kit.tray(4.76,3.76,.56,.86,base);
mesh(Kit.slab(Kit.rr(.5,.2,.09),.2,.02).rotateX(Math.PI/2),M.metal,-1.2,.38,-1.82,base);
Kit.board(4.12,3.12,[[-1,-.5,.36,.2],[1,.5,.44,.2],[0,.5,.2,.2],[1,-.5,.26,.2]],brd);
const NOTES=[262,294,330,392,440,523,196,131,587];
const KEYS=[...PROJECTS.map((p,i)=>({x:i%3-1.5,z:Math.floor(i/3)-1,w:.94,d:.94,icon:p.icon,i})),
  {x:1.5,z:0,w:.94,d:.94,text:'me',act:'#about',tint:1},{x:-.5,z:1,w:2.94,d:.94,text:'any key',act:'any'},{x:1.5,z:1,w:.94,d:.94,icon:'M76 24v32H24M42 38L24 56l18 18',act:'#contact',tint:1}];
let ripples=[];
const down=k=>{k.t=1;audio.clack(1);audio.note(NOTES[KEYS.indexOf(k)]);if(!Kit.calm.matches)ripples.push({x:k.x,z:k.z,at:performance.now()})};
const up=k=>{if(k.t){k.t=0;audio.clack(.55)}};
function fire(k){
  if(k.i>=0)Kit.select(k.i);
  else if(k.act==='any'){let n;do n=Math.floor(Math.random()*6);while(n===Kit.lit);const q=KEYS[n];Kit.select(n);setTimeout(()=>{down(q);setTimeout(()=>q.t=0,130)},90)}
  else Kit.go(k.act);
}
for(const k of KEYS){
  k.v=0;k.t=0;k.g=0;k.cap=new T.Group();k.cap.position.set(k.x,.5,k.z);
  k.mesh=mesh(Kit.capGeo(k.w,k.d),k.tint?M.tint:M.cap,0,0,0,k.cap);hits.push(k.mesh);
  k.mesh.userData={down:()=>down(k),up:moved=>{up(k);moved||fire(k)}};
  k.decal=mesh(Kit.decalGeo(k.w,k.d),Kit.legend(k,k.w>1.5),0,0,0,k.cap);caps.add(k.cap);
  const s=new T.Group();s.position.set(k.x,.14,k.z);switches.add(s);
  mesh(Kit.houseG,M.house,0,0,0,s);k.led=mesh(Kit.ledG,new T.MeshBasicMaterial(),0,.205,0,s);k.spring=mesh(Kit.coil,M.metal,0,.2,0,s);k.stem=mesh(Kit.stemG,M.stem,0,.36,0,s);
}
const knob=new T.Group();knob.position.set(1.5,.42,-1);caps.add(knob);
const km=mesh(Kit.discGeo(.84,.67),M.tint,0,0,0,knob);mesh(Kit.cyl(.13,.5),M.metal,0,.22,0,knob);mesh(Kit.slab(Kit.rr(.07,.26,.034),.03,.005),M.stem,0,.665,-.2,knob);
km.userData={up:moved=>{if(!moved){audio.clack(.7);setFlavour(flav+1)}}};hits.push(km);
mesh(Kit.slab(Kit.rr(.6,.6,.08),.22,.03),M.house,1.5,.14,-1,switches);
let kv=-flav*Math.PI/5;const held={};
Kit.keys=KEYS;
Kit.devices.keypad={
  layers:[caps,switches,brd,base],hits,yaw:-.42,el:[.9,.46],flat:[6,4.7],open:[6.4,7.2],shadow:[1,1],
  tick(now,intro){
    const f=Kit.flavour(),dark=Kit.dark,glow=Kit.accent(f,dark),off=new T.Color(f.cap).lerp(glow,dark?.35:.12),on=dark?new T.Color(0xffffff).lerp(glow,.25):glow;
    ripples=ripples.filter(r=>now-r.at<1100);if(ripples.length)Kit.moving=true;
    for(const q of KEYS){
      q.v=to(q.v,q.t,q.t?.5:.22);q.g=to(q.g,Kit.lit===q.i&&q.i>=0?1:0,.2);
      let w=0;for(const r of ripples){const a=(now-r.at)/1000,d=Math.hypot(q.x-r.x,q.z-r.z)-a*4.2;w=Math.max(w,Math.exp(-d*d*4)*(1-a/1.1))}
      const d=q.v*.2;q.cap.position.y=.5-d+w*.06+(1-intro)*(1.2+q.x*.35+q.z*.3);q.stem.position.y=.36-d*.7;q.spring.scale.y=1-d*1.6;q.led.material.color.copy(off).lerp(on,Math.max(q.g,w));
    }
    kv=to(kv,-flav*Math.PI/5,.16);knob.rotation.y=kv;knob.position.y=.42+(1-intro)*1.6;
  },
  key(ev){const n=+ev.key,k=ev.key===' '?KEYS[7]:ev.key==='Enter'?KEYS[8]:ev.key.length>1?null:KEYS[n>=1&&n<=6?n-1:ev.key.toLowerCase().charCodeAt(0)%6];if(!k)return;held[ev.code]=k;down(k);fire(k);return true},
  keyup(ev){const k=held[ev.code];if(k){up(k);delete held[ev.code]}},
  hello(){if(!Kit.calm.matches)ripples.push({x:-2,z:-1.5,at:performance.now()+500})},
  release(){KEYS.forEach(k=>k.t=0)}
};
}

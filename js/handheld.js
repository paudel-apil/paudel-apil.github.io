/* Handheld: browse projects on its screen, or press start for a game of snake whose food is the projects. */
{
const {T,M,mesh,audio,to,rr,slab}=Kit,base=new T.Group(),brd=new T.Group(),mid=new T.Group(),face=new T.Group(),hits=[];
Kit.tray(3.2,5,.42,.62,base,.16);
for(const z of [1.42,1.92]){const r=Kit.cyl(.22,1.75).rotateZ(Math.PI/2);mesh(r,M.stem,-.1,.27,z,base);mesh(Kit.cyl(.225,.42).rotateZ(Math.PI/2),M.metal,.62,.27,z,base);mesh(Kit.cyl(.08,.1).rotateZ(Math.PI/2),M.metal,.85,.27,z,base)}
{const g=new T.Group();Kit.board(2.8,3.4,[[-.6,-.2,.7,.5],[.6,-.9,.42,.3],[.75,.15,.3,.22],[-.8,-1.2,.26,.2]],g);g.position.set(0,.14,-.68);brd.add(g)}
/* front plate with a screen window and speaker slots */
{
  const p=rr(3.2,5,.42);p.holes.push(rr(2.24,2.02,.1,0,1.24));
  for(let i=0;i<5;i++){const a=.62+i*.17,s=new T.Path();s.absarc(a+.14,-1.62,.04,0,Math.PI);s.absarc(a-.02,-2.02,.04,Math.PI,Math.PI*2);p.holes.push(s)}
  mesh(slab(p,.2,.06),M.plate,0,.64,0,face);
}
mesh(slab(rr(2.5,2.26,.14),.12,.03),M.chip,0,.5,-1.22,mid);
const scr=Kit.canvasTex(480,432);const lcd=mesh(new T.PlaneGeometry(2.08,1.872).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:scr.t}),0,.72,-1.25,mid);
/* buttons */
const B={};
function button(id,x,z,o,w,d){const g=new T.Group();g.position.set(x,.8,z);face.add(g);g.add(o);const h=new T.Mesh(new T.BoxGeometry(w,.5,d));h.visible=false;g.add(h);B[id]={g,v:0,t:0,x,z};h.userData={down:()=>press(id),up:()=>{B[id].t=0}};hits.push(h);
  mesh(Kit.cyl(.17,.12),M.house,x,.5,z,mid)}
const cross=new T.Shape(),A=.17,L=.5;[[A,L],[A,A],[L,A],[L,-A],[A,-A],[A,-L],[-A,-L],[-A,-A],[-L,-A],[-L,A],[-A,A],[-A,L]].forEach(([x,y],i)=>cross[i?'lineTo':'moveTo'](x,y));cross.closePath();
const pad=new T.Group();pad.position.set(-.82,.82,.8);face.add(pad);mesh(slab(cross,.2,.04),M.btn,0,0,0,pad);mesh(Kit.cyl(.1,.02),M.stem,0,.2,0,pad);
for(const [id,x,z] of [['up',0,-.36],['down',0,.36],['left',-.36,0],['right',.36,0]]){const h=new T.Mesh(new T.BoxGeometry(x?.44:.4,.5,x?.4:.44));h.visible=false;h.position.set(x,.1,z);h.userData={down:()=>press(id),up:()=>{B[id].t=0}};pad.add(h);hits.push(h);B[id]={v:0,t:0}}
mesh(Kit.cyl(.4,.1),M.house,-.82,.5,.8,mid);
for(const [id,x,z] of [['a',1.02,.58],['b',.4,.92]]){const g=new T.Group();mesh(Kit.discGeo(.52,.24,.06),M.tint,0,0,0,g);mesh(new T.PlaneGeometry(.38,.38).rotateX(-Math.PI/2),Kit.legend({text:id.toUpperCase(),size:170}),0,.25,0,g);button(id,x,z,g,.56,.56)}
for(const [id,x] of [['start',-.98],['menu',-.3]]){const g=new T.Group();mesh(slab(rr(.42,.13,.06),.12,.03),M.btn,0,0,0,g);mesh(new T.PlaneGeometry(.9,.3).rotateX(-Math.PI/2),Kit.legend({text:id,size:120},true),0,.075,.22,g);button(id,x,1.72,g,.62,.5)}
/* ---- screen ---- */
let mode='menu',at=0,snake=[],dir=[1,0],next=[1,0],food=null,score=0,best=0,last=0,over=false,dirty=true;
const GW=16,GH=12,C=30;
try{best=+localStorage.getItem('snake')||0}catch(e){}
const free=()=>{let p;do p=[Math.floor(Math.random()*GW),Math.floor(Math.random()*GH)];while(snake.some(s=>s[0]===p[0]&&s[1]===p[1]));return p};
function start(){mode='game';snake=[[5,6],[4,6],[3,6]];dir=next=[1,0];score=0;over=false;food={p:free(),i:Math.floor(Math.random()*6)};last=0;dirty=true;[392,523,659].forEach((n,i)=>audio.note(n,{type:'square',gain:.05,len:.12,at:audio.now+.01+i*.08}))}
function icon(g,i,x,y,s,w){g.save();g.translate(x,y);g.scale(s/100,s/100);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(PROJECTS[i].icon));g.restore()}
function draw(){
  const f=Kit.flavour(),dark=Kit.dark,{g,t}=scr,bg=dark?f.deep:f.cap,ink=dark?f.lite:f.deep,hot='#'+Kit.accent(f,dark).getHexString();
  const text=(s,x,y,z,a='left',c=ink)=>{g.font=`800 ${z}px "National Park",Nunito,sans-serif`;g.textAlign=a;g.fillStyle=c;g.fillText(s,x,y)};
  g.fillStyle=bg;g.fillRect(0,0,480,432);g.textBaseline='alphabetic';g.strokeStyle=ink;
  if(mode==='menu'){
    PROJECTS.forEach((p,i)=>{const y=22+i*54;if(i===at){g.fillStyle=hot;g.beginPath();g.roundRect(16,y,280,48,12);g.fill()}
      const c=i!==at?ink:lum(hot)>.3?f.deep:'#fff';text(p.name,30,y+35,32,'left',c)});
    icon(g,at,312,70,150,7);g.fillStyle=ink;g.fillRect(16,360,448,3);text('A opens it',24,402,27);text('Start plays snake',458,402,27,'right');
  }else{
    g.globalAlpha=.09;g.fillStyle=ink;for(let y=0;y<GH;y++)for(let x=y%2;x<GW;x+=2)g.fillRect(x*C,y*C,C,C);g.globalAlpha=1;
    snake.forEach((s,i)=>{g.fillStyle=i?ink:hot;g.beginPath();g.roundRect(s[0]*C+1.5,s[1]*C+1.5,C-3,C-3,8);g.fill()});
    if(food){g.strokeStyle=hot;icon(g,food.i,food.p[0]*C-4,food.p[1]*C-4,38,12)}
    g.fillStyle=ink;g.fillRect(0,360,480,3);text('Score '+score,24,407,30);text('Best '+best,456,407,30,'right');
    if(over){g.fillStyle=bg;g.beginPath();g.roundRect(70,110,340,140,20);g.fill();g.lineWidth=4;g.strokeStyle=ink;g.stroke();text('Game over',240,170,44,'center');text('A to go again, B for menu',240,215,25,'center')}
  }
  t.needsUpdate=true;dirty=false;
}
const lum=h=>{const c=new T.Color(h);return .2126*c.r+.7152*c.g+.0722*c.b};
Kit.paints.push(()=>dirty=true);
function press(id){
  B[id].t=1;audio.clack(.7);dirty=true;
  const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[id];
  if(id==='start')return start();if(id==='menu'||(id==='b'&&mode==='game')){mode='menu';return}
  if(mode==='game'){if(d&&!(d[0]===-dir[0]&&d[1]===-dir[1]))next=d;if(id==='a'&&over)start();return}
  if(d){Kit.select(at+(id==='up'||id==='left'?-1:1));audio.note(440+at*50,{type:'square',gain:.04,len:.07})}
  else if(id==='a'){Kit.select(at);Kit.go('#'+PROJECTS[at].id)}
}
function step(){
  dir=next;const h=[(snake[0][0]+dir[0]+GW)%GW,(snake[0][1]+dir[1]+GH)%GH];
  if(snake.slice(0,-1).some(s=>s[0]===h[0]&&s[1]===h[1])){over=true;audio.note(130,{type:'square',gain:.07,len:.4});return}
  snake.unshift(h);
  if(h[0]===food.p[0]&&h[1]===food.p[1]){score++;if(score>best){best=score;try{localStorage.setItem('snake',best)}catch(e){}}const i=food.i;food={p:free(),i:(i+1+Math.floor(Math.random()*5))%6};const m=at;Kit.select(i);at=m;audio.note(660,{type:'square',gain:.05,len:.09});audio.note(880,{type:'square',gain:.05,len:.12,at:audio.now+.07})}
  else snake.pop();
}
const MAP={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',Enter:'start',' ':'a',z:'a',x:'b',Escape:'menu'};
Kit.devices.handheld={
  layers:[face,mid,brd,base],hits,yaw:-.3,el:[1.06,.5],flat:[4.6,5.7],open:[5.4,7.8],shadow:[.7,1.42],
  tick(now,intro){
    for(const b of Object.values(B)){b.v=to(b.v,b.t,b.t?.6:.25);if(b.g)b.g.position.y=.8-b.v*.1+(1-intro)*1.2}
    pad.rotation.x=(B.down.v-B.up.v)*.16;pad.rotation.z=(B.left.v-B.right.v)*.16;pad.position.y=.82+(1-intro)*1.2;
    if(mode==='game'&&!over){Kit.moving=true;if(now-last>Math.max(95,175-score*5)){last=now;step();dirty=true}}
    if(dirty){draw();Kit.moving=true}
  },
  get state(){return{mode,score,over,at,len:snake.length,head:snake[0],food:food?.p}},
  key(ev){const id=MAP[ev.key.length>1?ev.key:ev.key.toLowerCase()];if(!id)return;if(id==='menu'&&mode==='menu')return;press(id);return true},
  keyup(ev){const id=MAP[ev.key.length>1?ev.key:ev.key.toLowerCase()];if(id)B[id].t=0},
  selected(i){at=i;dirty=true},release(){for(const b of Object.values(B))b.t=0}
};
}

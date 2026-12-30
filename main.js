const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
let moving=!still;
const fit=c=>{const k=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);return[g,w,h]};
const seen=new Map,io=new IntersectionObserver(a=>a.forEach(e=>seen.set(e.target,e.isIntersecting)));

// 첫 화면: 제목 세 줄이 점 구체의 모양을 고른다
const N=1800,rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(7);
const make=f=>Array.from({length:N},(_,i)=>f(i,i/N));
const SPHERE=make(i=>{const y=1-2*(i+.5)/N,a=i*2.39996,r=Math.sqrt(1-y*y);return[r*Math.cos(a),y,r*Math.sin(a),i%9?0:1]});
const box=(x,y,w,h,n)=>{const u=n*2*(w+h);return u<w?[x+u,y]:u<w+h?[x+w,y+u-w]:u<2*w+h?[x+w-(u-w-h),y+h]:[x,y+h-(u-2*w-h)]};
const SHAPES=[
 make((i,n)=>{ // 휴대폰
  if(i<900){const[x,y]=box(-.62,-1.2,1.24,2.4,i%450/450);return[x,y,i<450?-.07:.07,0]}
  if(i<1680){const k=i%6,[x,y]=box(-.48+(k%2)*.5,-.8+(k>>1)*.58,.44,.48,rnd());return[x,y,.08,k===3?1:0]}
  return[(rnd()-.5)*.5,-1.02+(rnd()-.5)*.05,.08,0]}),
 make(i=>{ // 올라가는 막대와 선
  if(i<1350){const k=i%6,h=.35+.32*k,[x,y]=[-1.15+k*.4+rnd()*.26,1-rnd()*h];return[x,y,(rnd()-.5)*.26,0]}
  const u=rnd()*2.1;return[-1.05+u,.42-u*.74-.14*Math.sin(u*3)-.08,.0,1]}),
 make(i=>{ // 필름과 결함
  const c=[[-.65,-.3],[.3,.35],[.75,-.45]][i%3];
  if(i<150){const a=rnd()*TAU;return[c[0]+Math.cos(a)*.15,-.06,c[1]+Math.sin(a)*.15,1]}
  const x=(i%50)/49*2.36-1.18,z=(Math.floor(i/50)-19)/14;return[x,.16*Math.sin(x*2.6+z),z,0]})];
const TILT=[[.45,.05],[.35,.08],[.45,.62]];
const LINES=[['제이테크는 대구의 AI 소프트웨어 회사입니다. 기획부터 스토어 출시까지, 앱을 직접 만듭니다.','앱 개발 보기','#app'],['스레드, 인스타그램, 유튜브 쇼츠, 네이버 블로그를 직접 운영하며 브랜드를 알립니다.','마케팅 보기','#marketing'],['현장에 직접 가서 보고, 고객에게 필요한 산업용 프로그램을 맞춤 제작합니다.','산업용 프로그램 보기','#industry']];
const pos=SPHERE.map(p=>p.slice()),btn=[...$('lines').children];
let pick=-1,shape=SPHERE,since=0,yaw=0,flash=0;
function choose(i,now){pick=i;since=now;flash=1;shape=SPHERE;setTimeout(()=>{if(pick===i)shape=SHAPES[i]},still?0:450);btn.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const[t,m,h]=LINES[i];$('about').textContent=t;$('more').textContent=m;$('more').href=h}
btn.forEach((b,i)=>b.onclick=()=>{choose(i,performance.now());play(false)});
function play(v){moving=v;$('stop').setAttribute('aria-label',v?'움직임 멈추기':'움직임 다시 켜기');$('stop').firstElementChild.firstElementChild.setAttribute('d',v?'M8 6v12M16 6v12':'M8 5l11 7-11 7z')}
play(moving);$('stop').onclick=()=>{since=performance.now();play(!moving)};

// 로봇: 각도별 그림 25장을 바꿔 가며 고개를 돌린다
const F=25,heads=Array.from({length:F},(_,i)=>{const m=new Image;m.src=`robot-${i}.webp`;m.onload=()=>drawn=-1;return m});
let look=9,drawn=-1,mouse=null;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouse=[e.clientX,performance.now()]});
function robot(now,dt){const c=$('robot'),r=c.getBoundingClientRect();
 const aim=still||!moving?9:mouse&&now-mouse[1]<2500?Math.max(0,Math.min(F-1,12+(mouse[0]-(r.left+r.width/2))/(innerWidth*.03))):9+4*Math.sin(now/2600);
 look+=(aim-look)*(1-Math.pow(.02,dt/1000));const k=Math.round(look);if(k===drawn||!heads[k].naturalWidth)return;
 drawn=k;const g=c.getContext('2d');g.clearRect(0,0,800,960);g.drawImage(heads[k],0,0,800,960)}
function core(now,dt){const[g,W,H]=fit($('core')),small=innerWidth<=1000,rb=$('robot').getBoundingClientRect(),o=$('core').getBoundingClientRect();
 const R=small?Math.min(W*.155,96):Math.min(W*.06,92),X=rb.left-o.left+rb.width*.255-R*(small?1.250:1.350),Y=small?H-Math.min(W*1.12,540)*.52:H*.5;
 g.clearRect(0,0,W,H);flash*=.96;yaw+=dt*(shape===SPHERE?.0005:0);
 const T=pick<0||shape===SPHERE?[yaw,.12]:[TILT[pick][0]*Math.sin(now/1900),TILT[pick][1]];
 const gl=g.createRadialGradient(X,Y,0,X,Y,R*2.100);gl.addColorStop(0,`rgba(53,230,255,${.26+flash*.25})`);gl.addColorStop(1,'rgba(53,230,255,0)');g.fillStyle=gl;g.fillRect(X-R*2.100,Y-R*2.100,R*4.200,R*4.200);
 g.globalCompositeOperation='lighter';const cy=Math.cos(T[0]),sy=Math.sin(T[0]),cx=Math.cos(T[1]),sx=Math.sin(T[1]),e=still?1:1-Math.pow(.0022,dt/1000);
 for(let i=0;i<N;i++){const p=pos[i],q=shape[i],k=e*(.55+(i%7)*.075);p[0]+=(q[0]-p[0])*k;p[1]+=(q[1]-p[1])*k;p[2]+=(q[2]-p[2])*k;p[3]+=(q[3]-p[3])*k;
  const w=1+.025*Math.sin(now/500+i%11),x=(p[0]*cy-p[2]*sy)*w,z0=p[0]*sy+p[2]*cy,y=p[1]*cx-z0*sx,z=p[1]*sx+z0*cx,s=3.600/(3.600-z),d=Math.max(.12,Math.min(1,.55+z*.4)),v=p[3]>.5;
  g.fillStyle=v?`rgba(255,122,104,${d})`:`rgba(${90+d*110|0},235,255,${d})`;const z1=(v?2.100:1.600)*s*Math.max(.8,R/125);g.fillRect(X+x*s*R,Y+y*s*R,z1,z1)}
 for(let k=0;k<3;k++){g.lineWidth=1.200;g.strokeStyle=k===1?'rgba(255,122,104,.6)':`rgba(53,230,255,${.6-k*.15})`;const a=now/1000*(k%2?-.9:.7);g.beginPath();g.ellipse(X,Y,R*(1.260+k*.1),R*(.36+k*.1),-.3+k*.3,a,a+1.900+flash*3);g.stroke()}
 g.globalCompositeOperation='source-over'}

// 산업용: 필름이 지나가며 결함이 표시된다
const KIND=[['이물','#ff6b5e'],['핀홀','#35e6ff'],['주름','#c79bff'],['얼룩','#ffc04d']],tally=[0,0,0,0];
$('count').append(...KIND.map(([n,c])=>{const l=document.createElement('li'),b=document.createElement('b');b.textContent=0;b.style.color=c;l.append(n,b);return l}));
let spots=[],run=0,next=0;
const spot=x=>({x,y:.16+rnd()*.68,k:[0,0,0,1,1,2,3,3][rnd()*8|0],s:.7+rnd()*.7,a:rnd()*TAU,hit:0});
function film(now,dt){const[g,W,H]=fit($('film')),v=still?0:.045,scan=W*.64;if(moving||!run){run+=v*dt}
 if(!spots.length)for(let x=40;x<W*1.100;x+=60+rnd()*80)spots.push(spot(x));
 const top=H*.08,bot=H*.92,m=g.createLinearGradient(0,top,0,bot);m.addColorStop(0,'#5d7f95');m.addColorStop(.18,'#a9c0cd');m.addColorStop(.5,'#c9d8e0');m.addColorStop(.8,'#8fa9b8');m.addColorStop(1,'#4c6c81');
 g.fillStyle='#04101c';g.fillRect(0,0,W,H);g.fillStyle=m;g.fillRect(0,top,W,bot-top);
 for(let i=0;i<46;i++){g.fillStyle=`rgba(${i%2?'255,255,255':'10,40,60'},${.03+i%5*.012})`;g.fillRect(0,top+(i*53%97)/97*(bot-top),W,1+i%3)}
 for(let x=-(run%180);x<W;x+=180){g.fillStyle='#0a2a4433';g.fillRect(x,top,1,bot-top)}
 for(const p of spots){if(moving)p.x-=v*dt;const x=p.x,y=top+p.y*(bot-top),r=H*.036*p.s,c=KIND[p.k][1];g.save();g.translate(x,y);g.rotate(p.k===2?.2:p.a);
  if(p.k===0){g.fillStyle='#1c2a34';g.beginPath();for(let i=0;i<9;i++){const q=r*(.5+.5*Math.abs(Math.sin(i*2.300+p.a)));g.lineTo(Math.cos(i/9*TAU)*q,Math.sin(i/9*TAU)*q)}g.fill()}
  else if(p.k===1){g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=12;g.beginPath();g.arc(0,0,r*.28,0,TAU);g.fill()}
  else if(p.k===2){g.lineWidth=2;for(let i=-1;i<2;i++){g.strokeStyle=i?'#ffffffaa':'#33505f';g.beginPath();g.moveTo(-r*2.200,i*4);g.quadraticCurveTo(0,i*4-r*.8,r*2.200,i*4);g.stroke()}}
  else{const h=g.createRadialGradient(0,0,0,0,0,r*1.500);h.addColorStop(0,'#5b4a2a99');h.addColorStop(1,'#5b4a2a00');g.fillStyle=h;g.fillRect(-r*2,-r*2,r*4,r*4)}
  g.restore();
  if(x<scan){if(!p.hit){p.hit=now;tally[p.k]++;$('count').children[p.k].lastChild.textContent=tally[p.k]}
   const a=Math.min(1,(now-p.hit)/260),b=r*(p.k===2?2.600:1.700)*(1.600-.6*a);g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=2;g.fillStyle='#04182bdd';g.fillRect(x-b-1,y-b-25,48,24);g.strokeStyle=c;g.strokeRect(x-b,y-b,b*2,b*2);g.fillStyle=c;g.font='600 15px "IBM Plex Sans KR",sans-serif';g.fillText(KIND[p.k][0],x-b+8,y-b-8);g.globalAlpha=1}}
 spots=spots.filter(p=>p.x>-90);const last=spots.at(-1);if(!last||last.x<W+20)spots.push(spot(Math.max(W+60,(last?.x||0)+60+rnd()*90)));
 const s=g.createLinearGradient(scan-90,0,scan,0);s.addColorStop(0,'#35e6ff00');s.addColorStop(1,'#35e6ff55');g.fillStyle=s;g.fillRect(scan-90,0,90,H);g.fillStyle='#dffbff';g.shadowColor='#35e6ff';g.shadowBlur=22;g.fillRect(scan-1.500,0,3,H);g.shadowBlur=0}

for(const c of[$('core'),$('film')])io.observe(c);
let was=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(150,now-was);if(dt<15)return;was=now;
 if(seen.get($('core'))){if(moving&&now-since>(pick<0?2600:6500))choose((pick+1)%3,now);robot(now,dt);core(moving||shape!==SPHERE?now:0,dt)}
 if(seen.get($('film')))film(now,dt)}
if(still)choose(0,0);requestAnimationFrame(frame);

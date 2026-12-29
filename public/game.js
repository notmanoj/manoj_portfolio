{
/* Build mode saves by writing this page again with new island data, so its own source is noted before anything changes. */
const SRC=[...document.querySelectorAll('[data-o]')].map(e=>e.id=='world'?null:e.outerHTML),HEAD=[document.title,document.querySelector('meta[name="claude:search"]').content,document.getElementById('base').textContent];
const $=i=>document.getElementById(i), TAU=Math.PI*2, INK='#3b2340';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let roseOut=false,rosePos=[430,462];
const store={get(){try{return JSON.parse(localStorage.getItem('island')||'{}')}catch{return{}}},set(v){try{localStorage.setItem('island',JSON.stringify(v))}catch{}}};

const GLOWS={site:[[-104,-52],[104,-52]],worksite:[[-113,-63],[113,-63],[0,-57]],board:[[-122,-125],[122,-125]],about:[[-72,-52],[72,-52],[0,-45]],works:[[-113,-63],[113,-63],[0,-57]],sketches:[[0,-160],[-75,-67],[75,-67]],contact:[[-78,-47],[76,-47]],journey:[[0,-120],[0,-212]]};
/* ---------- drawing helpers: all draw to the current context g ---------- */
let g;
const el=(x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
// a soft oval that fades out to nothing: every ground shadow uses it. a is the strength in the middle, c an 'r g b' colour
const SOFT={},soft=(x,y,rx,ry,a,c='34 30 58')=>{let s=SOFT[c];if(!s){s=SOFT[c]=document.createElement('canvas');s.width=s.height=128;const o=s.getContext('2d'),q=o.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=16;i++){const t=i/16;q.addColorStop(t,`rgb(${c}/${((1-t*t)**2).toFixed(3)})`)}o.fillStyle=q;o.fillRect(0,0,128,128)}const k=g.globalAlpha;g.globalAlpha=k*a;g.drawImage(s,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=k};
const rr=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const poly=(f,...p)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const pa=(d,f,s,w=3)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(p)}};
const clip=(d,fn)=>{g.save();g.clip(new Path2D(d));fn();g.restore()};
const sprite=(w,h,ox,oy,fn,s=2)=>{const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const o=g;g=c.getContext('2d');g.scale(s,s);g.translate(ox,oy);fn();g=o;return{c,w,h,ox,oy}};
const put=(s,x,y)=>g.drawImage(s.c,x-s.ox,y-s.oy,s.w,s.h);
const text=(t,x,y,size,f=INK)=>{g.font=`800 ${size}px Grandstander,"Comic Sans MS",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=f;g.fillText(t,x,y)};
const tiles=(x0,x1,y0,y1,a,b)=>{let r=0;for(let y=y0;y<y1;y+=17,r++)for(let x=x0+(r%2?13:0);x<x1+26;x+=26){g.fillStyle=rnd()<.28?b:a;g.beginPath();g.roundRect(x-13,y-8,25,26,[0,0,12,12]);g.fill();g.strokeStyle='rgb(40 15 50/.2)';g.lineWidth=2;g.stroke()}};
const plaque=(t,y)=>{if(!t)return;g.font='800 22px Grandstander,"Comic Sans MS",sans-serif';const w=g.measureText(t).width+34;rr(-w/2+3,y-15,w,38,12,'rgb(40 15 50/.3)');rr(-w/2,y-19,w,38,12,INK);rr(-w/2+3,y-16,w-6,32,9,'#fff6e3');text(t,0,y+2,22)};
const win=(x,y,w,h,r=8)=>{rr(x-4,y-4,w+8,h+8,r+3,'#fffaf0');rr(x,y,w,h,r,'#7fc4dc');clip(`M${x} ${y}h${w}v${h}h${-w}z`,()=>poly('rgb(255 255 255/.45)',x+w*.1,y+h,x+w*.55,y,x+w*.85,y,x+w*.4,y+h));g.fillStyle='#fffaf0';g.fillRect(x+w/2-1.500,y,3,h);g.fillRect(x,y+h/2-1.500,w,3)};
const door=(x,w,h,f,r)=>{rr(x-w/2-5,-h-5,w+10,h+5,[r+4,r+4,0,0],'#fffaf0');rr(x-w/2,-h,w,h,[r,r,0,0],f);g.fillStyle='rgb(40 15 50/.18)';g.fillRect(x+w*.12,-h+r*.6,3,h-r*.6);g.fillRect(x-w*.17,-h+r*.6,3,h-r*.6);el(x+w*.3,-h*.42,3.500,3.500,'#ffd76f');rr(x-w/2-9,-3,w+18,9,4,'#c9b8a4')};
const wall=(w,h,f)=>{rr(-w/2,-h,w,h,5,f);g.fillStyle='rgb(70 30 90/.13)';g.fillRect(w/2-w*.16,-h,w*.16,h);g.fillRect(-w/2,-h,w,20);for(let x=-w/2;x<w/2-3;x+=22)rr(x+1,-13,20,13,4,rnd()<.5?'#b9a795':'#cbbba9')};
const box=(x,y,w)=>{rr(x,y,w,11,4,'#a9653d');for(let i=5;i<w;i+=9)el(x+i,y-2+(i%2),5,5,['#ff7d8f','#ffd24f','#fff'][i%3])};

/* ---------- houses ---------- */
let RC,WC,DC,SIGN;
const hexOk=c=>/^#[0-9a-f]{6}$/i.test(c||'');
const shade=(c,a)=>{const t=a>0?[255,250,235]:[45,20,60],k=Math.abs(a);return'#'+[1,3,5].map((p,i)=>Math.round(lerp(parseInt(c.slice(p,p+2),16),t[i],k)).toString(16).padStart(2,'0')).join('')};
const stripes=(x,y,w,h)=>{rr(x+2,y+4,w,h,3,'rgb(40 15 50/.25)');rr(x,y,w,h,3,'#fffaf0');clip(`M${x} ${y}h${w}v${h}h${-w}z`,()=>{for(let i=-h;i<w+h;i+=22)poly('#e5503f',x+i,y+h,x+i+h,y,x+i+h+11,y,x+i+11,y+h)})};
const barrier=(x,y,w=62)=>{rr(x-w/2+5,y-30,6,32,2,INK);rr(x+w/2-11,y-30,6,32,2,INK);stripes(x-w/2,y-34,w,15);el(x-w/2+8,y-39,5,5,'#ffc94a');el(x+w/2-8,y-39,5,5,'#ffc94a')};
const cone=(x,y,k=1)=>{g.save();g.translate(x,y);g.scale(k,k);rr(-11,-4,22,5,2,'#c25a1c');poly('#f07a2a',-8,-4,-2.500,-26,2.500,-26,8,-4);poly('#fffaf0',-5.900,-12,-4.400,-18,4.400,-18,5.900,-12);g.restore()};
const scaf=(x0,x1,y0,rows)=>{const p='#8b93a8',h=y0/rows;for(let i=0;i<rows;i++){pa(`M${x0} ${-i*h}L${x1} ${-(i+1)*h}`,0,'#a6aec0',3)}for(const x of[x0,(x0+x1)/2,x1]){rr(x-3,-y0-14,6,y0+15,2,p);rr(x-3,-y0-14,2,y0+15,1,'#c3cad8')}for(let i=1;i<=rows;i++){rr(x0-9,-i*h-5,x1-x0+18,7,2,'#c58a53');rr(x0-9,-i*h-5,x1-x0+18,2,1,'#e0ad78');rr(x0-5,-i*h-18,x1-x0+10,3,1,p)}};
const HOUSE={
worksite(){HOUSE.works();poly('#f2a93b',86,-134,112,-212,112,-262,200,-182,200,-132);poly('#d98f22',112,-212,200,-132,200,-182,112,-262);pa('M112-262V-212M140-236V-186M170-210V-158',0,'rgb(120 60 10/.3)',3);scaf(-184,-56,150,3);scaf(60,186,102,2);
  g.save();g.translate(-120,-109);rr(-13,-10,26,9,2,'#c9553b');rr(-9,-19,20,9,2,'#dd7355');g.restore();for(const[a,b]of[[-.32,-52],[.3,-30]]){g.save();g.translate(0,b);g.rotate(a);rr(-41,-5,82,11,2,'#8a5a44');rr(-41,-5,82,8,2,'#c58a53');el(-34,-1,1.800,1.800,INK);el(34,-1,1.800,1.800,INK);g.restore()}barrier(-92,4);cone(58,5);cone(88,5,.9);barrier(0,11,78);rr(118,-14,46,16,3,'#dba46a');rr(124,-26,34,13,3,'#c58a53')},
site(){/* a crane with a pencil on the hook, half a brick wall and bare rafters */
  rr(66,-236,9,226,2,'#e0a02c');for(let y=-228;y<-20;y+=16)pa(`M67 ${y}l7 14M74 ${y}l-7 14`,0,'#a86f12',1.600);rr(-84,-246,196,9,2,'#ffc94a');for(let x=-80;x<104;x+=16)pa(`M${x}-238l8-7l8 7`,0,'#a86f12',1.600);pa('M70-262L-70-244M70-262L108-244',0,INK,2);rr(65,-264,11,20,2,'#e0a02c');rr(92,-240,20,16,3,INK);
  pa('M-52-238V-214',0,INK,2.500);g.save();g.translate(-52,-206);g.rotate(.12);rr(-34,-7,54,14,2,'#ffc94a');rr(-34,-2.500,54,5,0,'#e0a02c');rr(-44,-7,11,14,4,'#ff8f9c');rr(-35,-7,5,14,0,'#c3cad8');poly('#f6d9ae',20,-7,20,7,34,0);poly(INK,29,-2.600,29,2.600,34,0);pa('M-20-7L4-20L14-7',0,INK,2);g.restore();
  for(const x of[-96,-48,0,48,96])pa(`M${x}-96L${x*.5}-172`,0,'#c58a53',7);pa('M-110-96H110M-52-172H52M-78-134H78',0,'#dba46a',8);pa('M-110-96L-52-172M110-96L52-172',0,'#a9653d',7);
  const tops=[[-116,-66,96],[-66,-22,84],[22,70,72],[70,116,48]];for(const[a,b,h]of tops){rr(a,-h,b-a,h,1,WC);clip(`M${a} 0h${b-a}v${-h}h${a-b}z`,()=>{for(let y=0,k=0;y<h;y+=11,k++)for(let x=-130+(k%2?11:0);x<130;x+=22){g.strokeStyle='rgb(255 240 220/.55)';g.lineWidth=2;g.strokeRect(x,-y-11,22,11);if(rnd()<.2)rr(x+1,-y-10,20,9,0,'rgb(120 40 20/.18)')}})}rr(-118,-12,236,13,3,'#b9b3c0');
  rr(-29,-86,58,86,3,'#c58a53');rr(-22,-79,44,79,2,'#4a2f45');pa('M-29-88H29',0,'#a9653d',8);
  scaf(-122,-74,132,3);rr(76,-66,34,9,2,'#c9553b');rr(82,-75,22,9,2,'#dd7355');for(const[a,b]of[[.36,-54],[-.3,-34]]){g.save();g.translate(0,b);g.rotate(a);rr(-33,-5,66,11,2,'#a9653d');rr(-33,-5,66,8,2,'#dba46a');el(-27,-1,1.800,1.800,INK);el(27,-1,1.800,1.800,INK);g.restore()}barrier(86,5,58);cone(-56,5);cone(52,5,.85);barrier(0,11,74);plaque(SIGN,-112)},
board(){for(const x of[-92,76]){rr(x,-150,16,154,4,shade(DC,-.25));rr(x,-150,6,154,3,DC);rr(x-7,-5,30,10,5,shade(DC,-.45))}
  rr(-112,-156,224,122,8,shade(DC,-.2));rr(-112,-158,224,120,8,DC);rr(-101,-147,202,98,4,WC);g.fillStyle='rgb(10 30 40/.2)';g.fillRect(-101,-147,202,9);
  const note=(x,y,w,h,a,c,p)=>{g.save();g.translate(x,y);g.rotate(a);rr(-w/2+2,4,w,h,2,'rgb(10 30 40/.3)');rr(-w/2,0,w,h,2,c);p&&p();el(0,3,3.600,3.600,'#c43d2d');g.restore()},ln=(w,n,c='#c9b28c')=>{for(let i=0;i<n;i++)rr(-w/2,13+i*8,i==n-1?w*.6:w,3,1.500,c)};
  note(-68,-138,48,58,-.06,'#fffdf6',()=>{rr(-19,8,38,36,1,'#9fd8ea');poly('#fff',-19,44,-4,18,10,44);poly('#5eb35f',-19,44,10,30,19,44);rr(-1,37,10,7,3,'#c4302f');el(4,33,5.500,5.500,'#f2b98b');el(4,29,6.500,3.500,'#4a2f30')});
  note(-1,-141,64,78,.03,'#fff3d6',()=>ln(48,7));note(68,-138,48,34,.07,'#ffc94a',()=>ln(32,2,'#b9760f'));note(66,-94,46,36,-.05,'#ff9d8f',()=>{pa('M-14 13L0 24L14 13M-14 13H14V28H-14Z',0,'#8d2a1f',2.500)});
  poly(shade(RC,-.3),-134,-150,0,-206,134,-150,134,-140,0,-194,-134,-140);const t='M-134-152L0-212L134-152L122-146L0-198L-122-146Z';pa(t,RC);poly(shade(RC,-.18),-104,-160,0,-206,104,-160,104,-158,-104,-158);poly(shade(DC,.1),-92,-158,0,-198,92,-158);
  for(const x of[-122,122]){pa(`M${x}-146v12`,0,INK,3);rr(x-7,-134,14,18,4,'#ffe9a0');rr(x-9,-137,18,5,2,INK);rr(x-8,-118,16,4,2,INK)}plaque(SIGN,-168)},
about(){pa('M58-190h34v-62h-34z','#c98363');rr(53,-262,44,14,4,'#a9664c');wall(232,112,WC);
  const r='M-148-92C-126-134-112-214-62-224L62-224C112-214 126-134 148-92Q0-72-148-92Z';
  pa(r,RC);clip(r,()=>{tiles(-150,150,-222,-70,RC,shade(RC,.2));poly('rgb(110 20 60/.18)',70,-230,150,-230,160,-60,96,-60);poly('rgb(255 255 255/.18)',-150,-230,-48,-230,-86,-60,-160,-60)});
  pa('M-148-92Q0-72 148-92',0,shade(RC,-.35),7);door(0,50,76,DC,25);win(-92,-72,40,40);win(52,-72,40,40);box(-96,-28,48);box(48,-28,48);plaque(SIGN,-122)},
works(){for(let i=0;i<3;i++){const x=-168+i*112;poly('#a9dcef',x,-128,x+26,-206,x+26,-256,x,-178);poly('#dff5fb',x+5,-140,x+15,-170,x+15,-218,x+5,-190);poly(RC,x+26,-206,x+112,-128,x+112,-178,x+26,-256);for(let k=1;k<5;k++)poly('rgb(20 20 90/.16)',x+26+k*17,-206+k*15.4,x+29+k*17,-203+k*15.4,x+29+k*17,-253+k*15.4,x+26+k*17,-256+k*15.4)}
  wall(336,130,WC);for(let i=0;i<3;i++){const x=-168+i*112;poly(WC,x,-126,x+26,-206,x+112,-126);poly('rgb(70 30 90/.1)',x+60,-126,x+26,-206,x+112,-126);pa(`M${x}-128L${x+26}-206L${x+112}-128`,0,shade(RC,-.35),6)}
  win(-150,-92,74,58);win(76,-92,74,58);door(0,64,80,DC,8);rr(-27,-70,54,26,5,'#a9dcef');plaque(SIGN,-112);rr(-160,-24,34,24,4,'#c58a53');rr(-122,-18,24,18,4,'#dba46a')},
sketches(){poly(shade(RC,-.2),0,-246,-142,-72,-142,-116,0,-292);poly(RC,0,-246,142,-72,142,-116,0,-292);for(let k=1;k<7;k++){poly('rgb(255 255 255/.13)',-k*20,-246+k*24.500,-k*20-4,-241+k*24.500,-k*20-4,-287+k*24.500,-k*20,-292+k*24.500);poly('rgb(30 0 60/.16)',k*20,-246+k*24.500,k*20+4,-241+k*24.500,k*20+4,-287+k*24.500,k*20,-292+k*24.500)}
  poly(WC,-112,0,-112,-106,0,-240,112,-106,112,0);poly('rgb(70 30 90/.12)',80,0,80,-140,112,-104,112,0);
  for(const[x,y,r,c]of[[-88,-54,11,'#ffc94a'],[-72,-36,6,'#ffc94a'],[90,-88,10,'#ff8fa3'],[78,-70,5,'#ff8fa3'],[-90,-20,8,'#34b3a0'],[92,-26,12,'#5aa9e6']]){el(x,y,r,r,c);rr(x-2.500,y,5,r*2.2,3,c)}
  pa('M-142-72L0-246L142-72',0,shade(RC,-.4),11);const w='M-34-128V-164A34 34 0 0 1 34-164V-128Z';pa(w,0,'#fffaf0',10);clip(w,()=>{['#ff8fa3','#ffc94a','#5aa9e6','#34b3a0'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(-34+(i%2)*34,-200+(i>1)*36,34,36)})});pa('M0-198V-128M-34-164H34',0,'#fffaf0',4);
  door(0,50,74,DC,10);win(-90,-84,30,34,6);win(60,-84,30,34,6);plaque(SIGN,-104)},
contact(){pa('M-80-180v-76',0,'#8a6a55',6);pa('M-78-254q18-10 34 0t30 0v32q-16 8-32 0t-32 0z','#f2604d');wall(262,116,WC);
  const r='M-150-98L-104-196L104-196L150-98Z';pa(r,RC);clip(r,()=>{tiles(-150,150,-196,-90,shade(RC,.08),shade(RC,.28));poly('rgb(120 50 20/.2)',70,-200,150,-200,160,-90,104,-90)});pa('M-150-98H150',0,shade(RC,-.3),8);
  el(0,-168,23,23,'#8a5a12');el(0,-168,18,18,'#fffaf0');pa('M0-168V-180M0-168L8-163',0,INK,3);
  door(0,48,72,DC,8);win(-108,-66,60,38);win(54,-66,44,38);for(let i=0;i<8;i++)rr(-118+i*10,-84,10,22,[0,0,5,5],i%2?'#fff':'#f2604d');plaque(SIGN,-118);
  rr(112,-52,30,40,[15,15,3,3],'#2c8f8a');rr(117,-38,20,5,2,INK);rr(123,-12,8,14,2,'#6b4b3a')},
journey(){const t='M-60 0L-40-296H40L60 0Z';pa(t,WC);clip(t,()=>{for(const y of[-268,-172,-76])pa(`M-70 ${y}Q0 ${y+16} 70 ${y}V${y+46}Q0 ${y+62}-70 ${y+46}Z`,RC);poly('rgb(60 20 80/.18)',18,-300,60,-300,70,10,26,10);poly('rgb(255 255 255/.35)',-40,-300,-30,-300,-44,10,-62,10)});
  rr(-52,-306,104,13,5,INK);for(let x=-46;x<50;x+=15)rr(x,-326,4,22,1,INK);rr(-50,-330,100,5,2,INK);rr(-27,-356,54,52,5,'#ffe58a');pa('M-9-356v52M9-356v52',0,INK,4);pa('M-36-354Q-30-392 0-396Q30-392 36-354Z',RC);el(0,-399,6,6,INK);
  for(const y of[-226,-134]){rr(-10,y,20,28,10,'#fffaf0');rr(-6,y+4,12,20,6,'#7fc4dc')}
  poly('#3f5fa8',-52,-68,-38,-96,38,-96,52,-68);rr(-42,-70,84,70,3,WC);door(0,42,58,DC,21);plaque(SIGN,-84)}
};

/* ---------- plants and props ---------- */
const blob=(cs,a,b,c)=>{for(const[x,y,r]of cs)el(x+3,y+5,r,r,a);for(const[x,y,r]of cs)el(x-1,y-2,r*.93,r*.93,b);for(const[x,y,r]of cs)el(x-r*.28,y-r*.36,r*.5,r*.42,c)};
const tree=(a,b,c,dots)=>sprite(130,160,65,142,()=>{pa('M-9 0Q-5-22-8-46H8Q5-22 11 0Q0 6-9 0Z','#8a5a44');pa('M3 2Q4-20 5-46H8Q5-22 11 0Z','#6d4437');blob([[-26,-58,27],[27,-60,28],[0,-50,28],[-14,-88,28],[17,-92,27],[0,-108,21]],a,b,c);if(dots)for(let i=0;i<22;i++)el(-42+rnd()*84,-118+rnd()*80,3,3,dots)});
const pine=(C='#2f7a5c')=>sprite(120,170,60,155,()=>{rr(-7,-26,14,28,4,'#7a4e3c');[[50,-18,-66],[40,-54,-102],[28,-90,-138]].forEach(([w,y,t])=>{pa(`M${-w} ${y}Q${-w*.3} ${y-14} 0 ${t}Q${w*.3} ${y-14} ${w} ${y}Q0 ${y+18} ${-w} ${y}Z`,C);pa(`M${-w} ${y}Q${-w*.3} ${y-14} 0 ${t}Q${-w*.1} ${y-10} ${-w*.1} ${y+8}Z`,shade(C,.16))})});
let SP={};
// Trees that use a picture from trees/, with their height on the island. The drawn tree stands in if the picture cannot load, or if a tree is recoloured in build mode.
const TART={pine:{src:'trees/pine.webp',h:150},green:{src:'trees/round.webp',h:150},gold:{src:'trees/orange.webp',h:150},bench:{src:'things/bench.webp',h:46,foot:3},lamp:{src:'things/lamp.webp',h:152,foot:3},crystal:{src:'things/crystal.webp',h:132,foot:0},pond:{src:'things/pond.webp',h:140,foot:0},boat:{src:'things/boat.webp',h:205,foot:38,dip:26},bridge:{src:'things/bridge.webp',h:232,foot:0,dip:7},
  hog:{src:'characters/fox.webp',h:90,foot:3,views:4},duck:{src:'characters/rabbit.webp',h:90,foot:3,views:4},frog:{src:'characters/bear.webp',h:90,foot:3,views:4}};
/* dip fades out the bottom of a picture that sits in water. A picture with views holds the front, back, left and right side by side, in the order of the walking directions */
const treeArt=({img:m,h,foot=5,views:n=1,dip})=>{const W=m.naturalWidth/n,H=m.naturalHeight,w=h*W/H,v=Array.from({length:n},(_,i)=>sprite(w,h,w/2,h-foot,()=>{g.drawImage(m,i*W,0,W,H,-w/2,foot-h,w,h);if(dip){const f=g.createLinearGradient(0,foot-dip,0,foot-dip*.35);f.addColorStop(0,'rgb(0 0 0/0)');f.addColorStop(1,'#000');g.globalCompositeOperation='destination-out';g.fillStyle=f;g.fillRect(-w/2,foot-dip,w,dip);g.globalCompositeOperation='source-over'}},H/h));return Object.assign(v[0],{v})};
const treesReady=Promise.all(Object.entries(TART).map(([k,a])=>new Promise(ok=>{const m=new Image();m.onload=()=>{a.img=m;SP[k]=treeArt(a);for(const e of ents)if(e.id==k&&!e.c)e.s=SP[k];ok()};m.onerror=()=>ok();m.src=a.src})));
const bush=(C='#62b862')=>sprite(80,60,40,48,()=>{blob([[-17,-12,16],[17,-12,16],[0,-22,18]],shade(C,-.28),C,shade(C,.3));for(const[x,y]of[[-18,-16],[4,-28],[18,-10],[-2,-8]])el(x,y,4,4,'#fff')});
const buildSprites=()=>{
  SP.green=tree('#3f8f55','#5eb35f','#8bd070');SP.pink=tree('#d9688f','#f695b0','#ffc4d2','#fff0f3');SP.gold=tree('#c84a05','#f27a0c','#ffa52e');SP.pine=pine();
  SP.lamp=sprite(68,150,34,139,()=>{g.scale(1.35,1.35);rr(-10,-6,20,8,4,INK);rr(-3,-76,6,74,2,INK);rr(-11,-98,22,24,6,'#ffe9a0');rr(-14,-101,28,6,3,INK);rr(-13,-77,26,5,2,INK)});
  SP.bench=sprite(100,60,50,50,()=>{rr(-38,-14,7,16,2,INK);rr(31,-14,7,16,2,INK);rr(-44,-40,88,9,4,'#c57f4a');rr(-44,-29,88,8,4,'#b36f3f');rr(-46,-19,92,10,4,'#dc9a5e')});
  SP.crystal=sprite(68,132,34,132,()=>{pa('M0-132L34-67L0 0L-34-67Z','#2f7ff0');pa('M0-132L-10-72L0 0L-34-67Z','#6fd8f7')});
  SP.pond=sprite(236,146,118,143,()=>{const px=0,py=-70,[,,rx,ry]=POND;el(px,py+2,rx+12,ry+11,'#caa36a');for(let i=0;i<26;i++){const a=i/26*TAU;el(px+Math.cos(a)*(rx+7),py+Math.sin(a)*(ry+7),9+rnd()*5,7+rnd()*3,rnd()<.5?'#b7b3bf':'#d2ced6')}el(px,py,rx,ry,'#2b8f9e');el(px,py+7,rx-5,ry-8,'#4cbcc0');for(const[a,b]of[[-45,12],[-20,-20],[38,18],[55,-10]]){el(px+a,py+b,14,8,'#5cae57');poly('#4cbcc0',px+a,py+b,px+a+16,py+b-5,px+a+16,py+b+4);if(a>0){el(px+a-2,py+b-5,5,5,'#ff9db4');el(px+a-2,py+b-6,2,2,'#ffe58a')}}});
  SP.bush=bush();
  SP.fence=sprite(56,44,28,38,()=>{rr(-28,-26,56,6,3,'#fff6e3');rr(-28,-13,56,6,3,'#f0dfc0');for(const x of[-22,-4,14])pa(`M${x}-33l5-5l5 5v33h-10z`,'#fffaf0')});
  SP.boat=sprite(170,130,85,92,()=>{pa('M0-14V-86',0,'#8a5a44',6);pa('M6-84Q50-56 54-24H6Z','#fff6e3');pa('M6-46Q30-44 48-44Q54-34 54-24H6Z','#f2604d');pa('M-6-76L-34-24H-6Z','#ffe1a0');pa('M-68-20H68Q56 18 34 20H-38Q-58 14-68-20Z','#c2503f');pa('M-68-20H68L64-8H-65Z','#fff6e3')});
  // pictures that have loaded replace the drawings above
  SP.bridge=sprite(110,210,55,205,()=>{for(let y=-178;y<-16;y+=54){rr(-48,y,12,40,4,'#6b4436');rr(36,y,12,40,4,'#6b4436')}for(let y=-200,i=0;y<-16;y+=13,i++)rr(-44,y,88,11,3,i*7%5<2?'#c98c57':'#d99d66')});
  for(const k in TART)if(TART[k].img)SP[k]=treeArt(TART[k])};

/* ---------- people ---------- */
const LOOK={sk:'#d79a72',hair:'#4a2b3f',coat:'#f5ecd9',leg:'#4668ad',hat:'#c43d2d',hs:'bob',ht:'beret'};
const helmet=side=>{pa('M-18-56Q-18-78 0-78Q18-78 18-56Z','#ffc94a');pa('M4-77Q17-74 18-56H9Q11-68 4-77Z','#e0a02c');rr(-3,-80,6,22,3,'#ffe08a');rr(side?-18:-22,-59,side?42:44,6,3,'#e0a02c')};
const player=(x,y,dir,ph,mv,scarf,K)=>{K={...LOOK,...K};g.save();g.translate(x,y);soft(3,1,27,10,.42);if(dir==2)g.scale(-1,1);const sw=mv?Math.sin(ph):0,b=mv?Math.abs(Math.cos(ph))*3:0,side=dir>1;
  const sk=K.sk,hair=K.hair,coat=K.coat,cs=shade(K.coat,-.13),lg=K.leg,ld=shade(K.leg,-.22);if(K.hs=='long'&&dir!=1)rr(side?-19:-20,-52,side?20:40,36,10,shade(hair,-.15));
  if(side){rr(-5+sw*7,-13,9,14,4,ld);rr(-5-sw*7,-13,9,14,4,lg)}else{rr(-11,-13-Math.max(0,sw)*5,10,14,4,lg);rr(1,-13-Math.max(0,-sw)*5,10,14,4,ld)}
  g.translate(0,-b);
  if(!side){el(-15,-21+sw*4,5,8,cs);el(15,-21-sw*4,5,8,cs);el(-15,-14+sw*4,4,4,sk);el(15,-14-sw*4,4,4,sk)}
  pa('M-11-34Q0-39 11-34L15-10Q0-4-15-10Z',coat);pa('M4-36L11-34L15-10Q10-7 6-7Z',cs);
  if(dir!=1){pa('M-9-34L12-14',0,'#a9653d',3);rr(side?2:7,-19,12,11,3,'#a9653d')}else pa('M9-34L-12-14',0,'#a9653d',3);
  if(side){el(0-sw*7,-20,5,8,cs);el(1-sw*9,-13,4,4,sk)}
  // head
  if(dir==1){el(0,-50,19,18,hair);el(0,-43,18,12,K.hs=='short'?sk:hair)}else{el(side?-3:0,-48,K.hs=='short'?17.500:19.500,K.hs=='short'?16:19,hair);el(side?4:0,-46,side?15:16,14.500,sk);
    if(side){pa('M-10-52Q4-50 16-56Q12-68-4-66Z',hair);el(11,-46,2.3,3.4,INK);el(7,-40,3.500,2.2,'#e87f72')}else{pa('M-17-48Q-14-54-4-55Q10-55 17-48Q18-68 0-67Q-18-68-17-48Z',hair);el(-6.500,-45,2.4,3.500,INK);el(6.500,-45,2.4,3.500,INK);el(-11,-39.500,3.500,2.2,'#e87f72');el(11,-39.500,3.500,2.2,'#e87f72');pa('M-3-39.500Q0-37 3-39.500',0,INK,1.8)}}
  if(K.hs=='curly')for(const[a,b]of dir==1?[[-17,-46],[17,-46],[-15,-58],[15,-58],[0,-64],[-8,-40],[8,-40]]:[[-18,-44],[side?-15:18,side?-54:-44],[-15,-57],[14,-59],[0,-64]])el(a,b,7,7,hair);
  if(K.hs=='bun')el(side?-14:0,side?-64:-69,8,8,hair);if(K.hs=='long'&&dir==1)rr(-19,-52,38,36,10,hair);
  const hc=K.hat,hl=shade(K.hat,.2);
  if(K.ht=='beret'){el(side?-2:0,-62,19,8.500,hc);el(side?-5:-4,-65,13,5,hl);rr(side?-3:-1.500,-74,3,6,1.500,hc)}
  else if(K.ht=='beanie'){pa('M-18-56Q-17-76 0-76Q17-76 18-56Z',hc);rr(-19,-60,38,8,4,hl);el(0,-77,5,5,hl)}
  else if(K.ht=='straw'){el(0,-58,29,8,hc);pa('M-15-60Q-14-77 0-77Q14-77 15-60Z',hl);pa('M-15-61Q0-56 15-61',0,shade(hc,-.4),4)}
  else if(K.ht=='helmet')helmet(side);
  else if(K.ht=='cap'){pa('M-17-57Q-16-74 0-74Q16-74 17-57Z',hc);if(dir!=1)rr(side?6:-14,-60,side?20:28,5,2.500,shade(hc,-.25))}
  // scarf
  let sc=scarf;if(scarf=='rainbow'){sc=g.createLinearGradient(-14,0,14,0);['#f2604d','#ffc94a','#34b3a0','#3f7fd6','#8d5fc9'].forEach((c,i)=>sc.addColorStop(i/4,c))}
  rr(-13,-36,26,8,4,sc);if(dir==1)rr(-3,-32,8,17+sw*2,3,sc);else if(side)pa(`M-10-35Q-20-32-${mv?26:17} ${mv?-28+sw*3:-18}L-${mv?22:10} ${mv?-21+sw*3:-17}Q-14-27-6-29Z`,sc);else rr(5,-32,8,14,3,sc);
  g.restore()};
const critter={
  duck(t){el(-7,-1,5,3,'#f28a1d');el(7,-1,5,3,'#f28a1d');el(0,-19,18,18,'#fff');el(6,-16,12,13,'#e9e4f0');el(-15,-19,5,10,'#e9e4f0');el(15,-19,5,10,'#dcd5e6');el(0,-42,14,14,'#fff');el(0,-37,9,4.500,'#f6a02c');el(0,-35.500,7,2,'#d47a10');el(-6,-44,2,3,INK);el(6,-44,2,3,INK);rr(-14,-59,28,10,5,'#3f7fd6');rr(-16,-51,32,4,2,'#24509b');rr(-3,-57,6,5,1,'#ffd76f');pa('M-14-30L14-10',0,'#a9653d',4);rr(8,-16,17,14,3,'#c57f4a')},
  hog(t){for(let i=0;i<13;i++){const a=Math.PI*(.95+i/12*1.1);poly('#6b4436',Math.cos(a-.15)*22,-27+Math.sin(a-.15)*23,Math.cos(a)*32,-27+Math.sin(a)*33,Math.cos(a+.15)*22,-27+Math.sin(a+.15)*23)}el(0,-26,25,26,'#7d5241');el(-8,-1,5,4,'#caa07c');el(8,-1,5,4,'#caa07c');el(0,-14,16,14,'#f1d2ab');el(0,-33,17,14,'#f7dfbd');el(-7,-35,2.2,3,INK);el(7,-35,2.2,3,INK);el(0,-30,4,3,INK);el(-12,-29,3.500,2,'#f2a08a');el(12,-29,3.500,2,'#f2a08a');rr(-12,-22,24,17,5,'#e5503f');rr(-8,-14,16,7,3,'#c43d2d')},
  frog(t){el(-15,-2,10,5,'#4f9e4c');el(15,-2,10,5,'#4f9e4c');el(0,-15,19,16,'#6dbd5b');el(0,-10,12,10,'#d9efae');el(0,-34,20,14,'#6dbd5b');el(-11,-46,8,8,'#6dbd5b');el(11,-46,8,8,'#6dbd5b');el(-11,-47,5,5,'#fff');el(11,-47,5,5,'#fff');el(-10,-46,2.500,3.200,INK);el(12,-46,2.500,3.200,INK);pa('M-11-31Q0-23 11-31',0,'#2f6b35',2.500);pa('M-30-62Q0-86 30-62Q0-56-30-62Z','#ffc94a');pa('M-14-66Q0-90 14-66Z','#ffd97a')}
};

/* ---------- world ---------- */
const X0=-300,Y0=-150,W=2700,H=1950,C=15,GW=W/C,GH=H/C;
const edge=k=>{const p=new Path2D();for(let i=0;i<=120;i++){const a=i/120*TAU,r=1+.05*Math.sin(a*3+1)+.035*Math.sin(a*5+2.2)+.02*Math.sin(a*9);p.lineTo(1050+Math.cos(a)*(1100*r-k),770+Math.sin(a)*(730*r-k))}p.closePath();return p};
const shore=edge(0),wet=edge(16),inner=edge(76),grass=edge(84);
/* ---------- soft shoreline ---------- */
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const ramp=(stops,v)=>{for(let i=1;i<stops.length;i++)if(v<=stops[i][0]){const[a,c]=stops[i-1],[b,d]=stops[i];return mix(c,d,(v-a)/(b-a))}return stops[stops.length-1][1]};
const DEEP='#218c99',SEA=[[0,'#c9f3e6'],[22,'#a5e8dc'],[70,'#6fd0cb'],[150,'#44b3b7'],[270,'#2c9ca6'],[400,DEEP]],SAND=[[0,'#c79a63'],[16,'#d6ad72'],[34,'#ebc784'],[56,'#f6dba0'],[90,'#fdeec9']];
const SX=-800,SY=-650,SW=3700,SH=2900;let seaPic=null;
function paintSea(){const c=document.createElement('canvas'),k=.4,o=g;c.width=SW*k;c.height=SH*k;g=c.getContext('2d');g.scale(k,k);g.translate(-SX,-SY);g.fillStyle=DEEP;g.fillRect(SX,SY,SW,SH);g.lineJoin='round';for(let d=396;d>0;d-=4){g.strokeStyle=ramp(SEA,d);g.lineWidth=d*2;g.stroke(shore)}g.fillStyle=SEA[0][1];g.fill(shore);g=o;seaPic=c}
let roads=[];const ROAD0=['M1050 760Q850 800 790 680T630 580','M1050 760V510','M1050 760Q1240 800 1330 700T1475 590','M1050 760Q1130 1080 1350 1090T1640 1030','M1050 760Q960 1010 800 1070T620 1045','M1050 760Q1030 1000 1050 1490'];
/* a neighbour's picture once it has loaded, the drawn animal until then */
const crit=(k,d=0)=>TART[k]?.img?()=>put(SP[k].v[d],0,0):critter[k];
/* neighbours look at the camera until you come close, then turn towards you */
const facing=n=>{const x=P.x-n.x,y=P.y-n.y;return building||Math.hypot(x,y)>120?0:Math.abs(x)>Math.abs(y)*.7?(x<0?2:3):y<0?1:0};
const NPC0=[
  {k:'hog',n:'Bramble',x:870,y:655,v:190,l:['Oh, a visitor! Welcome to '+ME.name.split(' ')[0]+"'s island.",'Every house here is a part of the portfolio. Walk up to a door and it opens.','Someone knocked over the pigment jars, too. Six of them. If you find one, it dyes your scarf.']},
  {k:'duck',n:'Pim',x:790,y:1150,v:300,l:['Post! Well, no post. But there could be.','Write a card in the post office behind me and I will look very busy about it.','I dropped something shiny at the end of the pier this morning.']},
  {k:'frog',n:'Olive',x:1472,y:980,v:130,l:['Shh. The pond is thinking.','That round tree behind the About me board, on the left, rattles when you shake it. Trees should not rattle.','The board outside the museum is for drawing. Go on, leave a doodle.']}];
const DYE=[['Coral','#f2604d',1050,1605],['Marigold','#ffb52e',470,690],['Teal','#1fa593',1220,195],['Blueberry','#3f7fd6',1185,1300],['Violet','#8d5fc9',1790,820],['Rose','#f0719a',0,0]];
const TREES=[['green',800,440],['green',430,430,1],['pine',540,370],['pine',830,300],['pine',760,330],['pine',1290,310],['pine',1370,360],['gold',1240,420],['green',1850,620],['gold',1690,730],['green',420,860],['gold',360,770],['pine',560,1200],['green',830,1000],['green',1190,1180],['pine',1500,1190],['pine',1430,1230],['green',1780,1000],['pine',330,650],['pine',960,215],['pine',1130,205],['pine',420,330],['pine',640,240],['green',330,520],['pine',250,560],['green',150,800],['green',540,1275],['gold',710,1330],['gold',1530,1330],['pine',1500,1262],['green',1925,870],['pine',1870,1070],['pine',1800,430],['pine',1500,245]];
const LAMPS=[[938,648],[1162,648],[1000,1090],[1560,1040]];
const BENCH=[[1236,636],[1350,884],[250,820],[1850,945]];
const BUSH=[];
const FENCE=[];for(let x=490;x<=560;x+=56)FENCE.push([x-10,640]);for(let x=700;x<=720;x+=56)FENCE.push([x,655]);
const POND=[1350,960,92,52],CRYSTAL=[1050,760],BOAT=[1240,1602],BRIDGE=[1050,1646];
const block=new Uint8Array(GW*GH),surf=new Uint8Array(GW*GH);
let ents=[],terrain,NPC=[],LIGHT=[];const base=new Uint8Array(GW*GH);
/* ---------- the editable island: saved inside the page in #world ---------- */
const HD={site:['#e58a2e','#d98a63','#8a5a44'],worksite:['#3f7fd6','#e9eef7','#f2a93b'],board:['#f2604d','#1f7a74','#b9713f'],about:['#f2604d','#fff0d2','#2c8f8a'],works:['#3f7fd6','#e9eef7','#f2a93b'],sketches:['#8d5fc9','#fff3e6','#f2604d'],contact:['#eda71f','#fdf3e0','#3f7fd6'],journey:['#e5503f','#fff8ec','#2c8f8a']};
const HW={site:236,worksite:352,board:206,about:232,works:336,sketches:224,contact:290,journey:110},HH={site:214,worksite:262,board:216,about:270,works:260,sketches:295,contact:255,journey:400};
const P0=JSON.parse(JSON.stringify(PLACES));
const freshWorld=()=>{const it=[];const put=(a,l)=>l.forEach(([x,y])=>it.push({a,x,y}));TREES.forEach(([a,x,y,q])=>it.push(q?{a,x,y,rose:1}:{a,x,y}));put('lamp',LAMPS);put('bench',BENCH);put('bush',BUSH);put('fence',FENCE);
  const hs={};for(const k in P0){const sh={about:'board',works:'worksite',articles:'site'}[k]||k,[r,w,d]=HD[sh];hs[k]={x:P0[k].x,y:P0[k].y,n:P0[k].n,shape:sh,r,w,d}}return{art:{},items:it,npcs:NPC0.map(n=>({k:n.k,n:n.n,x:n.x,y:n.y,l:n.l})),houses:hs,me:{}}};
let world=(()=>{try{const w=JSON.parse($('world').textContent);if(w&&w.items)return w}catch{}return freshWorld()})();
const TREEK=['green','pink','gold','pine'],THINGS=['bush','lamp','bench','fence'];
const cache=new Map(),memo=(k,f)=>{if(!cache.has(k)){if(cache.size>60)cache.delete(cache.keys().next().value);cache.set(k,f())}return cache.get(k)};
// Buildings that use a picture from buildings/ in place of the drawn one: w is the width on the island, dx and dy slide it so the door meets the path,
// sign is the height of the name sign, and glow lists its lights at night.
// The drawn building stands in until the picture loads, or if it cannot.
const HART={worksite:{src:'buildings/works.webp',w:378,dx:6,dy:12,sign:-129,glow:[[-91,-77],[83,-85],[0,-72]]},
  sketches:{src:'buildings/museum.webp',w:310,dx:-8,dy:6,sign:-110,glow:[[-55,-62],[55,-62],[0,-160],[-125,-46],[112,-54]]},
  journey:{src:'buildings/journey.webp',w:147,dx:1,dy:8,sign:-105,lamp:-348,glow:[[1,-229],[1,-140],[1,-348,130]]},
  contact:{src:'buildings/contact.webp',w:230,dx:0,dy:5,sign:-95,glow:[[-59,-70],[59,-70],[0,-188],[0,-48]]},
  board:{src:'buildings/about.webp',w:250,dx:0,dy:6,sign:-151,glow:[[-113,-104],[113,-104]]}};
const hartReady=Promise.all(Object.entries(HART).map(([k,a])=>new Promise(ok=>{const m=new Image();m.onload=()=>{a.h=a.w*m.naturalHeight/m.naturalWidth;a.img=m;HH[k]=a.h;HW[k]=a.w-20;GLOWS[k]=a.glow;for(const e of ents)if(e.house==k){const q=world.houses[e.ref.i]||world.items[e.ref.i];e.s=houseSp(k,q.r,q.w,q.d,q.n);e.bh=a.h}ok()};m.onerror=()=>ok();m.src=a.src})));
const houseSp=(k,r0,w0,d0,n)=>memo(['h',k,r0,w0,d0,n,HART[k]?.img?1:0].join(),()=>{const a=HART[k];if(a?.img)return sprite(a.w+40,a.h+20,a.w/2+20,a.h+4,()=>{g.imageSmoothingQuality='high';g.drawImage(a.img,a.dx-a.w/2,a.dy-a.h,a.w,a.h);plaque(n,a.sign)},2.5);seed=7;RC=hexOk(r0)?r0:HD[k][0];WC=hexOk(w0)?w0:HD[k][1];DC=hexOk(d0)?d0:HD[k][2];SIGN=n;return sprite(400,430,200,412,HOUSE[k])});
const plantSp=(a,c)=>!hexOk(c)?SP[a]:memo(a+c,()=>{seed=11;return a=='pine'?pine(c):a=='bush'?bush(c):tree(shade(c,-.28),c,shade(c,.3),a=='pink'?shade(c,.7):0)});
const IMG={};const loadArt=id=>new Promise(ok=>{const a=world.art[id];if(!a||!/^data:image\/(png|webp|jpeg);base64,/.test(a.src))return ok();if(IMG[id])return ok();const m=new Image();m.onload=()=>{IMG[id]=m;ok()};m.onerror=()=>ok();m.src=a.src});
const artSp=(id,h)=>{const m=IMG[id];if(!m)return{c:document.createElement('canvas'),w:1,h:1,ox:0,oy:1,none:1};const w=h*m.width/m.height;return{c:m,w,h,ox:w/2,oy:h}};
const AH={char:78,house:250,thing:130};
const voice=n=>{let q=0;for(const c of n||'')q=(q*31+c.charCodeAt(0))%997;return 130+q%190};
function road(k){const{x,y}=PLACES[k],dx=x-1050,s=dx<0?-1:1,b=y+80,up=`V${y-(world.houses[k].shape=='board'?34:8)}`;
  /* every path finishes with a straight run, centred on the door */
  if(y>1180&&Math.abs(dx)>150)return`M1050 ${y+72}L${x-s*64} ${y+72}Q${x} ${y+72} ${x} ${y+22}${up}`;
  if(y<=680)return Math.abs(dx)<60?`M1050 760Q${x} 740 ${x} ${y+60}${up}`:`M1050 760C${1050+dx*.4} 800 ${x} ${y+80+(680-y)*1.1} ${x} ${y+76}${up}`;
  const turn=`L${x-s*70} ${b}Q${x} ${b} ${x} ${b-50}${up}`,q=x-s*230;
  return Math.abs(dx)<330?`M1050 760Q${q} ${760+(b-760)*.3} ${q} ${b-60}Q${q} ${b} ${q+s*60} ${b}${turn}`:`M1050 760C${1050+dx*.15} ${760+(b-760)*.7} ${1050+dx*.35} ${b} ${1050+dx*.65} ${b}${turn}`}
/* ground: a grass tile of small leaf shapes that repeats without a seam, and paths of loose stones */
const GRASS=['#2c9630','#33a22f','#40ab33','#2fa345','#4db536','#3aa82c'],LEAF=['#8fc62a','#a5cc26','#74bf33'];
const flake=(x,y,r,c)=>{const n=4+(rnd()*2|0),o=rnd()*TAU;g.beginPath();for(let i=0;i<n;i++){const a=o+i/n*TAU,q=r*(.6+rnd()*.55);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.68)}g.closePath();g.fillStyle=c;g.fill()};
const grassTile=()=>{const n=720,c=document.createElement('canvas'),o=g;c.width=c.height=n*1.4;g=c.getContext('2d');g.scale(1.4,1.4);g.fillStyle='#34a030';g.fillRect(0,0,n,n);
  const all=(gap,r,cs,amt)=>{const m=Math.round(n/gap),q=n/m;for(let j=0;j<m;j++)for(let i=0;i<m;i++){if(rnd()>amt)continue;const x=(i+rnd())*q,y=(j+rnd())*q,z=r*(.7+rnd()*.6),k=cs[rnd()*cs.length|0],s0=seed;for(const a of[-n,0,n])for(const b of[-n,0,n])if(x+a>-20&&x+a<n+20&&y+b>-20&&y+b<n+20){seed=s0;flake(x+a,y+b,z,k)}}};
  all(9,7,GRASS,1);all(13,5.500,['#55ba38','#49b23a','#2a9134'],.7);all(27,6.500,LEAF,.8);g=o;return c};
let laid;
const inQuad=(c,f)=>{for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const u=.07+i*.143,v=.12+j*.126,x=(c[0][0]*(1-u)+c[1][0]*u)*(1-v)+(c[3][0]*(1-u)+c[2][0]*u)*v,y=(c[0][1]*(1-u)+c[1][1]*u)*(1-v)+(c[3][1]*(1-u)+c[2][1]*u)*v;if(f((x/4|0)+','+(y/4|0)))return true}return false};
/* one stone from its four corners. It is left out where another stone already lies */
function stone(c,sure){if(!sure&&inQuad(c,k=>laid.has(k)))return false;inQuad(c,k=>{laid.add(k)});c=c.map(([x,y])=>[x+rnd()*2.4-1.2,y+rnd()*2.4-1.2]);
  const path=(d,e=0)=>{const mx=c.reduce((a,q)=>a+q[0],0)/4,my=c.reduce((a,q)=>a+q[1],0)/4,k=c.map(([x,y])=>{const l=Math.hypot(x-mx,y-my)||1;return[x+(x-mx)/l*e,y+(y-my)/l*e+d]});g.beginPath();for(let i=0;i<4;i++){const p=k[i],a=k[(i+3)%4],b=k[(i+1)%4],f=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,t=Math.min(6,l*.42)/l;return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};g.lineTo(...f(a));g.quadraticCurveTo(p[0],p[1],...f(b))}g.closePath();return[mx,my]};
  path(5,1.500);g.fillStyle='rgb(18 74 26/.4)';g.fill();path(3.200);g.fillStyle='#94696d';g.fill();path(1.600);g.fillStyle='#b98985';g.fill();const[mx,my]=path(0);g.fillStyle=['#e9bfae','#e4b6a5','#edc6b6'][rnd()*3|0];g.fill();
  g.save();g.clip();const xs=c.map(q=>q[0]),ys=c.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);for(let i=0;i<(x1-x0)*(y1-y0)/55;i++)flake(x0+rnd()*(x1-x0),y0+rnd()*(y1-y0),3+rnd()*3,rnd()<.55?'rgb(250 222 208/.6)':'rgb(208 154 142/.4)');g.restore();
  if(rnd()<.6)el(x0+(x1-x0)*(.25+rnd()*.3),y0+(y1-y0)*(.25+rnd()*.2),1.600,1.300,'#fff7f0');
  if(rnd()<.5){const q=c[rnd()*4|0];for(let i=0;i<1+rnd()*2;i++){const a=rnd()*TAU,x=q[0]+rnd()*6-3,y=q[1]+rnd()*5-2,l=5+rnd()*4;pa(`M${x} ${y}q${Math.cos(a)*l*.5-2} ${Math.sin(a)*l*.5-2} ${Math.cos(a)*l} ${Math.sin(a)*l}q${-Math.cos(a)*l*.5+3} ${-Math.sin(a)*l*.5+2} ${-Math.cos(a)*l} ${-Math.sin(a)*l}Z`,rnd()<.6?'#a9cb22':'#6b9a1c')}}
  return true}
function pave(ds){laid=new Set();const[cx,cy]=[1050,760];
  /* the plaza: rings of stones, with the crystal floating over the middle */
  const keep=seed;for(const[r0,n]of[[51,10],[26,6]])for(let i=0;i<n;i++){const a=(i+.3)/n*TAU,b=a+TAU/n-6.5/(r0+20),f=(t,q)=>[cx+Math.cos(t)*q,cy+Math.sin(t)*q*.66];stone([f(a,r0),f(b,r0),f(b,r0+20),f(a,r0+20)],1)}
  stone([[cx-17,cy-11],[cx+17,cy-11],[cx+17,cy+11],[cx-17,cy+11]],1);seed=keep;
  for(let k=0;k<4;k++){const r0=76+k*25,r1=r0+20,n=13+k*4;for(let i=0;i<n;i++){const a=(i+k*.5)/n*TAU,b=a+TAU/n-6.500/r1,f=(t,q)=>[cx+Math.cos(t)*q,cy+Math.sin(t)*q*.66];stone([f(a,r0),f(b,r0),f(b,r1),f(a,r1)],1)}}
  const out=(x,y)=>((x-cx)/178)**2+((y-cy)/118)**2>1,sv=document.createElementNS('http://www.w3.org/2000/svg','path');
  /* the paths: rows across the way, one long stone, then two of unequal length */
  for(const d of ds){sv.setAttribute('d',d);const L=sv.getTotalLength();let k=0;for(let s=60;s<L-4;s+=22,k++){const p=sv.getPointAtLength(s),q=sv.getPointAtLength(Math.min(L,s+3)),o=sv.getPointAtLength(s-3),l=Math.hypot(q.x-o.x,q.y-o.y)||1,tx=(q.x-o.x)/l,ty=(q.y-o.y)/l;if(!out(p.x,p.y))continue;
    for(const[a,b]of[[[-31,9],[15,31]],[[-29,29]],[[-31,-9],[-3,31]]][k%3]){const f=(u,v)=>[p.x-ty*u+tx*v,p.y+tx*u+ty*v],m=rnd()*3-1.500,lay=(a,b)=>stone([f(a+m,-7.500),f(b+m,-7.500),f(b+m,7.500),f(a+m,7.500)]),c=(a+b)/2;lay(a,b)||b-a>30&&(lay(a,c+6)||lay(c-6,b)||lay(a,c-3)|lay(c+3,b))}}}
  /* small stones where paths meet */
  g.lineWidth=52;for(let i=0;i<5000;i++){const x=300+rnd()*1500,y=430+rnd()*1060,w=5+rnd()*3,h=4.500+rnd()*2;if(roads.some(r=>g.isPointInStroke(r,(x-X0)*1.4,(y-Y0)*1.4)))stone([[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]])}}
function buildWorld(){
  for(const k in PLACES){const q=world.houses[k];Object.assign(PLACES[k],{x:q.x,y:q.y,n:q.n,c:hexOk(q.r)?q.r:P0[k].c})}
  const ways=[ROAD0[5],...Object.keys(PLACES).map(road)];roads=ways.map(d=>new Path2D(d));seed=7;
  const t=document.createElement('canvas');t.width=W*1.4;t.height=H*1.4;g=t.getContext('2d');g.scale(1.4,1.4);g.translate(-X0,-Y0);
  if(!seaPic)paintSea();
  /* the wet edge thins out into the water, then the sand dries and pales towards the grass */
  g.globalAlpha=.17;for(let k=0;k<14;k+=2){g.fillStyle=ramp(SAND,k);g.fill(edge(k))}g.globalAlpha=1;for(let k=14;k<=90;k+=2){g.fillStyle=ramp(SAND,k);g.fill(edge(k))}
  for(let i=0;i<900;i++)el(X0+rnd()*W,Y0+rnd()*H,1.500,1.500,'#e6c27f');
  // tidy: only keep sand specks on land
  g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.fill(shore);g.globalCompositeOperation='source-over';
  g.lineJoin='round';g.save();g.translate(0,3);for(const w of[34,26,18,11,5]){g.strokeStyle='rgb(150 105 50/.07)';g.lineWidth=w;g.stroke(grass)}g.restore();for(const w of[30,23,17,11,6]){g.strokeStyle='rgb(98 182 62/.2)';g.lineWidth=w;g.stroke(grass)}{const q=g.createPattern(grassTile(),'repeat');q.setTransform(new DOMMatrix().scale(1/1.4));g.fillStyle=q;g.fill(grass)}
  g.save();g.clip(grass);for(let i=0;i<72;i++)soft(rnd()*2100,50+rnd()*1450,75+rnd()*135,36+rnd()*60,i%2?.13:.15,i%2?'214 240 90':'12 90 50');
  g.restore();
  g.lineCap='round';for(let i=0;i<340;i++){const a=rnd()*TAU,q=1+.05*Math.sin(a*3+1)+.035*Math.sin(a*5+2.2)+.02*Math.sin(a*9),k=66+rnd()*rnd()*30,x=1050+Math.cos(a)*(1100*q-k),y=770+Math.sin(a)*(730*q-k);pa(`M${x} ${y}q-2-6-6-9M${x+2} ${y}q0-7 0-12M${x+4} ${y}q2-6 7-9`,0,['#4fb336','#8fc62a','#36a032'][i%3],2.400)}
  pave(ways);
  // flowers, shells, garden
  const[px,py,rx,ry]=POND;  g.lineWidth=80;for(let i=0;i<260;i++){const x=rnd()*2100,y=80+rnd()*1380;if(!g.isPointInPath(inner,(x-X0)*1.4,(y-Y0)*1.4)||roads.some(r=>g.isPointInStroke(r,(x-X0)*1.4,(y-Y0)*1.4))||((x-1050)/200)**2+((y-760)/140)**2<1||((x-px)/120)**2+((y-py)/80)**2<1)continue;const c=['#fff','#ffd24f','#ff8fa3','#b99cf0'][i%4];for(let k=0;k<5;k++)el(x+Math.cos(k*1.257)*3.4,y+Math.sin(k*1.257)*3.4,2.600,2.600,c);el(x,y,2.200,2.200,i%4==1?'#fff':'#f6a02c')}
  for(let r=0;r<3;r++){rr(395,700+r*26,86,18,8,'#9a6547');for(let i=0;i<5;i++){el(407+i*16,703+r*26,6,6,'#5eb35f');el(407+i*16,701+r*26,3.500,3.500,['#ff7d4f','#f2604d','#ffd24f'][r])}}
  for(const[x,y]of[[40,1010],[2080,930],[720,1412],[1500,1440],[10,700]]){el(x,y,8,6,'#fff6e8');pa(`M${x-6} ${y}l6-5l6 5M${x} ${y-5}v9`,0,'#e6a68f',1.600)}
  terrain=t;
  // grids
  g.setTransform(1,0,0,1,0,0);const lay=k=>k;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=X0+i*C+7,y=Y0+j*C+7,q=j*GW+i,pier=x>1010&&x<1090&&y>1440&&y<1622;base[q]=pier||g.isPointInPath(wet,x,y)&&!(Math.abs(x-1050)<62&&y>1440&&y<1640)?0:1;g.lineWidth=60;const pl=((x-1050)/170)**2+((y-760)/116)**2<1;surf[q]=pier?3:pl||roads.some(r=>g.isPointInStroke(r,x,y))?1:g.isPointInPath(grass,x,y)?0:2;if(((x-px)/(rx+19))**2+((y-py)/(ry+17))**2<1||((x-CRYSTAL[0])/26)**2+((y-CRYSTAL[1])/13)**2<1)base[q]=1}
  buildEnts()}
let SPOTS=[];
function buildEnts(){
  ents=[];LIGHT=[];block.set(base);
  const solid=(x,y,w,h)=>{for(let b=y;b<=y+h;b+=5)for(let a=x;a<=x+w;a+=5){const i=Math.floor((a-X0)/C),j=Math.floor((b-Y0)/C);if(i>=0&&j>=0&&i<GW&&j<GH)block[j*GW+i]=1}};
  const house=(q,ref)=>{const z=q.s||1,own=q.art&&world.art[q.art],s=own?artSp(q.art,AH.house):houseSp(q.shape,q.r,q.w,q.d,q.n),w=own?s.w*.8:HW[q.shape];ents.push({s,x:q.x,y:q.y,z,f:q.f,house:own?'art':q.shape,bw:own?s.w:HW[q.shape]+50,bh:own?s.h:HH[q.shape],ref});{const dp=q.shape=='board'&&!own?16*z:Math.min(80*z,s.h*z*.5);solid(q.x-w*z/2,q.y-dp,w*z,dp-2)}
    if(!own)for(const[a,b,r]of GLOWS[q.shape])LIGHT.push([q.x+a*z,q.y+b*z,(r||64)*z,!r])};
  for(const k in PLACES)house(world.houses[k],{t:'house',i:k});
  world.items.forEach((q,i)=>{const ref={t:'item',i},z=q.s||1;if(q.a=='house')return house(q,ref);const own=world.art[q.a],s=own?artSp(q.a,AH.thing):plantSp(q.a,q.c);if(!s)return;const tr=TREEK.includes(q.a);
    ents.push({s,id:q.a,x:q.x,y:q.y,z,f:q.f,tree:tr,own:!!own,rose:q.rose,c:q.c,ph:(i*2.3)%9,shake:0,bench:q.a=='bench',msg:q.m,bw:own?s.w:tr?96:q.a=='bench'?96:q.a=='bush'?70:q.a=='fence'?56:30,bh:own?s.h:tr?132:q.a=='lamp'?136:44,ref});
    const w=(own?s.w*.55:tr?24:q.a=='lamp'?10:q.a=='bench'?84:q.a=='bush'?48:52)*z;solid(q.x-w/2,q.y-(own||tr?14:12)*z,w,(own||tr?14:8)*z);if(q.a=='lamp')LIGHT.push([q.x,q.y-116*z,170*z]);if(q.rose)rosePos=[q.x,q.y+32]});
  if(!world.items.some(q=>q.rose))roseOut=true;
  NPC=world.npcs.map((n,i)=>({...n,v:voice(n.n),l:(n.l||[]).filter(Boolean).length?n.l.filter(Boolean):['...'],ref:{t:'npc',i}}));
  for(const n of NPC){const own=n.art&&world.art[n.art],s=own?artSp(n.art,AH.char):null,z=n.s||1;ents.push({npc:n,s,x:n.x,y:n.y,z,f:n.f,bw:own?s.w:60,bh:own?s.h:88,ref:n.ref});solid(n.x-12,n.y-8,24,8)}
  ents.push({easel:1,x:1730,y:540});solid(1700,530,60,8);ents.push({crystal:1,x:CRYSTAL[0],y:CRYSTAL[1]});if(TART.bridge.img)for(const[x,y]of[[-45,-219],[45,-219],[-58,-53],[58,-53]])LIGHT.push([BRIDGE[0]+x,BRIDGE[1]+y,62]);SPOTS=spots()}
const free=(x,y)=>{const i=Math.floor((x-X0)/C),j=Math.floor((y-Y0)/C);return i>=0&&j>=0&&i<GW&&j<GH&&!block[j*GW+i]};
const can=(x,y)=>free(x-8,y-5)&&free(x+8,y-5)&&free(x-8,y+3)&&free(x+8,y+3);
function route(x0,y0,x1,y1){
  const id=(x,y)=>clamp((y-Y0)/C|0,0,GH-1)*GW+clamp((x-X0)/C|0,0,GW-1),mid=q=>[X0+(q%GW)*C+7.500,Y0+(q/GW|0)*C+7.500];
  const ok=q=>{const[x,y]=mid(q);return can(x,y)};const near=q=>{if(ok(q))return q;let b=-1,bd=1e9;const[x,y]=mid(q);for(let k=0;k<block.length;k++){const[a,c]=mid(k),d=(a-x)**2+(c-y)**2;if(d<bd&&ok(k)){bd=d;b=k}}return b};
  const s=near(id(x0,y0)),e=near(id(x1,y1)),prev=new Int32Array(block.length).fill(-1),Q=[s];prev[s]=s;
  for(let h=0;h<Q.length&&prev[e]<0;h++){const q=Q[h],i=q%GW;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=q+a+b*GW;if(i+a<0||i+a>=GW||n<0||n>=block.length||prev[n]>=0||!ok(n)||(a&&b&&(!ok(q+a)||!ok(q+b*GW))))continue;prev[n]=q;Q.push(n)}}
  if(prev[e]<0)return[];const out=[];for(let q=e;q!=s;q=prev[q])out.unshift(mid(q));
  const see=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6);for(let i=0;i<=n;i++)if(!can(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)))return false;return true};
  const r=[];let at=[x0,y0],i=0;while(i<out.length){let j=out.length-1;while(j>i&&!see(at,out[j]))j--;r.push(at=out[j]);i=j+1}return r}

/* ---------- sound: everything is synthesised ---------- */
let ac,master,music,tone,noise,seaG,soundOn=true,inside=null;
const hz=m=>440*2**((m-69)/12);
function beep(f,d=.12,v=.15,type='sine',t=0,to,out){if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);a.gain.setValueAtTime(0,s);a.gain.linearRampToValueAtTime(v,s+.008);a.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(a).connect(out||master);o.start(s);o.stop(s+d+.03)}
function puff(f,d=.07,v=.12,t=0,q=1,out){if(!ac)return;const n=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),s=ac.currentTime+t;n.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(v,s);a.gain.exponentialRampToValueAtTime(.0008,s+d);n.connect(b).connect(a).connect(out||master);n.start(s,Math.random());n.stop(s+d+.02)}
const sfx={
  ui(){beep(660,.07,.09,'triangle');beep(990,.09,.07,'triangle',.05)},
  step(k){k==3?(puff(420,.07,.3,0,3),beep(150,.06,.08)):k==2?puff(2600,.09,.09,0,.7):k==1?puff(1300,.05,.12,0,1.500):puff(3600,.06,.06,0,.8)},
  door(){puff(500,.2,.25,0,2);[67,72,76,79].forEach((m,i)=>beep(hz(m+5),.5,.1,'triangle',.08+i*.07))},
  leave(){[79,76,72,67].forEach((m,i)=>beep(hz(m+5),.35,.08,'triangle',i*.06))},
  get(){[72,76,79,84,88].forEach((m,i)=>beep(hz(m),.45,.11,'triangle',i*.075));beep(hz(96),.8,.05,'sine',.4)},
  shake(){for(let i=0;i<6;i++)puff(3000+i*300,.08,.14,i*.05,.7)},
  chime(){[1047,1319,1568,2093].forEach((f,i)=>beep(f,.5,.06,'sine',i*.09))},
  stamp(){puff(260,.12,.6,0,1);beep(110,.14,.25,'sine',0,60)},
  win(){[60,64,67,72,76,79,84].forEach((m,i)=>{beep(hz(m),1.400,.1,'triangle',i*.1);beep(hz(m+12),1,.04,'sine',i*.1+.05)})}
};
const CH=[[41,60,64,69],[38,60,65,69],[43,58,65,70],[36,58,64,67],[45,60,64,67],[46,62,65,69],[43,58,62,65],[36,58,62,64]];
const TUNE=['76 0 72 0 69 0 72 0','74 0 0 72 69 0 0 0','70 0 74 0 77 0 74 0','76 0 0 74 72 0 0 0','72 0 76 0 79 0 76 0','77 0 0 74 70 0 0 0','74 0 70 0 67 0 70 0','72 0 74 0 76 0 0 0'].map(b=>b.split(' ').map(Number));
const LEAD={null:['triangle',0,.5],about:['triangle',-12,.7],works:['square',0,.22],articles:['sine',-12,.9],sketches:['sine',12,.4],journey:['sine',0,1.500],contact:['triangle',12,.35]};
let beatN=0,nextT=0;
function sequence(){if(!ac||ac.state!='running')return;if(nextT<ac.currentTime)nextT=ac.currentTime+.06;
  while(nextT<ac.currentTime+.25){const st=beatN%8,bar=(beatN/8|0),b=bar%8,pass=(bar/8|0)%3,t=nextT-ac.currentTime,[root,...ch]=CH[b],[ty,oc,len]=LEAD[inside];
    if(st==0)beep(hz(root),.7,.24,'triangle',t,0,music);if(st==5)beep(hz(root+7),.35,.16,'triangle',t,0,music);
    if(st==2||st==4||st==7)ch.forEach((m,i)=>beep(hz(m),.42,.05,'sine',t+i*.012,0,music));
    let m=TUNE[b][st];if(pass==1&&st>3&&b%2)m=0;if(pass==2)m=st%2==0?ch[(st/2+b)%3]+12:0;if(m)beep(hz(m+oc),len,ty=='square'?.035:.12,ty,t,0,music);
    if(!inside){puff(7000,.03,st%2?.05:.022,t,1,music);if(st==4)puff(1900,.07,.06,t,2,music)}
    nextT+=st%2?.27:.33;beatN++}}
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
  const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);master=ac.createGain();master.gain.value=soundOn?.8:0;master.connect(comp);
  tone=ac.createBiquadFilter();tone.type='lowpass';tone.frequency.value=6500;music=ac.createGain();music.gain.value=.55;music.connect(tone).connect(master);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain(),sw=ac.createGain();n.buffer=noise;n.loop=true;f.type='lowpass';f.frequency.value=700;seaG=ac.createGain();seaG.gain.value=0;sw.gain.value=.6;l.frequency.value=.13;lg.gain.value=.4;l.connect(lg).connect(sw.gain);n.connect(f).connect(sw).connect(seaG).connect(master);n.start();l.start();
  setInterval(sequence,60)}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
const setSound=v=>{soundOn=v;$('mute').ariaPressed=v;$('on').style.display=v?'':'none';$('off').style.display=v?'none':'';if(ac)master.gain.setTargetAtTime(v?.8:0,ac.currentTime,.05)};

/* ---------- state ---------- */
const saved=store.get();roseOut=!!saved.roseOut;
const P={x:1050,y:880,dir:0,ph:0,mv:false};let got=saved.got||[],scarf=saved.scarf||'#ffc94a';
let over=false;
let building=false,bz=.75,sel=null;
let playing=false,path=[],goal=null,talk=null,near=null,iris=1,irisT=1,irisCb=null,cam={x:1050,y:665},parts=[],doodle=null;
const h=new Date().getHours();let tod=h>=7&&h<17?0:h>=21||h<5?2:1,TT=[[255,255,255,0],[255,190,176,.75],[104,112,190,1]],tint=[...TT[tod]];
const save=()=>store.set({...store.get(),got,scarf,roseOut});
const keys={};let toastT;
const toast=s=>{$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,3200)};
const jars=()=>{$('jars').innerHTML=DYE.map((d,i)=>`<i style="${got.includes(i)?'background:'+d[1]:''}"></i>`).join('');$('jar').ariaLabel=got.length+' of 6 pigments found'};
const burst=(x,y,cs,n=26)=>{if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,s=60+Math.random()*170;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,l:1.200,c:cs[i%cs.length],gr:320})}};
const goto=(x,y,then)=>{path=route(P.x,P.y,x,y);goal=then||null};

/* ---------- interaction ---------- */
function spots(){const a=[];for(const k in PLACES)a.push({x:PLACES[k].x,y:PLACES[k].y+22,top:96,r:46,t:k=='about'?'Read':SHUT(k)?'Closed':'Enter',go:()=>enter(k)});
  for(const n of NPC)a.push({x:n.x,y:n.y+26,top:110,r:58,t:'Talk to '+n.n,go:()=>say(n)});
  for(const e of ents)if(e.msg)a.push({x:e.x,y:e.y+18,top:70,r:44,t:'Look',go:()=>tell({n:'You',v:210,l:[e.msg]})});else if(e.tree)a.push({x:e.x,y:e.y+16,top:60,r:36,t:'Shake',go:()=>shake(e)});else if(e.bench)a.push({x:e.x,y:e.y+14,top:70,r:44,t:'Sit a while',go:()=>{P.x=e.x;P.y=e.y+2;P.dir=0;P.sit=1;toast('You sit. The sea carries on.')}});
  a.push({x:1050,y:800,top:222,r:42,t:'Touch the crystal',go:()=>{sfx.chime();burst(1050,665,got.length==6?DYE.map(d=>d[1]):['#dff6fb','#4fd8ff','#3f7ff0'],34)}});
  a.push({x:1066,y:1560,top:112,r:62,t:'Set sail',go:sail});a.push({x:1730,y:564,top:134,r:46,t:'Draw',go:easelTalk});return a}
/* the boat at the pier */
const sail=()=>{P.dir=3;P.mv=false;tell({n:'The boat',v:170,l:["Other islands will unlock soon. The sails are ready, we're just waiting for the right wind!"]})};
function shake(e){e.shake=1;sfx.shake();const c=e.c?[e.c,shade(e.c,.3)]:e.id=='pink'?['#ffc4d2','#f695b0']:e.id=='gold'?['#ff9a1f','#e65a05']:['#8bd070','#5eb35f'];if(!calm)for(let i=0;i<14;i++)parts.push({x:e.x-40+Math.random()*80,y:e.y-110+Math.random()*50,vx:-20+Math.random()*40,vy:20,l:1.800,c:c[i%2],gr:40});if(e.rose&&!roseOut){roseOut=true;save();toast('Something rattled loose!')}}
function tell(n){talk={n,i:0,c:0,t:0};$('talk').hidden=false;$('talk').querySelector('b').textContent=n.n;path=[];line()}
function say(n){const sd=P.x<n.x?-1:1;for(const q of[sd,-sd])if(can(n.x+q*46,n.y+6)){P.x=n.x+q*46;P.y=n.y+6;P.dir=q<0?3:2;break}P.mv=false;tell(n)}
function line(){const s=talk.n.l[talk.i];talk.c=0;$('talk').children[1].textContent='';$('talk').children[2].textContent=s}
function nextLine(){if(!talk)return;const s=talk.n.l[talk.i];if(talk.c<s.length){talk.c=s.length;$('talk').children[1].textContent=s;return}sfx.ui();if(++talk.i>=talk.n.l.length){const f=talk.n.then;talk=null;$('talk').hidden=true;f&&f()}else line()}
$('talk').onclick=nextLine;
$('act').onclick=()=>{near&&near.go();$('act').blur()};

/* ---------- entering and leaving ---------- */
const stage={x:.5,to:.5,ph:0,dir:0};
const SHUT=k=>k=='works'?!ME.showWorks:k=='articles'&&!ME.articles.length;
const leave=()=>{location.hash='village'};
const CLOSED={works:'Under construction, so nobody can go in yet. My case studies will open here when they are ready.',articles:'Under construction, so nobody can go in yet. My articles will open here when they are ready.'};
/* nobody gets into a building site: you end up at the barrier, with a note */
function closed(k,jump){const p=PLACES[k];if(!playing)begin(true);if(inside)hide();if(over)setOver(false);$('jar').hidden=false;for(const q in keys)delete keys[q];path=[];goal=null;held=false;P.sit=0;P.mv=false;P.dir=1;P.x=p.x;P.y=p.y+40;if(jump&&Math.hypot(cam.x-P.x,cam.y-P.y)>900){cam.x=P.x;cam.y=P.y-40}puff(220,.12,.5,0,1);beep(140,.16,.18,'triangle',0,90);tell({n:p.n,v:170,l:[CLOSED[k]||'Under construction.']})}
function enter(k){if(irisT==0)return;if(SHUT(k))return closed(k);path=[];goal=null;const p=PLACES[k];P.x=p.x;P.y=p.y+30;P.dir=1;P.sit=0;sfx.door();const open=()=>{if(location.hash!='#'+k)location.hash=k;else show(k)};if(calm||inside)return open();irisT=0;irisCb=open}
function show(k){over=false;$('mapbtn').ariaPressed=false;$('mapbtn').ariaLabel=$('mapbtn').title='See the whole island';$('mapbtn').hidden=true;if(!playing)begin(true);inside=k;irisT=1;iris=calm?1:0;irisCb=null;talk=null;$('talk').hidden=true;$('act').hidden=true;const p=PLACES[k];P.x=p.x;P.y=p.y+44;P.dir=0;const r=$('room');r.hidden=true;r.style.setProperty('--floor',p.floor);r.classList.toggle('museum',k=='sketches');r.classList.toggle('pinned',k=='about');$('body').innerHTML=ROOM[k]();r.hidden=false;r.scrollTop=0;$('leave').hidden=false;$('jar').hidden=true;stage.x=.5;stage.to=.5;wire[k]?.();r.focus({preventScroll:true});tabsNow();if(ac)tone.frequency.setTargetAtTime(1500,ac.currentTime,.2)}
function hide(){if(!inside)return;inside=null;$('work').close();$('viewer').close();$('room').hidden=true;$('leave').hidden=true;$('jar').hidden=false;sfx.leave();cam.x=P.x;cam.y=P.y-40;iris=calm?1:0;irisT=1;tabsNow();if(ac)tone.frequency.setTargetAtTime(6500,ac.currentTime,.2)}
const tabsNow=()=>document.querySelectorAll('#tabs a').forEach(a=>a.hash=='#'+inside?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const hash=()=>{const k=location.hash.slice(1);if(PLACES[k]&&SHUT(k)){leave();return closed(k,1)}PLACES[k]?show(k):hide()};
addEventListener('hashchange',hash);
$('leave').onclick=leave;
function begin(quiet){if(playing)return;playing=true;size();$('title').hidden=true;$('jar').hidden=!!quiet;jars();if(!quiet)sfx.door()}
$('start').onclick=()=>{audio();begin()};
$('mute').onclick=()=>{audio();setSound(!soundOn);if(soundOn)sfx.ui()};
$('time').onclick=()=>{tod=(tod+1)%3;audio();sfx.ui();toast(['Morning on the island','Dusk on the island','Night on the island'][tod])};
addEventListener('pointerdown',e=>{if(playing||e.target.closest('#tabs'))audio()},true);

/* ---------- input ---------- */
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
const typing=e=>document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,dialog');
addEventListener('keydown',e=>{if(building&&(e.ctrlKey||e.metaKey)&&e.key=='z'&&!typing(e)){e.preventDefault();return undoIt()}if(e.ctrlKey||e.metaKey||e.altKey||typing(e))return;if(building)return buildKey(e);
  if(inside){if(e.key=='Escape')location.hash='village';const k=KM[e.code];if(inside=='sketches'){if(k=='l'||k=='r'){e.preventDefault();musGo(mus.x+(k=='l'?-130:130))}else if(k=='u'||e.code=='KeyE'){const f=[...document.querySelectorAll('.pic')].find(f=>Math.abs(f.offsetLeft+f.offsetWidth/2-mus.x)<f.offsetWidth/2+30);if(f){e.preventDefault();f.click()}}return}if((k=='l'||k=='r')&&!e.target.closest('.book')){stage.to=clamp(stage.x+(k=='l'?-.12:.12),.08,stage.max||.92)}return}
  if(!playing)return;const b=e.target.closest('button,a');
  if(e.code=='KeyM'){e.preventDefault();return setOver(!over)}if(e.key=='Escape'&&over)return setOver(false);
  if(KM[e.code]){keys[KM[e.code]]=1;path=[];e.preventDefault();if(over)setOver(false)}
  else if(!over&&['KeyE','Space','Enter'].includes(e.code)&&!(b&&e.code!='KeyE')){e.preventDefault();if(e.repeat)return;talk?nextLine():near&&near.go()}});
addEventListener('keyup',e=>{delete keys[KM[e.code]]});addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
/* touch screens: a joystick to walk and an E button that does what the E key does */
const stick={x:0,y:0},joy=$('stick'),knob=joy.querySelector('i'),eb=$('ebtn');let joyId=null,ebId=null;
const joyAt=e=>{const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=r.width*.3,q=l>m?m/l:1,go=l>10;knob.style.transform=`translate(${x*q}px,${y*q}px)`;stick.x=go?x/l:0;stick.y=go?y/l:0;if(go){path=[];goal=null}};
const joyOff=()=>{joyId=null;stick.x=stick.y=0;knob.style.transform='';joy.classList.remove('on')},ebOff=()=>{ebId=null;eb.classList.remove('on')};
const touchPad=()=>{const h=!playing||!!inside||building||over||!!talk||irisT==0;if(h!=joy.hidden){joy.hidden=eb.hidden=h;if(h){joyOff();ebOff()}}eb.classList.toggle('near',!!near)};
/* inside a building: an arrow at each side of the screen, tap for a few steps or hold to keep walking */
const coarse=matchMedia('(pointer:coarse)'),walk={d:0,t:0,id:null},goB=[$('goleft'),$('goright')];
const step=d=>{if(inside=='sketches')musGo(mus.x+d*130);else stage.to=clamp(stage.x+d*.12,.08,stage.max||.92)};
const walkOff=()=>{if(walk.d&&walk.t>.3&&!calm){if(inside=='sketches'){if(!mus.then)mus.to=clamp(mus.x+walk.d*14,50,$('wall').offsetWidth-50)}else stage.to=clamp(stage.x+walk.d*.02,.08,stage.max||.92)}walk.d=0;walk.id=null;goB.forEach(b=>b.classList.remove('on'))};
const walkPad=dt=>{const h=!inside||inside=='about';if(h!=goB[0].hidden){goB.forEach(b=>b.hidden=h);walkOff()}if(h||!walk.d)return;walk.t+=dt;if(calm?walk.t>.5:walk.t>.3){if(calm)walk.t=0;if(inside=='sketches'&&mus.then)return;step(walk.d);if(inside=='sketches')mus.v=430}};
goB.forEach((b,i)=>{const d=i?1:-1;b.onpointerdown=e=>{if(walk.id!==null||e.button)return;e.preventDefault();b.setPointerCapture(e.pointerId);walk.id=e.pointerId;walk.d=d;walk.t=0;b.classList.add('on');step(d)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId==walk.id)walkOff()};b.onclick=e=>{if(!e.detail)step(d)};b.oncontextmenu=e=>e.preventDefault()});
joy.addEventListener('pointerdown',e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;joy.setPointerCapture(joyId);joy.classList.add('on');joyAt(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId==joyId)joyAt(e)});
for(const t of['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(t,e=>{if(e.pointerId==joyId)joyOff()});
eb.addEventListener('pointerdown',e=>{if(ebId!==null)return;ebId=e.pointerId;eb.setPointerCapture(ebId);eb.classList.add('on')});
eb.addEventListener('pointerup',e=>{if(e.pointerId!=ebId)return;ebOff();if(near&&!talk&&!inside)near.go()});
eb.addEventListener('pointercancel',ebOff);eb.addEventListener('touchend',e=>e.preventDefault()); // no ghost tap on whatever E just opened
addEventListener('blur',()=>{joyOff();ebOff()});for(const b of[joy,eb])b.addEventListener('contextmenu',e=>e.preventDefault());
const cv=$('game');let view={w:0,h:0,z:1,d:1},held=false,lastT=0;
const world2=e=>[(e.clientX-view.cx)/view.z+cam.x,(e.clientY-view.cy)/view.z+cam.y];
cv.addEventListener('pointerdown',e=>{if(building)return bDown(e);if(!playing)return;if(talk)return nextLine();held=!over;const[x,y]=world2(e);if(over){const t=tags.find(t=>e.clientX>t[1]&&e.clientX<t[1]+t[3]&&e.clientY>t[2]&&e.clientY<t[2]+t[4]);setOver(false);if(t){const p=PLACES[t[0]];P.sit=0;return goto(p.x,p.y+24,()=>enter(t[0]))}}
  if(Math.abs(x-1730)<56&&y<545&&y>430){held=false;return goto(1730,566,easelTalk)}
  if(Math.abs(x-BOAT[0])<108&&y<BOAT[1]+36&&y>BOAT[1]-165&&!(y<BOAT[1]-50&&Math.abs(x-BOAT[0])>80)){held=false;return goto(1076,1572,sail)}
  for(const k in PLACES){const p=PLACES[k];const q=ents.find(e=>e.ref?.t=='house'&&e.ref.i==k);if(Math.abs(x-p.x)<q.bw*q.z*.45&&y<p.y+8&&y>p.y-q.bh*q.z*.92){held=false;return goto(p.x,p.y+24,()=>enter(k))}}
  for(const n of NPC)if(Math.abs(x-n.x)<30&&y<n.y+10&&y>n.y-85){held=false;return goto(n.x+(P.x<n.x?-46:46),n.y+8,()=>say(n))}
  const t=ents.find(t=>t.tree&&Math.abs(x-t.x)<34&&y<t.y+4&&y>t.y-120);if(t){held=false;return goto(t.x,t.y+16,()=>t.msg?tell({n:'You',v:210,l:[t.msg]}):shake(t))}
  goto(x,y);mark={x,y,t:1}});
let mark=null;
cv.addEventListener('pointermove',e=>{if(building)return bMove(e);if(held&&performance.now()-lastT>140){lastT=performance.now();const[x,y]=world2(e);goto(x,y)}});
addEventListener('pointerup',()=>{held=false;building&&bUp()});addEventListener('pointercancel',()=>{held=false;building&&bUp()});
const size=()=>{const d=Math.min(devicePixelRatio||1,2),nar=innerWidth<=760;view={w:innerWidth,h:innerHeight,d,cx:building&&!nar?(innerWidth-360)/2:innerWidth/2,cy:building&&nar?innerHeight*.25:innerHeight/2,z0:clamp(Math.min(innerWidth/1160,innerHeight/760),.72,1.700)*(playing?1:.8),z:playing&&!building&&view.z0?view.z:0};if(!view.z)view.z=building?bz:view.z0;cv.width=innerWidth*d;cv.height=innerHeight*d};
addEventListener('resize',size);

/* ---------- loop ---------- */
/* the lighthouse beam, pointing right: brightest at the lamp, fading with distance and towards both sides */
let beamC;const beam=()=>{if(beamC)return beamC;const w=340,h=180,c=beamC=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=j-h/2+.5,r=Math.hypot(i,v)/w,t=Math.min(1,Math.abs(Math.atan2(v,i+18))/.25),k=(j*w+i)*4;d.data[k]=255;d.data[k+1]=232;d.data[k+2]=164;d.data[k+3]=Math.max(0,255*Math.max(0,1-r)**1.7*(1-t*t)**3+Math.random()-.5)}x.putImageData(d,0,0);return c};
const mk=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);A=a.split(' '),B=b.split(' ');for(let i=0;i<=20;i++){const t=i/20,k=Math.min(1,t/.4);q.addColorStop(t,`rgb(${A.map((v,n)=>Math.round(lerp(+v,+B[n],k))).join(' ')}/${(.9*(1-t)**2).toFixed(3)})`)}x.fillStyle=q;x.fillRect(0,0,128,128);return c},glow=mk('255 214 130','255 180 90'),warm=mk('255 150 20','200 95 10'),cool=mk('110 215 255','50 120 255');
let last=0,T=0,birdT=2;
function update(dt){
  T+=dt;for(let i=0;i<4;i++)tint[i]=lerp(tint[i],TT[tod][i],Math.min(1,dt*2));
  if(building){for(const e of ents)if(e.shake)e.shake=0;return}
  if(!playing){if(!calm){cam.x=1050+Math.sin(T*.12)*120;cam.y=665+Math.sin(T*.17)*20}return}
  if(irisT==1&&iris>=1||path.length){let dx=(keys.r?1:0)-(keys.l?1:0)+stick.x,dy=(keys.d?1:0)-(keys.u?1:0)+stick.y;P.mv=false;
    if(!talk&&!inside&&irisT){if(!dx&&!dy&&path.length){const[a,b]=path[0];dx=a-P.x;dy=b-P.y;if(Math.hypot(dx,dy)<6){path.shift();if(!path.length){const f=goal;goal=null;f&&f()}dx=dy=0}}else if(dx||dy)goal=null;
      const l=Math.hypot(dx,dy);if(l){P.sit=0;const s=225*dt,vx=dx/l*s,vy=dy/l*s,ox=P.x,oy=P.y;if(can(P.x+vx,P.y)||!can(P.x,P.y))P.x+=vx;if(can(P.x,P.y+vy)||!can(P.x,P.y))P.y+=vy;P.dir=Math.abs(dx)>Math.abs(dy)*1.050?(dx<0?2:3):dy<0?1:0;
        const m=Math.hypot(P.x-ox,P.y-oy);if(m>.05){P.mv=true;const o=Math.floor(P.ph/Math.PI);P.ph+=dt*11;if(Math.floor(P.ph/Math.PI)!=o)sfx.step(surf[((P.y-Y0)/C|0)*GW+((P.x-X0)/C|0)])}else if(path.length){path=[];goal=null}
        if(P.dir==1)for(const k in PLACES){const p=PLACES[k];if(Math.abs(P.x-p.x)<20&&P.y<p.y+17&&P.y>p.y-10){enter(k);break}}}}}
  if(!inside){const q=calm?1:Math.min(1,dt*(over||view.z<view.z0*.97?4:5)),zo=Math.min((view.w-24)/2360,(view.h-190)/1690),z1=over?zo:view.z0;view.z=Math.abs(view.z/z1-1)<.002?z1:view.z*(z1/view.z)**q;
    cam.x=lerp(cam.x,over?1085:clamp(P.x,200,1900),q);cam.y=lerp(cam.y,over?835+15/zo:clamp(P.y-30,240,1470),q)}
  if(iris!=irisT){iris=clamp(iris+Math.sign(irisT-iris)*dt*2.400,0,1);if(iris==0&&irisCb){const f=irisCb;irisCb=null;f()}}
  // pigments
  DYE.forEach((d,i)=>{if(got.includes(i)||(i==5&&!roseOut)||inside)return;const x=i==5?rosePos[0]:d[2],y=i==5?rosePos[1]:d[3];if(Math.hypot(P.x-x,P.y-y)<30){got.push(i);scarf=d[1];sfx.get();burst(x,y-20,[d[1],'#fff6e3']);jars();if(got.length==6){scarf='rainbow';setTimeout(()=>{sfx.win();burst(P.x,P.y-60,DYE.map(d=>d[1]),90);toast('All six pigments! Your scarf runs every colour.')},700)}else toast(d[0]+' pigment, '+got.length+' of 6. Your scarf soaks it up.');save()}});
  near=null;if(!inside&&!talk&&iris==1&&!P.sit){let b=1;for(const s of SPOTS){const q=Math.hypot(P.x-s.x,P.y-s.y)/s.r;if(q<b){b=q;near=s}}}
  if(talk){talk.t+=dt;const s=talk.n.l[talk.i];while(talk.t>.028&&talk.c<s.length){talk.t-=.028;const ch=s[talk.c++];if(talk.c%2&&/\w/.test(ch))beep(talk.n.v*(1+(ch.charCodeAt(0)%9)*.07),.06,.07,'square');$('talk').children[1].textContent=s.slice(0,talk.c)}if(talk.c>=s.length)talk.t=0}
  if(ac){const e=Math.hypot((P.x-1050)/1100,(P.y-770)/730);seaG.gain.value=inside?.015:clamp((e-.3)*.4,.03,.26);if((birdT-=dt)<0&&!inside){birdT=2+Math.random()*5;if(tod==2)for(let i=0;i<4;i++)beep(4200,.03,.018,'sine',i*.06);else{const f=1900+Math.random()*1200;for(let i=0;i<3;i++)beep(f*(1+i*.08),.08,.025,'sine',i*.1,f*1.300)}}}
  parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}for(const e of ents)if(e.shake)e.shake=Math.max(0,e.shake-dt*1.500);if(mark&&(mark.t-=dt*2)<0)mark=null}
const jarDraw=(x,y,c)=>{const b=calm?0:Math.sin(T*3+x)*3;soft(x+2,y,18,7,.42);rr(x-10,y-27+b,20,23,6,'#fff');rr(x-7.500,y-20+b,15,14,4,c);rr(x-8,y-32+b,16,7,3,INK);el(x-4,y-17+b,2,4,'rgb(255 255 255/.7)')};
/* the crystal hangs over the plaza and drifts slowly up and down; its shadow tightens as it sinks. */
const lift=()=>calm?0:Math.sin(T*1.1);
function crystal(x,y){const u=lift(),cy=y-36-u*9;soft(x,y,70+u*7,30+u*3,.36-u*.06);
  if(!building&&P.y<y-4&&P.y>y-150&&Math.abs(P.x-x)<44)g.globalAlpha=.55;put(SP.crystal,x,cy);g.globalAlpha=1}
function easel(x,y){soft(x+6,y,66,14,.4);pa(`M${x-32} ${y}L${x-10} ${y-116}M${x+32} ${y}L${x+10} ${y-116}`,0,'#8a5a44',7);rr(x-50,y-106,100,70,5,'#c57f4a');rr(x-45,y-101,90,57,2,'#fffdf6');if(doodle)g.drawImage(doodle,x-45,y-101,90,56.250);else{text('Draw',x,y-81,18);text('here',x,y-62,18)}rr(x-54,y-39,108,7,3,'#8a5a44')}
/* The main character is one picture sheet: 7 poses across, 3 down, each w by h, standing on (ax, ay). size makes the character bigger or smaller.
   Order: front, right, left, back, walk right 1 to 4, walk left 1 to 4, sit, sit smiling,
   walk front 1 and 2, walk back 1 and 2, then front 1, front 2 and back 2 with the other leg leading. The scarf sheet is the scarf alone in grey, so the pigment jars can dye it. */
const HERO={src:'characters/me.webp',scarf:'characters/me-scarf.webp',w:272,h:410,ax:136,ay:400,u:84/371,size:.9};
const HWALK={0:[15,15,14,14,19,19,18,18],1:[17,17,17,16,20,20,20,16],3:[4,4,1,7,5,6,7,1],2:[11,11,2,8,9,10,8,2]};
const pic=src=>new Promise(ok=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>ok(null);m.src=src});
const heroReady=Promise.all([pic(HERO.src),pic(HERO.scarf)]).then(([a,b])=>{HERO.img=a;HERO.top=b});
const heroOn=()=>HERO.img&&!world.me?.art&&!world.me?.look;
const heroSheet=()=>{const c=got.length&&HERO.top?scarf:'';return c?HERO.dyed==c?HERO.sheet:(HERO.dyed=c,HERO.sheet=(()=>{const m=HERO.img,W=m.naturalWidth,H=m.naturalHeight,mk=()=>{const k=document.createElement('canvas');k.width=W;k.height=H;return[k,k.getContext('2d')]},[k,q]=mk(),[t,u]=mk();q.drawImage(m,0,0);u.drawImage(HERO.top,0,0);u.globalCompositeOperation='multiply';
  for(let x=0;x<W;x+=HERO.w){let f=c;if(c=='rainbow'){f=u.createLinearGradient(x+75,0,x+190,0);['#f2604d','#ffc94a','#34b3a0','#3f7fd6','#8d5fc9'].forEach((d,i)=>f.addColorStop(i/4,d))}u.fillStyle=f;u.fillRect(x,0,HERO.w,H)}
  u.globalCompositeOperation='destination-in';u.drawImage(HERO.top,0,0);q.drawImage(t,0,0);return k})()):HERO.img};
/* pose n standing at 0,0, k units to a pixel */
const heroBit=(n,k,dy=0)=>g.drawImage(heroSheet(),n%7*HERO.w,(n/7|0)*HERO.h,HERO.w,HERO.h,-HERO.ax*k,dy-HERO.ay*k,HERO.w*k,HERO.h*k);
function hero(dir,ph,mv,hat,sit){const u=HERO.u;g.save();g.scale(HERO.size,HERO.size);
  if(sit){const j=!calm&&T%6>4.6;soft(2,-1,25,9,.36);heroBit(j?13:12,u);if(j)for(const[x,y,a,b]of[[17,-66,20,-72],[21,-62,26.500,-66],[23,-57,29,-58]])pa(`M${x} ${y}L${a} ${b}`,0,'#f5b942',2.6)}
  else{soft(3,0,26,10,.42);
    const i=mv?Math.floor(ph/TAU*8)%8:0,n=mv?HWALK[dir][i]:[0,3,2,1][dir];heroBit(n,u,mv&&(dir>1?n<4:i%4==1)?-1.5:0);
    if(hat){g.translate(.5,2);g.scale(1.2,1.2);helmet(false)}}
  g.restore()}
const heroStill=h=>heroBit(0,h/371);
const me=(x,y,dir,ph,mv,over,sit)=>{const m=world.me||{};if(heroOn()){g.save();g.translate(x,y);g.scale(m.s||1,m.s||1);hero(dir,ph,mv,over?.ht=='helmet',sit);g.restore()}else if(m.art&&IMG[m.art]){const z=m.s||1,s=artSp(m.art,AH.char);g.save();g.translate(x,y);soft(3,0,s.w*z*.52,10,.42);g.translate(0,mv?-Math.abs(Math.sin(ph))*6:0);g.rotate(mv?Math.sin(ph)*.05:0);g.scale(dir==2?-z:z,z);put(s,0,0);g.restore()}else{g.save();g.translate(x,y);g.scale(m.s||1,m.s||1);player(0,0,dir,ph,mv,scarf,over?{...m.look,...over}:m.look);g.restore()}};
function draw(){
  g=cv.getContext('2d');const{w,h,z,d,cx,cy}=view;g.setTransform(d,0,0,d,0,0);g.fillStyle=DEEP;g.fillRect(0,0,w,h);
  g.setTransform(d*z,0,0,d*z,d*(cx-cam.x*z),d*(cy-cam.y*z));const L=cam.x-cx/z,R=cam.x+(w-cx)/z,U=cam.y-cy/z,D=cam.y+(h-cy)/z,s=calm?0:Math.sin(T*.8);
  if(seaPic)g.drawImage(seaPic,SX,SY,SW,SH);g.lineJoin='round';
  /* two slow waves roll in and fade, then soft foam breathes along the sand */
  for(const o of[0,.5]){const f=calm?.62:(T*.085+o)%1,q=96-90*f;g.strokeStyle=`rgb(255 255 255/${(Math.sin(f*Math.PI)*.42).toFixed(3)})`;g.lineWidth=3+f*6;g.stroke(edge(-q))}
  for(const[a,b]of[[.16,46],[.2,34],[.26,23],[.4,13]]){g.strokeStyle=`rgb(255 255 255/${a})`;g.lineWidth=b+s*b*.22;g.stroke(shore)}
  g.strokeStyle='rgb(255 255 255/.35)';g.lineWidth=3;g.lineCap='round';for(let i=0;i<90;i++){const x=(i*397)%3300-600+Math.sin(T*.5+i)*8,y=(i*613)%2500-450;if(x<L||x>R||y<U||y>D)continue;g.beginPath();g.arc(x,y,10,.3,2.800);g.stroke()}
  g.drawImage(terrain,X0,Y0,W,H);put(SP.pond,POND[0],POND[1]+70);put(SP.bridge,...BRIDGE);
  {const[x,y]=BOAT,b=calm?0:Math.sin(T*1.300)*4;g.strokeStyle='#fff';g.lineWidth=2.5;for(const[k,a]of[[0,.5],[12,.28]]){g.globalAlpha=a;g.beginPath();g.ellipse(x,y+16,92+k+b,15+k*.5,0,-.15,Math.PI+.15);g.stroke()}g.globalAlpha=1;put(SP.boat,x,y+b)}
  if(mark){g.strokeStyle='#fff6e3';g.lineWidth=4;g.globalAlpha=mark.t;g.beginPath();g.ellipse(mark.x,mark.y,24-mark.t*14,14-mark.t*8,0,0,TAU);g.stroke();g.globalAlpha=1}
  // soft ground shadows, none under buildings and benches
  for(const e of ents){const z=e.z,x=e.x,y=e.y;
    if(e.house||e.bench)continue;
    if(e.tree)soft(x+8*z,y,60*z,21*z,.46);
    else if(e.id||e.own)soft(x+4*z,y,Math.max(20,e.bw*.68)*z,Math.max(8,Math.min(18,e.bw*.17))*z,.36)}
  const list=ents.filter(e=>e.x>L-220&&e.x<R+220&&e.y>U-20&&e.y<D+420);list.push({pl:1,x:P.x,y:P.y+(P.sit?3:0)});DYE.forEach((c,i)=>{if(!got.includes(i)&&(i<5||roseOut))list.push({jar:c[1],x:i==5?rosePos[0]:c[2],y:i==5?rosePos[1]:c[3]})});
  list.sort((a,b)=>a.y-b.y);
  for(const e of list){
    if(e.pl){me(P.x,P.sit?P.y-(TART.bench.img?14:10):P.y,P.dir,P.ph,P.mv,null,P.sit);continue}if(e.jar){jarDraw(e.x,e.y,e.jar);continue}if(e.crystal){crystal(e.x,e.y);continue}if(e.easel){easel(e.x,e.y);continue}
    if(e.npc){g.save();g.translate(e.x,e.y);soft(3,0,32,12,.42);const b=calm?0:Math.sin(T*2.4+e.x)*.02,hop=talk&&talk.n==e.npc&&talk.c<talk.n.l[talk.i].length?Math.abs(Math.sin(T*14))*4:0;g.translate(0,-hop);g.scale((1-b)*e.z*(e.f?-1:1),(1+b)*e.z);e.s?put(e.s,0,0):crit(e.npc.k)?crit(e.npc.k,facing(e.npc))():player(0,0,0,0,false,e.npc.look?.scarf||'#34b3a0',e.npc.look);g.restore();continue}
    const behind=!building&&P.y<e.y-4&&(e.house?Math.abs(P.x-e.x)<e.bw*e.z*.6&&P.y>e.y-e.bh*e.z:e.own?Math.abs(P.x-e.x)<e.bw*e.z*.5&&P.y>e.y-e.bh*e.z:e.tree&&Math.abs(P.x-e.x)<48&&P.y>e.y-120);if(behind)g.globalAlpha=.5;
    {g.save();g.translate(e.x,e.y);g.scale(e.f?-e.z:e.z,e.z);if(e.tree){const k=(calm?0:Math.sin(T*1.100+e.ph)*.018)+Math.sin(T*38)*.07*e.shake;g.transform(1,0,-k,1,0,0)}put(e.s,0,0);g.restore()}g.globalAlpha=1;
    if(e.house=='about'&&!calm)for(let i=0;i<4;i++){const f=(T*.22+i/4)%1;g.globalAlpha=.55*(1-f);el(e.x+(75+Math.sin(f*5+i)*10+f*22)*e.z*(e.f?-1:1),e.y-(268+f*80)*e.z,7+f*14,7+f*12,'#fff');g.globalAlpha=1}}
  for(const p of parts){g.globalAlpha=Math.min(1,p.l);g.save();g.translate(p.x,p.y);g.rotate(p.l*6);rr(-4,-3,8,6,2,p.c);g.restore()}g.globalAlpha=1;
  // time of day
  if(building)outline();
  if(tint[3]>.02&&!building){g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${tint.slice(0,3).map(Math.round)})`;g.fillRect(L-5,U-5,R-L+10,D-U+10);g.globalCompositeOperation='lighter';
    g.globalAlpha=tint[3]**2*.75;for(const[x,y,r,o]of LIGHT)if(x>L-r&&x<R+r&&y>U-r&&y<D+r)g.drawImage(o?warm:glow,x-r,y-r,r*2,r*2);g.drawImage(cool,CRYSTAL[0]-150,CRYSTAL[1]-102-lift()*9-150,300,300);
    for(const lh of ents.filter(e=>e.house=='journey')){const lx=lh.x,ly=lh.y+(HART.journey.img?HART.journey.lamp:-335)*lh.z,a=calm?2.600:T*.5;g.globalAlpha=tint[3]*.5;for(const o of[0,Math.PI]){g.save();g.translate(lx,ly);g.rotate(a+o);g.drawImage(beam(),0,-180,680,360);g.restore()}}
    g.globalAlpha=tint[3];if(tod==2)for(let i=0;i<24;i++){const x=600+(i*211)%1000+Math.sin(T*.7+i)*26,y=560+(i*149)%640+Math.cos(T*.6+i*2)*20,r=8+4*Math.sin(T*2+i);g.drawImage(glow,x-r,y-r,r*2,r*2)}
    g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  g.setTransform(d,0,0,d,0,0);
  if(iris<1){const px=(P.x-cam.x)*z+cx,py=(P.y-30-cam.y)*z+cy;g.fillStyle=INK;g.beginPath();g.rect(0,0,w,h);g.arc(px,py,Math.hypot(w,h)*iris**2,0,TAU,true);g.fill()}
  const a=$('act');if(near&&playing&&!building&&!over){if(a._n!=near){a._n=near;a.innerHTML='<kbd>E</kbd>';a.append(near.t)}a.hidden=false;a.style.transform=`translate(calc(${clamp((near.x-cam.x)*z+w/2,70,w-70)}px - 50%),${Math.max(66,(near.y-near.top-cam.y)*z+h/2-44)}px)`}else a.hidden=true}

/* ---------- the map button: pulls the camera back until the whole island fits ---------- */
function setOver(v){if(!playing||inside||building||talk||irisT==0)return;over=v;$('mapbtn').ariaPressed=v;const t=v?'Back to walking':'See the whole island';$('mapbtn').ariaLabel=$('mapbtn').title=t;$('jar').hidden=v;v?beep(520,.35,.1,'triangle',0,1040):beep(1040,.3,.1,'triangle',0,520)}
$('mapbtn').onclick=()=>{setOver(!over);$('mapbtn').blur()};
let tags=[];
function overDraw(){tags=[];const{w,z,d,cx,cy}=view,b=$('mapbtn'),on=playing&&!inside&&!building;if(b.hidden==on)b.hidden=!on;if(!over||building)return;const zo=Math.min((view.w-24)/2360,(view.h-190)/1690),a=clamp(1-(z/zo-1)*2,0,1);if(!a)return;
  g.setTransform(d,0,0,d,0,0);g.globalAlpha=a;const f=w<600?13:17,at=(x,y)=>[(x-cam.x)*z+cx,(y-cam.y)*z+cy];
  for(const k in PLACES){const p=PLACES[k],up=w<600&&k=='works',e=ents.find(e=>e.ref?.t=='house'&&e.ref.i==k);let[x,y]=at(p.x,p.y);g.font=`800 ${f}px Grandstander,"Comic Sans MS",sans-serif`;const tw=g.measureText(p.n).width+f*1.200,th=f*1.900;y+=up?-e.bh*e.z*z-th/2-4:th/2+3;rr(x-tw/2,y-th/2,tw,th,f*.6,INK);rr(x-tw/2+2.500,y-th/2+2.500,tw-5,th-5,f*.45,'#fff6e3');text(p.n,x,y+1,f);tags.push([k,x-tw/2-4,y-th/2-8,tw+8,th+16])}
  const[x,y]=at(P.x,P.y-30),q=calm?0:Math.sin(T*5)*2;el(x,y,11+q,11+q,INK);el(x,y,9+q,9+q,'#fff');el(x,y,6,6,'#c43d2d');g.globalAlpha=1}

/* ---------- room pictures ---------- */
const shelf=(x,y,w)=>{rr(x,y,w,7,3,'#a9653d');let q=x+6,i=0;while(q<x+w-14){const b=8+(i*5)%7,k=26+(i*7)%16;rr(q,y-k,b,k,2,['#f2604d','#ffc94a','#2c8f8a','#3f7fd6','#fff6e3','#8d5fc9'][i++%6]);q+=b+1}};
const plant=(x,y)=>{for(const[a,b]of[[-24,-62],[-10,-80],[12,-76],[26,-56],[0,-60]])pa(`M${x} ${y-24}Q${x+a*.2} ${y+b*.8} ${x+a} ${y+b}Q${x+a*1.100} ${y+b*.45} ${x} ${y-24}`,a>0?'#3f8f55':'#5eb35f');pa(`M${x-17} ${y-28}h34l-5 28h-24z`,'#e08a5b')};
const pane=(x,y,w,h)=>{const s=[['#a9e3ee','#eafaf4'],['#f79a86','#ffdf9e'],['#2b2f6b','#6b63a8']][tod];rr(x-7,y-7,w+14,h+14,10,'#fffaf0');clip(`M${x} ${y}h${w}v${h}h${-w}z`,()=>{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,s[0]);q.addColorStop(1,s[1]);g.fillStyle=q;g.fillRect(x,y,w,h);el(x+w*.7,y+h*.35,11,11,tod==2?'#fff6cf':'#fff');g.fillStyle='#2b9fa6';g.fillRect(x,y+h*.68,w,h);el(x+w*.25,y+h*.78,w*.35,h*.18,'#6db257')});g.fillStyle='#fffaf0';g.fillRect(x+w/2-2,y,4,h)};
const siteRoom=(w,f,art)=>{const c=w/2;rr(c-268,f-176,150,120,2,'#cf7f5a');clip(`M${c-268} ${f-176}h150v120h-150z`,()=>{for(let k=0;k<11;k++)for(let i=0;i<9;i++){g.strokeStyle='rgb(255 235 215/.6)';g.lineWidth=2;g.strokeRect(c-280+i*22-(k%2?11:0),f-176+k*11,22,11)}});
  g.save();g.translate(c-190,f+4);scaf(-86,86,150,3);g.restore();g.save();g.translate(c-206,f-46);rr(-16,-20,20,20,3,'#e8ecf5');rr(-18,-23,24,5,2,'#8b93a8');rr(-15,-9,18,8,1,art?'#ffc94a':'#3f7fd6');g.restore();
  if(art){for(let i=0;i<7;i++)rr(c+20+(i%3)*3,f-12-i*7,70,6,1,i%2?'#fffdf6':'#ece0c8');g.save();g.translate(c+60,f-92);g.rotate(-.5);rr(-40,-7,66,14,3,'#ffc94a');rr(-52,-7,13,14,5,'#ff8f9c');poly('#f6d9ae',26,-7,26,7,42,0);poly(INK,36,-2.500,36,2.500,42,0);g.restore()}
  else for(const[x,y,a,b]of[[4,-150,74,58],[92,-158,58,76]]){rr(c+x,f+y,a,b,3,'#e8ecf5');pa(`M${c+x} ${f+y+b}q${a*.15} 9 ${a*.3} 0t${a*.35} 0t${a*.35} 0`,'#e8ecf5');pa(`M${c+x+a*.3} ${f+y+6}q6 ${b*.4}-4 ${b-4}M${c+x+a*.7} ${f+y+6}q-8 ${b*.5} 2 ${b-4}`,0,'#c3cad8',3)}
  pa(`M${c+176} ${f+4}L${c+206} ${f-150}M${c+214} ${f+4}L${c+232} ${f-150}`,0,'#c58a53',6);for(let i=0;i<7;i++)pa(`M${c+180+i*4.200} ${f-14-i*20}h36`,0,'#a9653d',5);barrier(c+118,f+22,96);cone(c+50,f+24,1.200);cone(c+190,f+40,1.350);cone(c-110,f+44,1.350);rr(c-262,f+16,52,18,3,'#c9553b');rr(c-250,f+2,44,15,3,'#dd7355')};
const wayOut=(X,F)=>{const x=0,f=0;g.save();g.translate(X,F);g.scale(.87,.87);rr(x-38,f-124,76,128,5,'#fffaf0');rr(x-32,f-118,64,122,3,'#2c8f8a');clip(`M${x-32} ${f-118}h64v122h-64z`,()=>poly('rgb(20 50 60/.18)',x+12,f-118,x+32,f-118,x+32,f+4,x+12,f+4));rr(x-21,f-108,42,40,4,'#fffaf0');const sky=[['#a9e3ee','#6db257'],['#f7a98a','#5f8f52'],['#3a3f86','#2d5a5a']][tod];rr(x-17,f-104,34,32,2,sky[0]);rr(x-17,f-83,34,11,2,sky[1]);g.fillStyle='#fffaf0';g.fillRect(x-1.500,f-104,3,32);rr(x-21,f-56,42,46,3,'rgb(255 255 255/.14)');el(x+23,f-52,4.500,4.500,'#ffd76f');
  rr(x-30,f-152,60,23,5,INK);rr(x-27,f-149,54,17,3,'#3fa35a');text('Exit',x-7,f-140,15,'#fff');pa(`M${x+11} ${f-140.500}h10M${x+17} ${f-145}l5 4.500l-5 4.500`,0,'#fff',2.400);rr(x-36,f+9,72,12,4,'#a9553d');rr(x-31,f+11,62,8,3,'#c9775b');g.restore()};
const SET={
  articles(w,f){siteRoom(w,f,1)},
  about(w,f){const c=w/2;pane(c-60,f-150,92,82);shelf(c-230,f-92,120);shelf(c-230,f-140,120);rr(c-250,f-56,104,42,16,'#e5503f');rr(c-258,f-38,28,40,12,'#c43d2d');rr(c-166,f-38,28,40,12,'#c43d2d');rr(c-236,f-26,76,22,8,'#f98a76');el(c+30,f+42,130,20,'#f2604d');el(c+30,f+42,104,14,'#ffe1b0');plant(c+110,f+6);rr(c+158,f-96,86,100,8,'#8a6a75');rr(c+150,f-104,102,14,5,'#a9653d');pa(`M${c+174} ${f+4}v-46a27 27 0 0 1 54 0v46z`,'#3b2340');pa(`M${c+186} ${f+4}q-4-22 14-38q20 18 14 38z`,'#ff9a3d');pa(`M${c+193} ${f+4}q0-12 8-20q9 10 7 20z`,'#ffe07a')},
  works(w,f){if(SHUT('works'))return siteRoom(w,f,0);const c=w/2;[['#f2604d','#ffc94a'],['#34b3a0','#fff6e3'],['#8d5fc9','#ffc4d2']].forEach(([a,b],i)=>{const x=c-130+i*92,y=f-150+(i%2)*12;rr(x-5,y-5,78,68,4,'#fffaf0');rr(x,y,68,58,2,a);el(x+34,y+32,17,17,b);poly(b,x,y+58,x+24,y+36,x+48,y+58)});rr(c-262,f-48,120,10,4,'#c57f4a');rr(c-254,f-38,9,42,2,'#8a5a44');rr(c-160,f-38,9,42,2,'#8a5a44');rr(c-248,f-78,40,30,4,INK);rr(c-244,f-74,32,22,2,'#7fd3e8');rr(c-190,f-66,8,18,2,'#f2604d');rr(c-178,f-70,8,22,2,'#ffc94a');rr(c+160,f-60,84,64,6,'#c58a53');rr(c+160,f-60,84,12,4,'#dba46a');rr(c+176,f-96,54,36,5,'#dba46a');pa(`M${c+203} ${f-96}v36`,0,'#fff0d2',7);el(c,f+42,140,18,'#3f7fd6')},
  sketches(w,f){const c=w/2;[[-262,-150,92,70,'#f2604d','#ffc94a'],[-146,-158,64,84,'#34b3a0','#fff6e3'],[-58,-146,96,66,'#3f7fd6','#ffc4d2'],[62,-158,64,84,'#ffc94a','#f2604d']].forEach(([x,y,a,b,p,q],i)=>{rr(c+x-6,f+y-6,a+12,b+12,3,'#d9a24e');rr(c+x-2,f+y-2,a+4,b+4,2,'#fffaf0');clip(`M${c+x+4} ${f+y+4}h${a-8}v${b-8}h${8-a}z`,()=>{rr(c+x,f+y,a,b,0,p);i%2?poly(q,c+x+4,f+y+b,c+x+a/2,f+y+18,c+x+a-4,f+y+b):el(c+x+a*.62,f+y+b*.62,b*.36,b*.36,q)})});
    rr(c+164,f-54,56,58,4,'#fffaf0');rr(c+158,f-60,68,10,3,'#e4d3ee');rr(c+178,f-92,28,32,[14,14,6,6],'#2c8f8a');rr(c+184,f-104,16,14,4,'#2c8f8a');el(c+192,f-78,8,8,'#ffc94a');
    for(const x of[-230,-120,-10])pa(`M${c+x} ${f+4}v-34`,0,'#d9a24e',5),el(c+x,f-32,5,5,'#ffd76f');pa(`M${c-230} ${f-28}q55 26 110 0q55 26 110 0`,0,'#c43d2d',5);el(c,f+42,130,16,'#7449b0')},
  journey(w,f){const c=w/2;for(let i=0;i<9;i++){rr(c-250+i*26,f-14-i*19,46,9,3,'#a9653d');pa(`M${c-228+i*26} ${f-14-i*19}v-44`,0,INK,3)}pa(`M${c-228} ${f-58}L${c-20} ${f-210}`,0,'#c57f4a',7);pane(c+40,f-140,64,76);rr(c+160,f-34,74,38,5,'#8a5a44');rr(c+176,f-110,42,76,8,'#ffe58a');rr(c+170,f-118,54,12,5,INK);rr(c+170,f-42,54,10,4,INK);pa(`M${c+190} ${f-106}v64M${c+204} ${f-106}v64`,0,INK,3);el(c+20,f+42,120,16,'#e5503f')},
  contact(w,f){const c=w/2;rr(c-250,f-150,150,96,6,'#a9653d');for(let i=0;i<15;i++){const x=c-243+(i%5)*28,y=f-144+(i/5|0)*29;rr(x,y,24,24,3,'#6d4437');if(i%4!=1)rr(x+3,y+10,18,12,2,['#fff6e3','#ffc4d2','#bfe3f5'][i%3])}rr(c-262,f-46,174,50,6,'#3f7fd6');rr(c-270,f-52,190,11,5,'#c57f4a');rr(c-236,f-66,26,14,3,'#fff6e3');pane(c+10,f-144,96,80);rr(c+160,f-86,60,90,[30,30,6,6],'#e5503f');rr(c+172,f-58,36,7,3,INK);rr(c+174,f-42,32,20,3,'#fff6e3');el(c+30,f+42,130,18,'#eda71f')}
};
const ROOMC={about:['#ffe2b8','#f6c795'],works:['#5f93dd','#9cc4ee'],articles:['#f7dfb8','#f3cf9f'],sketches:['#a57fda','#d9c3f0'],journey:['#fff0dd','#f7b8a4'],contact:['#fff0c8','#ffd98a']};
function drawRoom(dt){const c=$('stage'),w=c.clientWidth,h=c.clientHeight,d=view.d;if(c.width!=w*d|0||c.height!=(h*d|0)){c.width=w*d;c.height=h*d}g=c.getContext('2d');const z=Math.min(h/250,w/640),W2=w/z,H2=h/z,f=H2-62-(coarse.matches?clamp(66/z-62,0,Math.max(0,H2-300)):0);g.setTransform(d*z,0,0,d*z,0,0);const[a,b]=ROOMC[inside];g.fillStyle=a;g.fillRect(0,0,W2,H2);for(let x=(W2/2)%44-44;x<W2;x+=44){g.fillStyle='rgb(255 255 255/.12)';g.fillRect(x,0,22,f)}g.fillStyle='#fffaf0';g.fillRect(0,f-9,W2,9);g.fillStyle=b;g.fillRect(0,f,W2,Math.max(80,H2-f));g.fillStyle='rgb(80 30 60/.1)';g.fillRect(0,f,W2,7);for(let y=f+22;y<H2;y+=22)g.fillRect(0,y,W2,2);
  SET[inside](W2,f);const dr=stage.max=(W2-56)/W2;wayOut(dr*W2,f);if(stage.x>=dr-.006){stage.x=stage.to=.5;leave();return}const dx=stage.to-stage.x,mv=Math.abs(dx)>.004;if(mv){const o=Math.floor(stage.ph/Math.PI);stage.ph+=dt*11;stage.x+=Math.sign(dx)*Math.min(Math.abs(dx),200*dt/W2);stage.dir=dx<0?2:3;if(Math.floor(stage.ph/Math.PI)!=o)sfx.step(3)}else stage.dir=0;g.save();g.translate(stage.x*W2,f+42);g.scale(1.300,1.300);me(0,0,stage.dir,stage.ph,mv,SHUT(inside)?{ht:'helmet'}:null);g.restore()}
$('stage').onclick=e=>{const x=e.offsetX/e.target.clientWidth,m=stage.max||.92;stage.to=x>m-.07*640/Math.max(640,e.target.clientWidth)?m:clamp(x,.06,m-.08)};

/* ---------- the museum: walk the wall, step up to a picture, look over your own shoulder ---------- */
const BLANK=[['#f2b8c6',4/3],['#ffd98a',3/4],['#a9dcc9',3/2],['#b9d3f5',1],['#f7c3a4',3/4],['#d9c3f0',4/3]].map(([c,q])=>({t:'Coming soon',d:'This frame is waiting for its picture.',c,q}));
const pics=()=>ME.gallery.length?ME.gallery:BLANK;
const mus={x:200,to:200,ph:0,dir:0,v:0,then:null};
function drawMus(dt){const c=$('walker'),hall=$('hall');if(!c)return;const H=hall.clientHeight,s=Math.min(H*.25,200)/80,cw=130*s,ch=100*s,d=view.d;if(c.width!=Math.round(cw*d)){c.width=Math.round(cw*d);c.height=Math.round(ch*d);c.style.width=cw+'px';c.style.height=ch+'px'}
  const dx=mus.to-mus.x;if(Math.abs(dx)>2){const o=Math.floor(mus.ph/Math.PI);mus.ph+=dt*12;mus.dir=dx<0?2:3;mus.x+=Math.sign(dx)*Math.min(Math.abs(dx),mus.v*dt);if(Math.floor(mus.ph/Math.PI)!=o)sfx.step(3);const l=mus.x-hall.clientWidth/2;hall.scrollLeft+=(l-hall.scrollLeft)*Math.min(1,dt*6)}
  else if(mus.then){mus.dir=1;const f=mus.then;mus.then=null;f()}else if(mus.dir>1)mus.dir=0;
  const mv=Math.abs(mus.to-mus.x)>2;c.style.transform=`translateX(${mus.x-cw/2}px)`;g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(d*s,0,0,d*s,c.width/2,c.height-8*d*s);me(0,0,mus.dir,mus.ph,mv)}
const doorX=()=>$('way').offsetLeft+$('way').offsetWidth/2,musOut=()=>musGo(doorX(),()=>inside=='sketches'&&leave());
const musGo=(x,then)=>{if(!then&&x>doorX()-60)return musOut();mus.to=clamp(x,50,$('wall').offsetWidth-50);mus.v=Math.max(300,Math.abs(mus.to-mus.x)/1.100);mus.then=then||null;if(calm)mus.x=mus.to};
/* your character from behind, big */
function drawBack(w){const c=$('back'),u=w/240,d=view.d,h=345*u;c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';g=c.getContext('2d');g.setTransform(d*u,0,0,d*u,w*d/2,h*d-70*d*u);const m=world.me||{};if(heroOn()){g.imageSmoothingQuality='high';g.translate(0,190);heroBit(3,1.1);return}if(m.art&&IMG[m.art]){put(artSp(m.art,300),0,70);return}
  const K={...LOOK,...m.look},hr=K.hair,hd=shade(hr,-.28),hl=shade(hr,.16),hc=K.hat;let sc=scarf,sd='rgb(60 20 70/.22)';if(sc=='rainbow'){sc=g.createLinearGradient(-60,0,60,0);['#f2604d','#ffc94a','#34b3a0','#3f7fd6','#8d5fc9'].forEach((q,i)=>sc.addColorStop(i/4,q))}
  const coat='M-120 75Q-122-22-54-58Q0-76 54-58Q122-22 120 75Z';pa(coat,K.coat);clip(coat,()=>{pa('M46-70Q84-20 74 80H140V-70Z',shade(K.coat,-.13));pa('M-120 80Q-110-10-70-40',0,shade(K.coat,.5),8);pa('M-82 80Q-84 34-74 6M82 80Q84 34 76 6',0,shade(K.coat,-.22),4);pa('M52-66L-92 84',0,'#8a4f2e',15);pa('M50-66L-94 84',0,'#b9713f',9)});
  if(K.hs=='short'||K.hs=='bun'){rr(-24,-108,48,50,12,shade(K.sk,-.1));el(-62,-138,10,15,K.sk);el(62,-138,10,15,shade(K.sk,-.12))}
  const tail='M-18-50L24-52Q30 0 38 46L-8 52Q-14 0-18-50Z';pa(tail,sc);clip(tail,()=>{pa('M12-60Q16 0 24 60H50V-60Z',sd)});for(let i=0;i<5;i++)pa(`M${-5+i*10} ${51-i*1.200}v11`,0,sc,5);
  const wrap='M-60-92Q0-62 60-92Q70-66 62-42Q0-8-62-42Q-70-66-60-92Z';pa(wrap,sc);clip(wrap,()=>{pa('M20-90Q80-90 80-20H10Q34-50 20-90Z',sd);pa('M-62-66Q0-36 64-68M-54-50Q0-22 40-42',0,sd,4)});
  const bob=K.hs=='short'||K.hs=='bun'?'M-62-150Q-66-228 0-230Q66-228 62-150Q58-108 38-98Q0-88-38-98Q-58-108-62-150Z':K.hs=='long'?'M-70-150Q-74-230 0-232Q74-230 70-150Q82-60 66 14Q0 30-66 14Q-82-60-70-150Z':'M-70-150Q-74-230 0-232Q74-230 70-150Q78-96 56-74Q0-56-56-74Q-78-96-70-150Z';
  if(K.hs=='curly')for(let i=0;i<16;i++){const a=i/16*TAU;el(Math.cos(a)*60,-148+Math.sin(a)*66,22,22,i<5||i>13?hd:hr)}pa(bob,hr);const bt=K.hs=='long'?14:K.hs=='bob'?-70:-98;clip(bob,()=>{pa(`M28-235Q52-150 40 ${bt+16}H100V-235Z`,hd);for(const x of[-46,-26,-6,16,38])pa(`M${x*.5}-226Q${x*1.200}-150 ${x} ${bt+4}`,0,'rgb(20 5 25/.22)',3);pa('M-52-176Q-30-160 6-164',0,hl,9);pa('M-54-158Q-40-150-22-148',0,hl,5)});
  if(K.hs=='bun'){el(0,-238,30,27,hr);pa('M-14-246Q0-256 14-244M-18-232Q0-222 18-234',0,hd,4)}
  if(K.ht=='beret'){g.save();g.translate(-4,-206);g.rotate(-.07);el(0,14,68,13,shade(hc,-.35));el(0,-6,84,37,hc);g.beginPath();g.ellipse(0,-6,84,37,0,0,TAU);g.save();g.clip();pa('M24-60Q60-10 30 50H110V-60Z',shade(hc,-.2));el(-26,-22,42,15,shade(hc,.22));g.restore();pa('M0-40Q3-52 9-55',0,shade(hc,-.3),8);g.restore()}
  else if(K.ht=='beanie'){pa('M-72-170Q-72-258 0-258Q72-258 72-170Z',hc);pa('M30-250Q70-220 72-170H40Z',shade(hc,-.2));rr(-76,-186,152,30,13,shade(hc,.18));for(let x=-62;x<70;x+=16)pa(`M${x}-182v22`,0,'rgb(40 10 50/.18)',3);el(0,-262,19,19,shade(hc,.25))}
  else if(K.ht=='straw'){el(0,-182,114,31,shade(hc,-.18));el(0,-188,114,29,hc);pa('M-60-190Q-58-262 0-262Q58-262 60-190Q0-172-60-190Z',shade(hc,.16));pa('M-60-196Q0-176 60-196',0,shade(hc,-.45),15)}
  else if(K.ht=='cap'){pa('M-70-168Q-70-250 0-250Q70-250 70-168Q0-152-70-168Z',hc);pa('M0-250V-160',0,shade(hc,-.25),4);pa('M-26-160Q0-196 26-160Z',hr);el(0,-251,7,5,shade(hc,-.3))}}
let vi=0;
function viewLay(){const dl=$('viewer');if(!dl.open)return;const W=dl.clientWidth,H=dl.clientHeight,nar=W<760,p=pics()[vi],im=dl.querySelector('.big img'),q=p.w?p.w/p.h:im?.naturalWidth?im.naturalWidth/im.naturalHeight:p.q||1.300,fr=nar?12:20,mt=nar?14:26,e=fr+mt,cw=nar?Math.min(W*.5,H*.3):Math.min(W*.34,H*.62),ch=cw*345/240;drawBack(cw);
  /* the character may cover the frame and its mount, never the picture */
  const L=nar?14+e:cw*.93-e*.75+e,T=(nar?74:46)+e,Rr=nar?W-14-e:W-e-268,B=nar?H-ch+e*.7-e:H-92-e;let w=Rr-L,hh=w/q;if(hh>B-T){hh=B-T;w=hh*q}const x=nar?(W-w)/2:L+(Rr-L-w)*.25,y=T+(B-T-hh)/2,b=dl.querySelector('.big'),t=dl.querySelector('.tag');
  Object.assign(b.style,{left:x-e+'px',top:y-e+'px',width:w+2*e+'px',height:hh+2*e+'px',borderWidth:fr+'px',padding:mt+'px'});
  nar?Object.assign(t.style,{left:cw*.98+'px',right:'14px',top:y+hh+e+18+'px',width:'auto'}):Object.assign(t.style,{left:x+w+e+26+'px',top:Math.max(76,y+hh*.35)+'px',width:'226px',right:'auto'})}
function look(i){const l=pics(),dl=$('viewer');vi=(i+l.length)%l.length;const p=l[vi];dl.innerHTML=`<div class="big">${p.src?`<img src="${esc(p.src)}" alt="${esc(p.t+'. '+(p.d||''))}" style="background:#ece4d2 url('${esc(p.small||p.src)}') center/contain no-repeat">`:`<i style="background:${p.c}"></i>`}</div><div class="tag"><h3>${esc(p.t)}</h3>${p.d?`<p>${esc(p.d)}</p>`:''}</div><canvas id="back"></canvas><div class="go"><button class="btn alt" data-v="-1">Previous</button><button class="btn alt" data-v="1">Next</button></div><button class="btn shut" data-v="0">Back to the wall</button>`;
  if(!dl.open)dl.showModal();dl.tabIndex=-1;dl.focus();const im=dl.querySelector('img');if(im&&!im.complete)im.onload=viewLay;viewLay();for(const n of[1,-1]){const z=l[(vi+n+l.length)%l.length];if(z.src)new Image().src=z.src}puff(500,.12,.12,0,2);beep(hz(72+vi%5*2),.5,.08,'triangle');
  const f=document.querySelectorAll('.pic')[vi];if(f){mus.x=mus.to=f.offsetLeft+f.offsetWidth/2;mus.dir=1;$('hall').scrollLeft=mus.x-$('hall').clientWidth/2}}
$('viewer').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.dataset.v=='0'){sfx.ui();$('viewer').close()}else look(vi+ +b.dataset.v)};
$('viewer').onkeydown=e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();look(vi+(e.key=='ArrowLeft'?-1:1))}};
addEventListener('resize',viewLay);

/* ---------- pages inside the houses ---------- */
const ART={
radio:'<path fill="#f2604d" d="M0 0h400v300H0z"/><circle cx="200" cy="150" r="92" fill="#ffd27a"/><g fill="#1f5f7a">'+[150,172,196,222,250,280].map((y,i)=>`<path d="M0 ${y}q50-${14-i} 100 0t100 0t100 0t100 0v${7+i*2.500}q-50 ${14-i}-100 0t-100 0t-100 0t-100 0z"/>`).join('')+'</g><path d="M200 58V22M182 36q18-18 36 0M170 24q30-30 60 0" fill="none" stroke="#fff6e3" stroke-width="6" stroke-linecap="round"/>',
weather:'<path fill="#bfe3f5" d="M0 0h400v300H0z"/><path fill="#fff" d="m40 210 60-90 60 90z"/><path fill="#dcecf5" d="m100 120 60 90h-60z"/><path fill="#ffc94a" d="m270 40 50 22 22 50-22 50-50 22-50-22-22-50 22-50z"/><path fill="#f0a92a" d="M270 40v144l50-22 22-50-22-50z"/><path fill="#fff" d="m150 230 40-50 50 10 40-34 60 74z"/><path fill="#d3e4f0" d="m240 190 40-34 60 74h-90z"/><path fill="#3f7fd6" d="M0 230h400v70H0z"/><path fill="#326bb8" d="m0 230 50 70h50l50-70 50 70h50l50-70 50 70h50v-70z"/>',
night:'<path fill="#232552" d="M0 0h400v300H0z"/><circle cx="330" cy="58" r="26" fill="#fff0c0"/><path fill="#3a3b78" d="M0 170h110v130H0zM300 140h100v160H300z"/><path fill="#51509a" d="M95 50h215v250H95z"/><path fill="#454489" d="M260 50h50v250h-50z"/>'+Array.from({length:30},(_,i)=>`<rect x="${112+(i%5)*37}" y="${68+(i/5|0)*37}" width="22" height="24" rx="2" fill="${[3,9,11,17,22,28].includes(i)?'#ffd166':i==13?'#ff8fa3':'#38386f'}"/>`).join('')+'<path fill="#232552" d="M197 166q3-13 9-13t9 13zM202 147l3-5 5 5z"/>',
moth:'<path fill="#f3e3c3" d="M0 0h400v300H0z"/><circle cx="200" cy="140" r="120" fill="#ffd97a"/><g id="m"><path fill="#7d5a78" d="M200 120Q130 40 50 80q-6 70 60 96 60 14 90-20z"/><path fill="#a98299" d="M200 160q-60 10-80 40 0 50 40 54 36-20 40-70z"/><path fill="#f3e3c3" d="M78 92q30-6 60 20-40 4-60-20z"/><circle cx="140" cy="140" r="17" fill="#3b2340"/><circle cx="140" cy="140" r="8" fill="#ff9a5c"/></g><use href="#m" transform="matrix(-1 0 0 1 400 0)"/><ellipse cx="200" cy="165" rx="14" ry="56" fill="#3b2340"/><path d="M194 112q-14-34-40-42M206 112q14-34 40-42" fill="none" stroke="#3b2340" stroke-width="5" stroke-linecap="round"/>',
fruit:'<path fill="#2c8f8a" d="M0 0h200v300H0z"/><path fill="#ffc4d2" d="M200 0h200v300H200z"/><circle cx="100" cy="100" r="58" fill="#ffc94a"/><path d="M100 42v116M42 100h116M59 59l82 82M141 59l-82 82" stroke="#fff6e3" stroke-width="6"/><path fill="#f2604d" d="M240 100a60 60 0 0 0 120 0z"/><path fill="#fff6e3" d="M252 100a48 48 0 0 0 96 0z"/><path fill="#c43d2d" d="M258 100a42 42 0 0 0 84 0z"/><path fill="#f2604d" d="M100 196q56-8 50 40-10 44-50 40-40 4-50-40-6-48 50-40z"/><path fill="#fff6e3" d="M96 196q0-20 22-26-2 22-22 26z"/><ellipse cx="300" cy="226" rx="38" ry="50" fill="#8d5fc9"/><path d="M280 196q-12 28 0 58" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>',
garden:'<path fill="#3b2a5c" d="M0 0h400v300H0z"/><path fill="#6a4a3f" d="M0 214h400v86H0z"/>'+[60,116,172,228,284,340].map((x,i)=>{const y=[150,96,130,70,116,160][i],c=['#f2604d','#ffc94a','#ff8fa3','#5ad0c0','#ffc94a','#a58bf0'][i];return`<path d="M${x} 226V${y}" stroke="#5eb35f" stroke-width="8"/><path fill="#5eb35f" d="M${x} 200q24-4 28-26-26 0-28 26z"/><circle cx="${x}" cy="${y}" r="24" fill="${c}"/><circle cx="${x}" cy="${y}" r="9" fill="#3b2a5c"/>`}).join('')+'<path d="M0 244h400M0 262h400M0 280h400" stroke="#8a6455" stroke-width="3"/>'};
const art=a=>`<svg class="art" viewBox="0 0 400 300" aria-hidden="true">${ART[a]}</svg>`;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const list=a=>`<ul>${a.map(([b,c])=>`<li><b>${b}</b><span>${c}</span></li>`).join('')}</ul>`;
const NOTE='<p class="note">Work in progress. Some details are still moving in.</p>';
const shut=(k,t)=>`<h2>${esc(PLACES[k].n)}</h2><div class="shut"><div class="tape"></div><div class="in"><h3>Under construction</h3><p>${t}</p><div class="row"><a class="btn" href="#contact">Get in touch</a><a class="btn alt" href="#sketches">Visit the museum</a></div></div><div class="tape"></div></div>`;
const ROOM={
about:()=>`<div class="pins"><div class="c1"><figure class="me pin">${ME.photo?`<img src="${esc(ME.photo)}" alt="${esc(ME.name)}">`:'<canvas id="selfie" width="600" height="720" role="img" aria-label="A drawing of '+esc(ME.name)+'"></canvas>'}<figcaption>${ME.photo?'That is me':'Me, more or less'}</figcaption></figure>
<div class="trip pin y"><div><svg viewBox="0 0 220 74" role="img" aria-label="From the mountains of Nepal to the UK by plane"><path fill="#17635f" d="M0 74 26 28l14 20 16-34 38 60z"/><path fill="#fffdf6" d="m26 28 7 11-6 4-8-3zM56 14l12 19-8 5-7-6-7 3z"/><path d="M78 40Q112 0 150 34" fill="none" stroke="#17635f" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/><path fill="#c43d2d" d="m108 10 20 6-18 9 3-8z"/><path fill="#17635f" d="M146 74q36-22 74 0z"/><path fill="#fffdf6" d="m176 66 4-34h12l4 34z"/><path fill="#c43d2d" d="M179 42h14l1 10h-16zM178 32q8-12 16 0z"/></svg><p><span>Nepal</span><span>UK</span></p></div><b>2025</b></div></div>
<article class="bio pin"><h2>Hello!</h2>${ME.about.map(p=>`<p>${p}</p>`).join('')}<p class="sig">${esc(ME.name.split(' ')[0])}</p></article>
<div class="c3"><section class="mail"><div class="letter pin y"><h3>Say hello back</h3><a class="ad" id="ad" href="mailto:${ME.email}">${ME.email}</a><button class="btn" id="copyad">Copy email</button><a class="btn alt" href="https://www.linkedin.com/in/manojrai-ux/">LinkedIn</a><br><a class="btn alt" href="#contact">Write a postcard</a></div><div class="env"><svg viewBox="0 0 320 190" aria-hidden="true"><path fill="#fff6e3" d="M0 20 160 118 320 20v170H0z"/><path fill="#ead9b8" d="M0 190 128 98l32 20 32-20 128 92z"/><path d="M5 26v159h310V26" fill="none" stroke="#c43d2d" stroke-width="10" stroke-dasharray="20 40"/><path d="M5 26v159h310V26" fill="none" stroke="#24509b" stroke-width="10" stroke-dasharray="20 40" stroke-dashoffset="-30"/><circle cx="160" cy="122" r="21" fill="#c43d2d"/><path d="M150 131v-17l10 10 10-10v17" fill="none" stroke="#ffd9d2" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg></div></section><p class="try pin y">What if I just tried this?</p></div></div>`,
articles:()=>!ME.articles.length?shut('articles','I am still writing. Articles will open here when they are ready.'):`<h2>${esc(PLACES.articles.n)}</h2><div class="floors">${ME.articles.map((a,i)=>`<article><b>${i+1}</b><div><h3><a href="${/^https:/.test(a.url)?esc(a.url):'#articles'}">${esc(a.t)}</a></h3><p>${esc(a.d)}</p></div></article>`).join('')}</div>`,
works:()=>!ME.showWorks?shut('works','I am building my case studies. They will open here when they are ready.')+``:`<h2>${esc(PLACES.works.n)}</h2><p class="lead">Pick a project off the wall for a closer look.</p><div class="wall">${ME.works.map((w,i)=>`<button class="frame" data-i="${i}">${art(w.a)}<h3>${w.t}</h3><span>${w.k}, ${w.y}</span></button>`).join('')}</div>${NOTE}`,
sketches:()=>`<div id="hall" tabindex="0" aria-label="Museum wall"><div id="wall"><div class="intro"><h2>${esc(PLACES.sketches.n)}</h2><p>${ME.gallery.length?'My pictures and art. Click one to step up to it.':'My pictures and art are on their way. Click a frame to step up to it.'}</p></div>${pics().map((p,i)=>`<button class="pic" data-i="${i}" aria-label="Look at ${esc(p.t)}"><span class="fr">${p.src?`<img src="${esc(p.small||p.src)}" alt="" ${p.w?`width="${+p.w}" height="${+p.h}"`:''}>`:`<i style="background:${p.c};aspect-ratio:${p.q}"></i>`}</span><b>${esc(p.t)}</b></button>`).join('')}<canvas id="nook" width="600" height="380"></canvas><button id="way" aria-label="Exit"><canvas width="240" height="480"></canvas></button><canvas id="walker"></canvas></div></div>`,
journey:()=>`<h2>${esc(PLACES.journey.n)}</h2><p class="lead">Climb down from the lamp room: the newest light is at the top.</p><div class="floors">${ME.journey.map(([y,t,d])=>`<article><b>${y}</b><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div>`,
contact:()=>`<h2>${esc(PLACES.contact.n)}</h2><p class="lead">Write a postcard. It opens in your own email, ready to send.</p><form class="post" id="card"><div><label>Your name<input id="cn" autocomplete="name" value="${''}"></label><label>Message<textarea id="cm" rows="6"></textarea></label><div class="row"><a class="btn" id="mail" href="#">Open in email</a><button class="btn alt" type="submit">Copy message</button></div></div><aside><svg viewBox="0 0 96 112" aria-hidden="true"><path fill="#c43d2d" d="M4 4h88v104H4z"/><path fill="#bfe3f5" d="M12 12h72v88H12z"/><path fill="#2b9fa6" d="M12 78h72v22H12z"/><path fill="#fff" d="m38 80 5-46h10l5 46z"/><path fill="#c43d2d" d="M41 50h14l1 12H40zM41 34q7-12 14 0z"/><path d="M0 0h96v112H0z" fill="none" stroke="#fffdf6" stroke-width="7" stroke-dasharray="0 9.500" stroke-linecap="round"/></svg><h3>To ${ME.name}</h3><p>The island<br>The house with the red door</p><p>Or find me on <a href="https://www.linkedin.com/in/manojrai-ux/">LinkedIn</a></p><p>Or write directly:<br><a href="mailto:${ME.email}">${ME.email}</a></p></aside></form>${NOTE}`};
let draft={n:'',m:''},strokes=[];
const wire={
about(){const c=$('selfie');if(c){g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);const q=g.createLinearGradient(0,0,0,720);q.addColorStop(0,'#7cc7e0');q.addColorStop(1,'#ffe6b0');g.fillStyle=q;g.fillRect(0,0,600,720);el(470,120,46,46,'#fff6d8');poly('#7f93c4',-40,520,120,210,230,380,330,170,520,460,640,330,640,720,-40,720);poly('#fff',120,210,160,272,128,300,92,264);poly('#fff',330,170,392,264,350,296,318,262,286,262);poly('#5eb35f',0,520,180,440,420,520,600,470,600,720,0,720);poly('#459a55',0,620,300,540,600,610,600,720,0,720);g.save();g.translate(300,790);g.scale(7.400,7.400);const m=world.me||{};heroOn()?heroStill(84):m.art&&IMG[m.art]?put(artSp(m.art,78),0,0):player(0,0,0,0,false,scarf,m.look);g.restore()}
  $('copyad').onclick=async()=>{try{await navigator.clipboard.writeText(ME.email);sfx.stamp();$('copyad').textContent='Copied'}catch{getSelection().selectAllChildren($('ad'));toast('Selected. Now copy it.')}}},
works(){const dl=$('work');const open=i=>{const w=ME.works[i=(i+ME.works.length)%ME.works.length];sfx.ui();dl.innerHTML=`${art(w.a)}<h3>${w.t}</h3><p><b>${w.k}, ${w.y}.</b> ${w.r}</p><p>${w.d}</p><div class="row"><button class="btn alt" data-go="${i-1}">Previous</button><button class="btn alt" data-go="${i+1}">Next</button><button class="btn" data-go="x">Put it back</button></div>`;if(!dl.open)dl.showModal();dl.scrollTop=0};
  dl.onclick=e=>{const b=e.target.closest('[data-go]');if(b)b.dataset.go=='x'?dl.close():open(+b.dataset.go);else if(e.target==dl)dl.close()};document.querySelectorAll('.frame').forEach(b=>b.onclick=()=>open(+b.dataset.i))},
sketches(){const hall=$('hall');hall.scrollLeft=0;mus.x=mus.to=Math.min(170,hall.clientWidth*.42);mus.dir=0;mus.then=null;
  g=$('nook').getContext('2d');g.setTransform(2,0,0,2,0,0);plant(236,176);g.save();g.translate(100,176);g.scale(1.700,1.700);put(SP.bench,0,0);g.restore();
  g=$('way').firstElementChild.getContext('2d');g.setTransform(3.150,0,0,3.150,0,0);wayOut(38,133.500);
  $('wall').onclick=e=>{if(e.target.closest('#way')){sfx.ui();return musOut()}const b=e.target.closest('.pic');if(b){sfx.ui();musGo(b.offsetLeft+b.offsetWidth/2,()=>inside=='sketches'&&look(+b.dataset.i))}else musGo(e.clientX+hall.scrollLeft)};
  hall.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();hall.scrollLeft+=e.deltaY}},{passive:false})},
contact(){const n=$('cn'),m=$('cm'),body=()=>m.value+(n.value?'\n\n'+n.value:''),up=()=>{draft={n:n.value,m:m.value};$('mail').href=`mailto:${ME.email}?subject=${encodeURIComponent('A postcard from the island')}&body=${encodeURIComponent(body())}`};n.value=draft.n;m.value=draft.m;up();$('card').oninput=()=>{up();puff(1800,.03,.08,0,3)};$('mail').addEventListener('click',()=>sfx.stamp());
  $('card').onsubmit=async e=>{e.preventDefault();sfx.stamp();if(!m.value.trim()){toast('The card is still blank.');m.focus();return}try{await navigator.clipboard.writeText(body());toast('Copied. Paste it into an email to '+ME.email)}catch{m.select();toast('Select and copy the message, then email '+ME.email)}}}};
/* ---------- the board outside the museum: draw, sign it, and see what other people made ---------- */
const WALL=ME.wall&&ME.wall.url&&ME.wall.key?ME.wall:null;
let guests=[],mine=Array.isArray(saved.mine)?saved.mine:[],wallMsg='';
/* drawings from strangers are treated as plain data: only colours and numbers get through */
const cleanArt=a=>Array.isArray(a)?a.slice(0,400).map(q=>({c:hexOk(q?.c)?q.c:'#3b2340',p:(Array.isArray(q?.p)?q.p:[]).slice(0,1500).filter(Array.isArray).map(([x,y])=>[clamp(+x||0,0,960),clamp(+y||0,0,600)])})).filter(q=>q.p.length):[];
const wallApi=(path,o={})=>fetch(WALL.url.replace(/\/+$/,'')+'/rest/v1/'+path,{...o,headers:{apikey:WALL.key,'Content-Type':'application/json',...o.headers}});
const artSig=q=>q.name+'|'+q.strokes.map(s=>s.c+s.p.join()).join('|');
async function loadWall(){if(WALL)try{const r=await wallApi('drawings?select=id,name,strokes&order=created_at.desc&limit=40');if(!r.ok)throw r.status;guests=(await r.json()).map(q=>({name:String(q.name||'').slice(0,24),strokes:cleanArt(q.strokes)})).filter(q=>q.strokes.length);wallMsg='';const up=new Set(guests.map(artSig)),n=mine.length;mine=mine.filter(q=>!up.has(artSig(q)));if(mine.length!=n)store.set({...store.get(),mine})}catch{wallMsg='Other drawings could not load just now.'}
  hangLatest();wallDraw()}
const paintArt=(x,list,w,k)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,960,600);x.lineCap=x.lineJoin='round';x.lineWidth=w;for(const s of list){x.strokeStyle=s.c;x.beginPath();s.p.forEach(([a,b])=>x.lineTo(a,b));if(s.p.length==1)x.lineTo(s.p[0][0]+.1,s.p[0][1]);x.stroke()}};
const artPic=list=>{const c=document.createElement('canvas');c.width=360;c.height=225;const x=c.getContext('2d');x.scale(.375,.375);paintArt(x,list,14);return c};
function hangLatest(){const q=mine[0]||guests[0]||(saved.strokes?.length?{strokes:cleanArt(saved.strokes)}:null);doodle=q&&q.strokes.length?artPic(q.strokes):null}
function wallDraw(){const box=$('slide');if(!box)return;const all=[...mine.map(q=>({...q,me:1})),...guests],tr=document.createElement('div');tr.className='track';
  if(!all.length||wallMsg){const p=document.createElement('p');p.textContent=wallMsg||(WALL?'No drawings yet. Yours could be the first.':'No drawings yet. Put one up and it shows here.');box.replaceChildren(p);if(!all.length)return}else box.replaceChildren();
  const card=q=>{const f=document.createElement('figure'),n=document.createElement('figcaption');n.textContent=q.name;f.append(artPic(q.strokes),n);if(q.me&&WALL){const w=document.createElement('small');w.textContent='Waiting for a yes from '+ME.name.split(' ')[0];f.append(w)}return f};
  all.forEach(q=>tr.append(card(q)));box.append(tr);const H=box.clientHeight,h=tr.offsetHeight;
  if(calm){box.style.overflowY='auto';return}
  if(h>H){all.forEach(q=>{const f=card(q);f.setAttribute('aria-hidden','true');tr.append(f)});tr.style.setProperty('--a',-h+'px');tr.style.setProperty('--b','0px');tr.style.animationDuration=h/26+'s'}
  else{tr.style.setProperty('--a',-h+'px');tr.style.setProperty('--b',H+'px');tr.style.animationDuration=(h+H)/26+'s';tr.style.animationDelay=-(h+12)/26+'s'}}
/* until the shared wall is connected in content.js, say so first, then open the board */
function easelTalk(){if(WALL)return board();P.dir=1;P.mv=false;tell({n:'Drawing board',v:210,l:['Sharing drawings is coming soon. For now, your sketch stays on this device, just for you. Have fun!'],then:board})}
function board(){path=[];P.dir=1;P.mv=false;sfx.ui();const dl=$('boardd');dl.innerHTML=`<div class="xbar"><button id="padx" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"><section><h3>Draw on the board</h3><canvas id="pad" width="960" height="600" aria-label="Drawing board"></canvas><div class="row">${['#3b2340',...DYE.map(d=>d[1])].map((c,i)=>`<button class="ink" style="background:${c}" data-c="${c}" aria-label="${i?DYE[i-1][0]:'Ink'}" aria-pressed="${!i}"></button>`).join('')}<button class="btn alt" id="undo">Undo</button><button class="btn alt" id="clear">Clear</button></div><label for="bname">Your name<input id="bname" type="text" maxlength="24" autocomplete="nickname"></label><p id="bmsg" role="status">${WALL?ME.name.split(' ')[0]+' checks each drawing before everyone can see it. Your name is shown with it.':'Sharing is coming soon. For now, drawings are only saved in this browser.'}</p><div class="row"><button class="btn" id="hang">Put it up</button></div></section><section class="others"><h3>${WALL?'Drawn by visitors':'Your drawings'}</h3><div id="slide" tabindex="0" aria-label="${WALL?'Drawings by visitors':'Your drawings'}"></div></section></div>`;dl.showModal();$('pad').tabIndex=-1;$('pad').focus({preventScroll:true});dl.scrollTop=0;
  const pad=$('pad'),x=pad.getContext('2d'),nm=$('bname'),msg=(t,bad)=>{$('bmsg').textContent=t;$('bmsg').className=bad?'bad':''};nm.value=store.get().bname||'';let col='#3b2340',cur=null,sn=0;const paint=()=>paintArt(x,strokes,12);paint();wallDraw();loadWall();
  const at=e=>{const r=pad.getBoundingClientRect();return[clamp(Math.round((e.clientX-r.left)/r.width*960),0,960),clamp(Math.round((e.clientY-r.top)/r.height*600),0,600)]};
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);cur={c:col,p:[at(e)]};strokes.push(cur);paint()};pad.onpointermove=e=>{if(!cur)return;const q=at(e),l=cur.p[cur.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])<5)return;cur.p.push(q);paint();if(performance.now()-sn>55){sn=performance.now();puff(2400+Math.random()*900,.07,.09,0,1.200)}};pad.onpointerup=pad.onpointercancel=()=>cur=null;
  dl.querySelectorAll('.ink').forEach(b=>b.onclick=()=>{col=b.dataset.c;beep(hz(72+[...b.parentNode.children].indexOf(b)*2),.2,.1,'triangle');dl.querySelectorAll('.ink').forEach(q=>q.ariaPressed=q==b)});
  $('undo').onclick=()=>{strokes.pop();sfx.ui();paint()};$('clear').onclick=()=>{strokes=[];sfx.shake();paint()};$('padx').onclick=()=>{sfx.ui();dl.close()};
  $('hang').onclick=async()=>{const b=$('hang'),name=nm.value.trim().replace(/\s+/g,' ');if(!strokes.length)return msg('The board is still empty. Draw something first.',1);if(!name){msg(WALL?'Add your name so people know who drew it.':'Add your name to sign it.',1);return nm.focus()}const art={name,strokes:cleanArt(strokes)};if(JSON.stringify(art.strokes).length>58000)return msg('That is a very detailed one. Undo a few lines and try again.',1);
    b.disabled=true;if(WALL){b.textContent='Sending';try{const r=await wallApi('drawings',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(art)});if(!r.ok)throw r.status}catch{b.disabled=false;b.textContent='Put it up';return msg('It did not send. Your drawing is still here, so please try again in a moment.',1)}}
    mine=[art,...mine].slice(0,12);store.set({...store.get(),mine,bname:name});strokes=[];hangLatest();sfx.get();burst(1730,490,DYE.map(d=>d[1]),40);if(!dl.open||!$('slide'))return;paint();wallDraw();b.disabled=false;b.textContent='Put it up';msg(WALL?'Thank you, '+name+'! It joins the others once '+ME.name.split(' ')[0]+' says yes.':'It is up! Saved in this browser.')}}

/* ---------- start ---------- */
size();$('twelcome').textContent=ME.welcome;$('tname').textContent=ME.island;$('trole').textContent=ME.role;setSound(true);
const nav=document.createElement('nav');nav.id='tabs';nav.ariaLabel='Portfolio sections';const navDraw=()=>{nav.innerHTML=Object.entries(PLACES).map(([k,p])=>`<a href="#${k}"><svg viewBox="0 0 32 28" aria-hidden="true">${k=='about'?'<path d="M7 12v15M25 12v15" stroke="#3b2340" stroke-width="3"/><rect x="3" y="8" width="26" height="14" rx="2" fill="#1f7a74" stroke="#3b2340" stroke-width="2"/><path d="M7 11h6v7H7zM15 11h9v3h-9zM15 16h9v3h-9z" fill="#fff6e3"/><path d="M1 9 16 1l15 8z" fill="'+p.c+'" stroke="#3b2340" stroke-width="2" stroke-linejoin="round"/>':k=='journey'?'<path d="m11 27 2-19h6l2 19z" fill="#fff" stroke="#3b2340" stroke-width="2"/><path d="M12.300 14h7.400l.6 6h-8.600z" fill="'+p.c+'"/><path d="M11 8q5-10 10 0z" fill="'+p.c+'" stroke="#3b2340" stroke-width="2"/>':`<path d="M6 13h20v14H6z" fill="#fff6e3" stroke="#3b2340" stroke-width="2"/><path d="M2 14 8 3h16l6 11z" fill="${p.c}" stroke="#3b2340" stroke-width="2" stroke-linejoin="round"/><path d="M13 27v-6a3 3 0 0 1 6 0v6z" fill="#3b2340"/>`}${SHUT(k)?'<path d="m24.500 13-4 13h9l-4-13z" fill="#f07a2a" stroke="#3b2340" stroke-width="1.800" stroke-linejoin="round"/><path d="M19 26.500h12" stroke="#3b2340" stroke-width="2.600" stroke-linecap="round"/>':''}</svg>${esc(p.n)}${SHUT(k)?'<span class="sr"> (under construction)</span>':''}</a>`).join('');tabsNow()};$('hud').after(nav);
nav.onclick=e=>{const a=e.target.closest('a');if(a&&!SHUT(a.hash.slice(1)))sfx.door()};
async function boot(d={}){
  try{await Promise.race([Promise.all([document.fonts.load('800 22px Grandstander'),document.fonts.load('700 17px Nunito'),treesReady,hartReady,heroReady]),new Promise(r=>setTimeout(r,1500))])}catch{}
  buildSprites();if(d.world){world=d.world;dirty=true}await Promise.all(Object.keys(world.art).map(loadArt));buildWorld();navDraw();
  if(d.got){got=d.got;scarf=d.scarf;roseOut=d.roseOut;P.x=d.x;P.y=d.y;tod=d.tod;draft=d.draft||draft;setSound(d.soundOn!==false)}
  strokes=d.strokes||[];loadWall();
  if(d.playing)begin(true),$('jar').hidden=false;if(d.building&&ME.showBuild)openBuild();gate();if(PLACES[location.hash.slice(1)])hash();
  requestAnimationFrame(function f(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);touchPad();walkPad(dt);inside?inside=='about'?0:inside=='sketches'?drawMus(dt):drawRoom(dt):(draw(),overDraw());requestAnimationFrame(f)})}
/* ==================== BUILD MODE (owner and editors only) ==================== */
let dirty=false,undo=[],tab='things',drag=null,lastKey='',lastAt=0;
const NAMES={green:'Round tree',pink:'Blossom',gold:'Orange tree',pine:'Pine',bush:'Bush',lamp:'Lamp',bench:'Bench',fence:'Fence',board:'Noticeboard',site:'Building site',worksite:'Scaffolding',about:'Cottage',works:'Workshop',sketches:'A-frame',contact:'Shop',journey:'Lighthouse',duck:'Duck',hog:'Hedgehog',frog:'Frog',person:'Person'};
const DC0={green:'#5eb35f',pink:'#f695b0',gold:'#f27a0c',pine:'#2f7a5c',bush:'#62b862'};
const obj=(q=sel)=>!q?null:q.t=='item'?world.items[q.i]:q.t=='npc'?world.npcs[q.i]:q.t=='house'?world.houses[q.i]:world.me;
const snap=()=>JSON.stringify({...world,art:0});
const keep=()=>{undo.push(snap());if(undo.length>60)undo.shift()};
const draftSave=()=>{try{localStorage.setItem('island-draft',JSON.stringify({st:world.st||0,world}))}catch{}};
const touched=()=>{dirty=true;$('bsave').textContent='Save';clearTimeout(touched.t);touched.t=setTimeout(draftSave,500)};
function change(fn,land){keep();fn();touched();land?(buildWorld(),navDraw()):buildEnts();panel()}
function undoIt(){if(!undo.length)return toast('Nothing left to undo.');const art=world.art;world={...JSON.parse(undo.pop()),art};if(sel&&!obj())sel=null;touched();buildWorld();navDraw();panel()}
function openBuild(){if(building)return;over=false;$('mapbtn').ariaPressed=false;if(inside)hide(),location.hash='village';begin(true);building=true;sel=null;talk=null;$('talk').hidden=true;path=[];document.body.classList.add('building');$('panel').hidden=$('zoom').hidden=false;bz=innerWidth<=760?.5:.72;cam.x=clamp(P.x,600,1500);cam.y=clamp(P.y,500,1100);size();panel()}
function closeBuild(){building=false;sel=null;document.body.classList.remove('building');$('panel').hidden=$('zoom').hidden=true;$('jar').hidden=false;if(!can(P.x,P.y)){const q=route(P.x,P.y,P.x,P.y+1);if(!q.length){P.x=1050;P.y=880}}size()}
$('buildbtn').onclick=()=>{audio();sfx.door();openBuild()};$('bexit').onclick=()=>{sfx.leave();closeBuild();if(dirty)toast('Trying it out. Only you see these changes until you save.')};$('bundo').onclick=()=>{sfx.ui();undoIt()};
$('zoom').onclick=e=>{const b=e.target.closest('button');if(b)zoomBy(+b.dataset.z)};const zoomBy=k=>{bz=clamp(bz*k,.3,1.800);size()};
cv.addEventListener('wheel',e=>{if(building){e.preventDefault();zoomBy(e.deltaY<0?1.08:.926)}},{passive:false});

/* ---------- picking up and moving ---------- */
const same=(a,b)=>a&&b&&a.t==b.t&&a.i==b.i;
const bounds=e=>[e.x-e.bw*e.z/2,e.y-e.bh*e.z,e.bw*e.z,e.bh*e.z+6];
function outline(){const e=ents.find(e=>same(e.ref,sel));if(!e)return;const[x,y,w,h]=bounds(e);g.save();g.lineWidth=4/view.z;g.setLineDash([10/view.z,7/view.z]);g.strokeStyle='#fff';g.beginPath();g.roundRect(x-6,y-6,w+12,h+12,12);g.stroke();g.lineDashOffset=8/view.z;g.strokeStyle='#c43d2d';g.stroke();g.restore()}
function bDown(e){cv.setPointerCapture(e.pointerId);const[x,y]=world2(e),hits=ents.filter(q=>{if(!q.ref)return false;const[a,b,w,h]=bounds(q);return x>a&&x<a+w&&y>b&&y<b+h}).sort((a,b)=>b.y-a.y);const hit=hits.find(q=>same(q.ref,sel))||hits[0];
  if(hit){const was=sel;sel=hit.ref;drag={e:hit,dx:hit.x-x,dy:hit.y-y,sx:e.clientX,sy:e.clientY,before:snap()};if(!same(was,sel)){sfx.ui();panel()}}else drag={pan:1,sx:e.clientX,sy:e.clientY,cx:cam.x,cy:cam.y}}
function bMove(e){if(!drag)return;const far=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>4;if(!far&&!drag.go)return;drag.go=1;if(drag.pan){cam.x=clamp(drag.cx-(e.clientX-drag.sx)/view.z,-200,2300);cam.y=clamp(drag.cy-(e.clientY-drag.sy)/view.z,-50,1700);return}
  const[x,y]=world2(e),q=obj(drag.e.ref);q.x=drag.e.x=Math.round(clamp(x+drag.dx,-60,2160));q.y=drag.e.y=Math.round(clamp(y+drag.dy,60,1620));if(drag.e.npc){drag.e.npc.x=q.x;drag.e.npc.y=q.y}}
function bUp(){const d=drag;drag=null;if(!d)return;if(d.pan){if(!d.go&&sel){sel=null;panel()}return}if(d.go){undo.push(d.before);puff(500,.08,.25);touched();d.e.ref.t=='house'?buildWorld():buildEnts()}}
function buildKey(e){const q=obj(),m={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(!q||sel.t=='me')return;if(m){e.preventDefault();change(()=>{q.x+=m[0];q.y+=m[1]},sel.t=='house')}else if(e.key=='Delete'||e.key=='Backspace'){e.preventDefault();remove()}else if(e.key=='Escape'){sel=null;panel()}}
function remove(){if(sel?.t=='house')return toast('This house opens a section, so it stays. You can move or redesign it.');if(!sel||sel.t=='me')return;const s0=sel;sel=null;sfx.shake();change(()=>(s0.t=='item'?world.items:world.npcs).splice(s0.i,1))}
function add(it){let x=Math.round(cam.x),y=Math.round(cam.y+40);while(world.items.concat(world.npcs).some(q=>Math.abs(q.x-x)<20&&Math.abs(q.y-y)<16)){x+=46;y+=10}Object.assign(it,{x:clamp(x,-20,2120),y:clamp(y,90,1560)});sfx.get();const npc='l'in it,l=npc?world.npcs:world.items;change(()=>{l.push(it);sel={t:npc?'npc':'item',i:l.length-1}});toast('Added. Drag it where you want it.')}

/* ---------- the side panel ---------- */
const tile=(act,pv,name,on)=>`<button class="tile" data-do="${esc(act)}" ${on==null?'':`aria-pressed="${!!on}"`}><canvas width="160" height="160" data-pv="${esc(pv)}"></canvas>${esc(name)}</button>`;
const chips=(k,opts,v)=>`<div class="chips">${opts.map(([a,b])=>`<button data-set="${k}" data-v="${a}" aria-pressed="${a==v}">${b}</button>`).join('')}</div>`;
const col=(k,n,v)=>`<label>${n}<input type="color" id="c-${k.replace('.','-')}" data-k="${k}" value="${hexOk(v)?v:'#888888'}"></label>`;
const range=(v,a=.4,b=2.2)=>`<label class="f">Size<input type="range" id="f-size" data-k="s" min="${a}" max="${b}" step=".05" value="${+v||1}"></label>`;
const ownArt=(use,has)=>`<div class="chips"><button class="own" data-do="draw:${use}">Draw it</button><button class="own" data-do="up:${use}">Upload a picture</button>${has?`<button data-do="unart">Use the built-in one</button>`:''}</div>`;
const looks=L=>{L={...LOOK,scarf:'#34b3a0',...L};return`<h3>Colours</h3><div class="cols">${col('look.sk','Skin',L.sk)}${col('look.hair','Hair',L.hair)}${col('look.coat','Coat',L.coat)}${col('look.leg','Trousers',L.leg)}${col('look.hat','Hat',L.hat)}${sel.t=='npc'?col('look.scarf','Scarf',L.scarf):''}</div><h3>Hair</h3>${chips('look.hs',[['bob','Bob'],['short','Short'],['long','Long'],['curly','Curly'],['bun','Bun']],L.hs)}<h3>Hat</h3>${chips('look.ht',[['beret','Beret'],['beanie','Beanie'],['straw','Straw hat'],['cap','Cap'],['none','No hat']],L.ht)}`};
const myArt=u=>{const a=Object.entries(world.art).filter(([,q])=>q.use==u);return a.length?`<h3>Your art</h3><div class="grid">${a.map(([id,q])=>tile('art:'+id,'art:'+id,q.n)).join('')}</div>`:''};
const acts=del=>`<div class="chips" style="margin-top:16px"><button data-do="flip">Flip</button>${del?'<button data-do="dup">Duplicate</button><button data-do="del">Remove</button>':''}</div>`;
function inspector(){const q=obj();let h=`<div class="chips"><button data-do="back">Back to the list</button></div>`;
  if(sel.t=='me')return h+`<h3>Your character</h3><p>The one visitors walk around as.</p><div class="grid" style="margin:10px 0">${tile('noop','me','')}</div>${ownArt('me',q.art)}${range(q.s,.6,1.600)}${q.art?'':looks(q.look)}`;
  if(sel.t=='npc')return h+`<label class="f">Name<input type="text" id="f-n" maxlength="24" data-k="n" value="${esc(q.n)}"></label><label class="f">What they say, one line per bubble<textarea id="f-l" rows="4" data-k="l">${esc((q.l||[]).join('\n'))}</textarea></label><h3>Who they are</h3><div class="grid">${['person','duck','hog','frog'].map(k=>tile('kind:'+k,k=='person'?'npc':'crit:'+k,NAMES[k],!q.art&&q.k==k)).join('')}</div><h3>Or your own</h3>${ownArt('char',q.art)}${range(q.s)}${!q.art&&q.k=='person'?looks(q.look):''}${acts(1)}`;
  if(sel.t=='house'||q.a=='house')return h+`<label class="f">Sign${sel.t=='house'?' and tab name':''}<input type="text" id="f-n" maxlength="${sel.t=='house'?12:16}" data-k="n" value="${esc(q.n)}"></label><h3>Shape</h3><div class="grid">${Object.keys(HD).map(k=>tile('shape:'+k,`hs:${k}`,NAMES[k],!q.art&&q.shape==k)).join('')}</div><h3>Or your own</h3>${ownArt('house',q.art)}${q.art?'':`<h3>Paint</h3><div class="cols">${col('r','Roof',q.r)}${col('w','Walls',q.w)}${col('d','Door',q.d)}</div>`}${range(q.s,.5,1.500)}${acts(sel.t!='house')}`;
  return h+`<h3>${esc(world.art[q.a]?.n||NAMES[q.a])}</h3>${DC0[q.a]?`<div class="cols">${col('c','Leaves',q.c||DC0[q.a])}</div>`:''}${range(q.s,.4,2.400)}<label class="f">Message when someone looks at it (optional)<input type="text" id="f-m" maxlength="140" data-k="m" value="${esc(q.m)}"></label>${acts(1)}`}
function panel(){if(!building)return;const f=document.activeElement?.id,top=$('pbody').scrollTop,was=panel.s;panel.s=JSON.stringify(sel)+tab;
  document.querySelectorAll('#ptabs button').forEach(b=>b.ariaPressed=b.dataset.t==tab);
  $('pbody').innerHTML=sel?inspector():tab=='chars'?`<h3>Make your own</h3>${ownArt('newchar')}${myArt('char')}<h3>You</h3><div class="grid">${tile('me','me','Change')}</div><h3>Neighbours</h3><div class="grid">${world.npcs.map((n,i)=>tile('npc:'+i,'n:'+i,n.n)).join('')}</div><h3>Add someone</h3><div class="grid">${['person','duck','hog','frog'].map(k=>tile('newnpc:'+k,k=='person'?'person':'crit:'+k,NAMES[k])).join('')}</div>`
  :tab=='houses'?`<h3>Make your own</h3>${ownArt('newhouse')}${myArt('house')}<h3>Your five sections</h3><p>Pick one to repaint, reshape or replace it. Drag it on the map and its path follows.</p><div class="grid" style="margin-top:10px">${Object.keys(PLACES).map(k=>tile('sec:'+k,'sec:'+k,PLACES[k].n)).join('')}</div><h3>Add an extra house</h3><p>Decoration only.</p><div class="grid" style="margin-top:10px">${Object.keys(HD).map(k=>tile('newhouse:'+k,'hs:'+k,NAMES[k])).join('')}</div>`
  :`<p>Tap to add, then drag it into place. Tap anything on the map to change it.</p><h3>Make your own</h3>${ownArt('newthing')}${myArt('thing')}<h3>Trees and plants</h3><div class="grid">${[...TREEK,'bush'].map(k=>tile('new:'+k,'sp:'+k,NAMES[k])).join('')}</div><h3>Things</h3><div class="grid">${['lamp','bench','fence'].map(k=>tile('new:'+k,'sp:'+k,NAMES[k])).join('')}</div><h3>Start over</h3><div class="chips"><button data-do="clear">Clear all plants</button><button data-do="reset">Original island</button></div>`;
  $('pbody').scrollTop=was==panel.s?top:0;if(f&&was==panel.s)$(f)?.focus({preventScroll:true});previews()}
function previews(){document.querySelectorAll('#pbody [data-pv]').forEach(c=>{const[k,v]=c.dataset.pv.split(':'),o=g;g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,160,160);const fit=(s,bw,bh)=>{const z=Math.min(146/bw,146/bh);g.setTransform(z,0,0,z,80,80+bh*z/2-2);put(s,0,0)},ch=f=>{g.setTransform(1.700,0,0,1.700,80,146);f()};
  if(k=='sp')fit(SP[v],v=='lamp'?68:100,v=='lamp'?152:v=='bush'||v=='fence'||v=='bench'?56:140);else if(k=='hs')fit(houseSp(v,...HD[v],''),HW[v]+60,HH[v]+6);else if(k=='sec'){const q=world.houses[v];q.art&&IMG[q.art]?fit(artSp(q.art,100),artSp(q.art,100).w,100):fit(houseSp(q.shape,q.r,q.w,q.d,''),HW[q.shape]+60,HH[q.shape]+6)}
  else if(k=='art'){const s=artSp(v,100);if(!s.none)fit(s,s.w,100)}else if(k=='crit')ch(crit(v));else if(k=='person')ch(()=>player(0,0,0,0,false,'#34b3a0',{hs:'curly',ht:'none',coat:'#ffb52e',hair:'#2b2030',sk:'#a9673f'}));
  else if(k=='me')ch(()=>{const m=world.me;heroOn()?heroStill(76):m.art&&IMG[m.art]?put(artSp(m.art,76),0,0):player(0,0,0,0,false,scarf,m.look)});else if(k=='npc'||k=='n'){const n=k=='npc'?{...obj(),k:'person',art:0}:world.npcs[v];ch(()=>n.art&&IMG[n.art]?put(artSp(n.art,76),0,0):crit(n.k)?crit(n.k)():player(0,0,0,0,false,n.look?.scarf||'#34b3a0',n.look))}g=o})}
$('ptabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;sel=null;sfx.ui();panel()}};
const newUse={newchar:'char',newhouse:'house',newthing:'thing',char:'char',house:'house',me:'char'};
const DO={noop(){},back(){tab=sel.t=='item'?(obj().a=='house'?'houses':'things'):sel.t=='house'?'houses':'chars';sel=null;panel()},me(){sel={t:'me'};panel()},npc(i){sel={t:'npc',i:+i};const q=obj();cam.x=q.x;cam.y=q.y;panel()},sec(k){sel={t:'house',i:k};const q=obj();cam.x=q.x;cam.y=q.y-90;panel()},
  new(a){add({a})},newhouse(k){const[r,w,d]=HD[k];add({a:'house',shape:k,r,w,d,n:'',s:.8})},newnpc(k){add({k,n:NAMES[k],l:['Hello! I just moved in.'],...(k=='person'?{look:{hs:'curly',ht:'none',coat:'#ffb52e',hair:'#2b2030',sk:'#a9673f',scarf:'#34b3a0'}}:{})})},
  kind(k){const q=obj();change(()=>{q.k=k;delete q.art})},shape(k){const q=obj();change(()=>{const old=HD[q.shape];delete q.art;['r','w','d'].forEach((c,i)=>{if(q[c]==old[i])q[c]=HD[k][i]});q.shape=k},1)},unart(){const q=obj();change(()=>delete q.art,1)},
  flip(){const q=obj();change(()=>q.f=q.f?0:1)},dup(){const q=JSON.parse(JSON.stringify(obj()));delete q.rose;const l=sel.t=='npc'?world.npcs:world.items;q.x+=60;q.y+=18;change(()=>{l.push(q);sel={t:sel.t,i:l.length-1}})},del:remove,
  clear(){change(()=>world.items=world.items.filter(q=>!TREEK.includes(q.a)&&q.a!='bush'));toast('Plants cleared. Undo brings them back.')},reset(){const f=freshWorld();change(()=>{world={...f,art:world.art,st:world.st}},1);toast('Back to the original. Undo brings yours back.')},
  draw(u){studio(u)},up(u){upUse=u;$('file').value='';$('file').click()},art(id){place(id,'new'+world.art[id].use)}};
$('pbody').onclick=e=>{const b=e.target.closest('[data-do],[data-set]');if(!b)return;if(b.dataset.set){sfx.ui();const q=obj();return change(()=>setK(q,b.dataset.set,b.dataset.v))}const[k,...v]=b.dataset.do.split(':');sfx.ui();DO[k](v.join(':'))};
const setK=(q,k,v)=>{const[a,b]=k.split('.');b?(q[a]={...q[a],[b]:v}):q[a]=v};
$('pbody').oninput=e=>{const k=e.target.dataset.k;if(!k)return;const q=obj(),id=JSON.stringify(sel)+k,t=Date.now();if(id!=lastKey||t-lastAt>1200)keep();lastKey=id;lastAt=t;setK(q,k,k=='s'?+e.target.value:k=='l'?e.target.value.split('\n').slice(0,12):e.target.value);touched();
  if(sel.t=='house'&&(k=='n'||k=='r')){Object.assign(PLACES[sel.i],{n:q.n,c:q.r});navDraw()}cancelAnimationFrame(setK.r);setK.r=requestAnimationFrame(()=>{buildEnts();previews()})};
function place(id,use){if(use=='newthing')add({a:id});else if(use=='newhouse')add({a:'house',shape:'about',art:id,n:'',...Object.fromEntries(['r','w','d'].map((c,i)=>[c,HD.about[i]]))});else if(use=='newchar')add({k:'person',art:id,n:world.art[id].n,l:['Hello! I just moved in.']});else{const q=obj();if(q)change(()=>q.art=id,1)}}

/* ---------- art studio: draw or bring in a picture ---------- */
let upUse='',S=null;
const FORS={char:'character',house:'house',thing:'tree or object'};
function studio(use,pic){const kind=newUse[use];S={use,kind,ops:[],c:'#3b2340',w:14,tool:pic?'erase':'brush',mir:false,pic,clean:!!pic&&pic.solid};const d=$('studio');
  d.innerHTML=`<h3>${pic?'Your picture':'Draw your '+FORS[kind]}</h3><canvas id="easelc" width="640" height="640" aria-label="Drawing area"></canvas>
  <div class="row chips" id="stools">${[['brush','Brush'],['shape','Filled shape'],['erase','Eraser']].map(([a,b])=>`<button data-tool="${a}">${b}</button>`).join('')}<button data-w="6">Thin</button><button data-w="14">Medium</button><button data-w="34">Thick</button><button data-mir="1">Mirror</button>${pic?'<button data-clean="1">Remove background</button>':''}</div>
  <div class="row" id="sinks">${['#3b2340','#ffffff','#f2604d','#ffb52e','#5eb35f','#3f7fd6','#8d5fc9','#f695b0','#8a5a44','#d79a72'].map(c=>`<button class="ink" style="background:${c}" data-c="${c}" aria-label="Colour ${c}"></button>`).join('')}<input type="color" id="sc" value="#2c8f8a" aria-label="Any colour"></div>
  <div class="row"><input type="text" id="sname" maxlength="24" aria-label="Name" placeholder="Name it" style="flex:1 1 180px;margin:0"><button class="btn alt" data-x="undo">Undo</button><button class="btn alt" data-x="no">Cancel</button><button class="btn" data-x="ok">Add to island</button></div>`;
  d.showModal();const cvs=$('easelc'),x=cvs.getContext('2d');let cur=null;
  const marks=()=>{d.querySelectorAll('[data-tool]').forEach(b=>b.ariaPressed=b.dataset.tool==S.tool);d.querySelectorAll('[data-w]').forEach(b=>b.ariaPressed=+b.dataset.w==S.w);d.querySelectorAll('[data-c]').forEach(b=>b.ariaPressed=b.dataset.c==S.c);d.querySelectorAll('[data-mir]').forEach(b=>b.ariaPressed=S.mir);d.querySelectorAll('[data-clean]').forEach(b=>b.ariaPressed=S.clean)};
  const paint=()=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,640,640);if(pic)x.drawImage(S.clean?pic.cut:pic.raw,0,0);x.lineCap=x.lineJoin='round';for(const o of S.ops)for(const m of o.mir?[0,1]:[0]){x.setTransform(m?-1:1,0,0,1,m?640:0,0);x.globalCompositeOperation=o.tool=='erase'?'destination-out':'source-over';x.strokeStyle=x.fillStyle=o.c;x.lineWidth=o.w;x.beginPath();o.p.forEach(([a,b])=>x.lineTo(a,b));if(o.p.length==1)x.lineTo(o.p[0][0]+.1,o.p[0][1]);if(o.tool=='shape'){x.closePath();x.fill();x.lineWidth=3}x.stroke()}};
  const at=e=>{const r=cvs.getBoundingClientRect();return[(e.clientX-r.left)/r.width*640,(e.clientY-r.top)/r.height*640].map(Math.round)};
  cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);cur={tool:S.tool,c:S.c,w:S.w,mir:S.mir,p:[at(e)]};S.ops.push(cur);paint()};cvs.onpointermove=e=>{if(!cur)return;cur.p.push(at(e));paint();if(performance.now()-lastT>60){lastT=performance.now();puff(2400,.06,.07)}};cvs.onpointerup=cvs.onpointercancel=()=>cur=null;
  $('sc').oninput=e=>{S.c=e.target.value;if(S.tool=='erase')S.tool='brush';marks()};
  d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset;sfx.ui();if(q.tool)S.tool=q.tool;if(q.w)S.w=+q.w;if(q.c){S.c=q.c;if(S.tool=='erase')S.tool='brush'}if(q.mir)S.mir=!S.mir;if(q.clean){S.clean=!S.clean;paint()}marks();
    if(q.x=='undo'){S.ops.pop();paint()}if(q.x=='no')d.close();if(q.x=='ok'){const src=trim(cvs);if(!src)return toast2('Draw something first.');const id='a'+Date.now().toString(36);world.art[id]={n:$('sname').value.trim()||'My '+FORS[S.kind].split(' ')[0],use:S.kind,src};await loadArt(id);d.close();place(id,S.use)}};
  marks();paint()}
const toast2=t=>{$('sname').placeholder=t};
function trim(c){const x=c.getContext('2d'),w=c.width,h=c.height,d=x.getImageData(0,0,w,h).data;let a=w,b=h,r=-1,m=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>16){if(i<a)a=i;if(i>r)r=i;if(j<b)b=j;if(j>m)m=j}if(r<a)return null;const o=document.createElement('canvas');o.width=r-a+1;o.height=m-b+1;o.getContext('2d').drawImage(c,-a,-b);return o.toDataURL('image/webp',.9)}
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),m=new Image();try{m.src=url;await m.decode()}catch{URL.revokeObjectURL(url);return toast('That picture could not be opened. Try a PNG or JPEG.')}
  const w=m.naturalWidth||640,h=m.naturalHeight||640,k=Math.min(640/w,640/h),mk=()=>{const c=document.createElement('canvas');c.width=c.height=640;return c},raw=mk();const x=raw.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,(640-w*k)/2,640-h*k,w*k,h*k);URL.revokeObjectURL(url);
  const x0=Math.ceil((640-w*k)/2),y0=Math.ceil(640-h*k),x1=Math.floor(640-(640-w*k)/2)-1,y1=639,cut=mk(),D=x.getImageData(0,0,640,640),p=D.data,at=(i,j)=>(j*640+i)*4;
  const q0=[at(x0+2,y0+2),at(x1-2,y0+2)],solid=q0.every(o=>p[o+3]>240);
  if(solid){const seen=new Uint8Array(409600),Q=[];const ref=q0.map(o=>[p[o],p[o+1],p[o+2]]);const try1=(i,j)=>{if(i<x0||j<y0||i>x1||j>y1)return;const n=j*640+i;if(seen[n])return;const o=n*4;if(p[o+3]<16||ref.some(c=>Math.abs(p[o]-c[0])+Math.abs(p[o+1]-c[1])+Math.abs(p[o+2]-c[2])<66)){seen[n]=1;Q.push(n)}};for(let i=x0;i<=x1;i++){for(let t=0;t<2;t++){try1(i,y0+t);try1(i,y1-t)}}for(let j=y0;j<=y1;j++){for(let t=0;t<2;t++){try1(x0+t,j);try1(x1-t,j)}}while(Q.length){const n=Q.pop(),i=n%640,j=n/640|0;try1(i+1,j);try1(i-1,j);try1(i,j+1);try1(i,j-1)}for(let n=0;n<409600;n++)if(seen[n])p[n*4+3]=0}
  cut.getContext('2d').putImageData(D,0,0);studio(upUse,{raw,cut,solid})};

/* ---------- saving: writes a new version of this page with the island inside ---------- */
function makeDoc(w){const json=JSON.stringify(w).replace(/</g,'\\u003c');return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(HEAD[0])}</title>
<meta name="claude:search" content="${esc(HEAD[1])}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Grandstander:wght@600;800&family=Nunito:wght@500;700;800&display=swap" rel="stylesheet">
<style id="base">${HEAD[2]}</style>
</head>
<body>
${SRC.map(q=>q??`<script data-o type="application/json" id="world">${json}<\/script>`).join('\n')}
</body>
</html>
`}
$('bsave').onclick=async()=>{const b=$('bsave');if(b.disabled)return;if(!dirty)return toast('Everything is already saved.');
  const w={...world,st:Date.now()},html=makeDoc(w);if(html.length>14e6)return toast('Too many pictures to save. Undo or remove a few.');
  b.disabled=true;b.textContent='Saving';const st=world.st;
  try{const api=await window.claude?.use?.('artifact');if(!api)throw{code:'none'};draftSave();dirty=false;world.st=w.st;await api.publish(html);sfx.stamp();b.textContent='Saved';try{localStorage.removeItem('island-draft')}catch{}toast('Saved to your island.')}
  catch(e){dirty=true;world.st=st;draftSave();b.textContent='Save';toast(e?.code=='none'||/not_/.test(e?.code||'')?'Saving is not available in this view. Your changes are kept in this browser.':e?.code=='conflict'?'The page changed somewhere else. Reload, then save again.':'Could not save just now. Your changes are kept in this browser.')}
  b.disabled=false};
/* Only people who can edit the page are given "assets", so visitors never see the Build button. */
async function gate(){if(!ME.showBuild)return;let ok=location.protocol=='file:';if(!ok)try{ok=!!await window.claude?.use?.('assets')}catch{}if(!ok)return;$('buildbtn').hidden=false;
  if(!dirty)try{const d=JSON.parse(localStorage.getItem('island-draft')||'null');if(d&&d.world?.items&&d.st==(world.st||0)){world=d.world;dirty=true;await Promise.all(Object.keys(world.art).map(loadArt));buildWorld();navDraw();panel();toast('Your unsaved building work is back.')}}catch{}}
/* ==================== end of build mode ==================== */

const hot=window.claude?.hot;hot?.snapshot?.(()=>({got,scarf,roseOut,x:P.x,y:P.y,tod,draft,strokes,playing,soundOn,building,world:dirty?world:undefined}));
hot?.ready?hot.ready(boot):boot(hot?.data??{});
}

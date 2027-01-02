{
const $=i=>document.getElementById(i),V=window.VERI,say=n=>n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
const D={blok:'A',kat:3,daire:5,dk:0,gece:false,gor:'tur',planTek:false,oda:null,sec:false,ks:false,gr:false,or:null,hol:false,as:0,al:!!V.alcak};
// acilista secim yok: bina temiz durur; kat ve daire secilince cerceve gelir. Planlar her zaman bir daireyi gosterir
const secili=()=>D.sec||D.gor!=='tur';
// daire numarasi: her blok kendi icinde, 1. kat 1-2-3, 2. kat 4-5-6 ... 5. kat 13-14-15
const no=(tip=D.daire,kat=D.kat,b=D.blok)=>V.no.ilk[b]+(kat-1)*V.no.adim+V.blok[b].indexOf(tip);
// dukkanlar ayni blokta dairelerin bittigi numaradan surer (16, 17); kat 0 = zemin
const dno=(i=D.dk,b=D.blok)=>V.dukkan[b][i].no,zemin=()=>D.kat===0;
const bolum=['tur','planlar','oda','galeri','filmler','konum','iletisim'];
const dugmeler=(el,L,sec,fn)=>{el.replaceChildren(...L.map(([v,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',v===sec);b.onclick=()=>fn(v);return b}))};

/* ---------- donen bina ---------- */
// Kareler once sikistirilmis olarak iner, ana akisi durdurmadan cozulur. Bakilan yonun iki yani ve seyrek bir halka hep hazirdir.
const N=V.don.n,tv=$('tuval'),cx=tv.getContext('2d',{alpha:false}),KK=matchMedia('(max-width:900px)').matches,PEN=KK?10:11,ANA=4,HALKA=8;
const paket={g:[],n:[],ag:[],an:[]},resim={g:new Map(),n:new Map(),ag:new Map(),an:new Map()},cozen=new Set(),inen=new Set();let aci=(V.alcak||V.don).on.A,ciz=0,tut=null,don_=0,kay_=0,git_=0;
const AL=()=>D.al&&(!D.gece||V.alcak.gece),HL=()=>AL()?V.alcak:V.don,M=()=>(AL()?'a':'')+(D.gece?'n':'g'),sira=a=>{const k=AL()?N/V.alcak.n:1;return((Math.round(a/360*N/k)*k%N)+N)%N},uzak=(a,b)=>{const d=Math.abs(a-b)%N;return Math.min(d,N-d)};
const dosya=(m,i)=>`don/${KK?'k':'b'}/${m}_${String(i).padStart(2,'0')}.webp`;
// secili dairenin balkon ve pencerelerinin baktigi yon
const cephe=(k=zemin()?D.dk:D.daire)=>zemin()?V.cephe[D.blok][k]:V.cephe[k];
// her 15 derecede bir tam keskin kare var; bina hep bunlardan birinde durur, bilgisayarda o kare ayrica yuksek cozunurlukle gelir
const net={g:new Map(),n:new Map(),ag:new Map(),an:new Map()},isn=new Set();
function netle(){if(KK||AL()||tut||git_||hz)return;const m=M(),h=sira(aci),L=[h,...hedefler().slice(1)].filter(i=>i%ANA===0);
  for(const i of L){const k=m+i;if(net[m].has(i)||isn.has(k)||isn.size>1)continue;isn.add(k);fetch(`don/n/${m}_${String(i).padStart(2,'0')}.webp`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(bitmap).then(b=>{net[m].set(i,b);if(net[m].size>7)for(const[q,v]of net[m])if(q!==sira(aci)&&!hedefler().includes(q)){v.close&&v.close();net[m].delete(q);break}iste()}).catch(()=>{}).finally(()=>{isn.delete(k);setTimeout(netle,60)})}}
function durul(){if(tut||git_||hz)return;const a=Math.round(aci/15)*15;if(Math.abs(a-aci)<.01){aci=a;netle();return}yonel(a,420)}
function hedefler(){const k=D.blok==='A'?'B':'A';return[sira(aci),sira(zemin()?V.cephe[k][0]:V.cephe[V.blok[k][V.blok[D.blok].indexOf(D.daire)]]),...(zemin()?V.cephe[D.blok]:V.blok[D.blok].map(q=>V.cephe[q])).map(sira)]}
let dokundu=false; // ilk dokunusa kadar yalniz gereken kareler iner (telefon verisi)
function yukle(){const m=M();
  while(inen.size<8){let en=-1,p=1e9;const[h0,...H]=hedefler();for(let i=0;i<N;i++){if(paket[m][i]||inen.has(m+i)||AL()&&i%(N/V.alcak.n))continue;const q=i===h0?-3:H.includes(i)?-2:i%HALKA===0?-1:uzak(i,h0);if(q>PEN&&!dokundu)continue;if(q<p){p=q;en=i}}
    if(en<0)break;const i=en,k=m+i;inen.add(k);fetch(dosya(m,i)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{paket[m][i]=b;coz_()}).catch(()=>new Promise(r=>setTimeout(r,1500))).finally(()=>{inen.delete(k);yukle()})}}
function coz_(){const m=M(),h=sira(aci),H=hedefler(),L=[];
  for(let i=0;i<N;i++){const u=uzak(i,h),al=u<=PEN||i%HALKA===0||H.includes(i),v=resim[m].get(i);if(al&&!v&&paket[m][i]&&!cozen.has(m+i))L.push([u,i]);else if(v&&u>PEN+6&&i%HALKA&&!H.includes(i)){v.close&&v.close();resim[m].delete(i)}}
  L.sort((a,b)=>a[0]-b[0]);for(const[,i]of L){if(cozen.size>=4)break;const k=m+i;cozen.add(k);bitmap(paket[m][i]).then(b=>{resim[m].set(i,b);$('yukle').hidden=true;iste()}).catch(()=>{paket[m][i]=null}).finally(()=>{cozen.delete(k);coz_()})}}
async function bitmap(b){if(window.createImageBitmap)try{return await createImageBitmap(b)}catch{}const im=new Image();im.src=URL.createObjectURL(b);await im.decode();URL.revokeObjectURL(im.src);return im}
// bina girisi: halka kapiya doner, yaklasir, kapinin yakindan goruntusune gecer
const KG={},KP=[[-3.08,-12.6],[-7.35,7.7]];let kp=0,kpB=null,kpN=0,kpH=null,kpQ=null;
const kapiAd=(b=kpB)=>b+(D.gece?'n':'g'),kapiAl=(b=kpB)=>KG[kapiAd(b)]||=fetch(`don/y/${KK?'k_':''}${b}_${D.gece?'n':'g'}.webp`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(bitmap).then(m=>{KG[kapiAd(b)+'_']=m;iste()}).catch(()=>{delete KG[kapiAd(b)]});
const kapiKay=(h,T,n)=>new Promise(ok=>{const a=kp,s=performance.now();if(az||T<1){kp=h;iste();return ok()}const g=z=>{if(n!==kpN)return ok();const u=Math.min(1,Math.max(0,(z-s)/T));kp=a+(h-a)*u*u*(3-2*u);iste();u<1?requestAnimationFrame(g):ok()};requestAnimationFrame(g)});
async function kapiGit(){const hed=D.gr&&D.gor==='tur'?D.blok:null;if(hed&&!KG[kapiAd(hed)])kapiAl(hed);if(hed===kpH)return;kpH=hed;const n=++kpN;if(kp>0&&kpB!==hed){await kapiKay(0,420,n);if(n!==kpN)return}if(!hed)return;kpB=hed;await kapiAl(hed);while(git_&&n===kpN)await new Promise(requestAnimationFrame);if(n===kpN)await kapiKay(1,1000,n)}
function kapiCiz(w,h,dp,kay,genis){const im=KG[kapiAd()+'_'];kpQ=null;if(!im)return;const al=Math.min(1,Math.max(0,(kp-.4)/.45));if(!al)return;const s=Math.max((w+2*kay)/im.width,h/im.height)*(genis?1:1.5),W=im.width*s,H=im.height*s,K_=V.kapi[kpB],ox=(K_[0][0]+K_[1][0])/2,oy=(K_[0][1]+K_[2][1])/2,x=genis?(w-W)/2+kay:Math.min(0,Math.max(w-W,w/2-ox*W)),y=genis?(h-H)/2:Math.min(0,Math.max(h-H,h*.63-oy*H)),q=K_.map(p=>[x+p[0]*W,y+p[1]*H]);
  cx.globalAlpha=al;cx.imageSmoothingQuality='high';cx.drawImage(im,x,y,W,H);const e=Math.min(1,Math.max(0,(kp-.8)/.2));cx.globalAlpha=e;if(e){const yol=()=>{cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(...p):cx.moveTo(...p));cx.closePath()};yol();cx.fillStyle='rgba(240,211,74,.14)';cx.fill();cx.lineWidth=(genis?4:3)*dp;cx.lineJoin='round';cx.strokeStyle='#ffdc3c';cx.stroke();
    const yz='Bina Girişi',mx=(q[2][0]+q[3][0])/2,eh=(genis?40:30)*dp,ty=Math.min(q[2][1],q[3][1])-eh*.5-12*dp;cx.font=`600 ${(genis?18:14)*dp}px "Hanken Grotesk",Arial,sans-serif`;const g=cx.measureText(yz).width+(genis?32:22)*dp;cx.fillStyle='#232427';cx.beginPath();cx.roundRect(mx-g/2,ty-eh/2,g,eh,9*dp);cx.fill();cx.fillStyle='#fff';cx.textBaseline='middle';cx.textAlign='center';cx.fillText(yz,mx,ty);if(kp>.95)kpQ=q.map(p=>[p[0]/dp,p[1]/dp])}cx.globalAlpha=1}
const kapida=e=>{if(!kpQ)return false;const b=tv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top,x=kpQ.map(p=>p[0]),y=kpQ.map(p=>p[1]);return X>Math.min(...x)-12&&X<Math.max(...x)+12&&Y>Math.min(...y)-60&&Y<Math.max(...y)+12};
function iste(){if(!ciz)ciz=requestAnimationFrame(boya)}
function izdusum(p,a){ // kamera: merkez cevresinde daire
  const c=HL(),ex=c.m[0]+c.r*Math.cos(a),ey=c.m[1]+c.r*Math.sin(a),f=[c.m[0]-ex,c.m[1]-ey,c.hz-c.h],l=Math.hypot(...f),F=f.map(v=>v/l),R=[F[1],-F[0],0],rl=Math.hypot(R[0],R[1]);R[0]/=rl;R[1]/=rl;
  const U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],q=[p[0]-ex,p[1]-ey,p[2]-c.h],nk=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=nk(q,F),k=(D.gece&&c.gm||c.mm)/36;
  return [.5+k*nk(q,R)/z,.5-(k*nk(q,U)/z-(c.sh||0))*oran]}
let oran=4/3;
function boya(){ciz=0;const o_=tv.clientWidth*tv.clientHeight,dp=Math.min(devicePixelRatio||1,2,Math.sqrt(3e6/Math.max(o_,1))),w=tv.clientWidth*dp|0,h=tv.clientHeight*dp|0;if(!w||!h)return;if(tv.width!==w||tv.height!==h){tv.width=w;tv.height=h}
  const K=resim[M()],i=sira(aci);let im=null,j=i;for(let d=0;d<=N/2&&!im;d++)for(const q of[(i+d)%N,(i-d+N)%N])if(!im&&K.has(q)){im=K.get(q);j=q}
  if(i!==don_){don_=i;coz_();yukle()}
  if(!tut&&!git_&&!hz){const q=net[M()].get(i);if(q){im=q;j=i}}
  if(!im)return;oran=im.width/im.height;const genis=innerWidth>900,kay=genis?(AL()?60:185)*dp:0,s=Math.max((w+2*kay)/(im.width),h/(im.height))*(KK&&oran<1.4&&!(D.gece&&V.don.gm)?1.15:1),W=(im.width)*s,H=(im.height)*s,x=(w-W)/2+kay,y=(h-H)*(AL()?.25:.5);cx.imageSmoothingQuality=tut||git_?'medium':'high';if(kp>0&&kpB){const k=KP[kpB==='A'?0:1],q=izdusum([k[0],k[1],1.3],(j*360/N+V.don.a0)*Math.PI/180),b=1+2.4*kp,X=x+q[0]*W,Y=y+q[1]*H,mx=X+(w/2+kay-X)*kp,my=Y+(h/2-Y)*kp,W2=W*b,H2=H*b,x2=Math.min(0,Math.max(w-W2,mx-q[0]*W2)),y2=Math.min(0,Math.max(h-H2,my-q[1]*H2));cx.drawImage(im,x2,y2,W2,H2);kapiCiz(w,h,dp,genis?185*dp:0,genis);return}kpQ=null;cx.drawImage(im,x,y,W,H);
  const t=(j*360/N+V.don.a0)*Math.PI/180,z0=zemin()?.2:3.3+2.9*(D.kat-1),z1=zemin()?3.2:z0+2.9,G=V.iz[D.blok],hk=HL(),E=[hk.m[0]+hk.r*Math.cos(t),hk.m[1]+hk.r*Math.sin(t),hk.h],en=V.engel.filter(o=>o.b!==D.blok&&(o.b||!AL())),pt=(p,z)=>{const q=izdusum([p[0],p[1],z],t);return[x+q[0]*W,y+q[1]*H]};
  if(!secili())return;
  let Q=vurgu(j,t,z0,z1,G,E,en).map(q=>Object.assign(q.map(([p,z])=>pt(p,z)),{sol:q.sol,sag:q.sag}));
  if(!Q.length)return;cx.fillStyle='rgba(240,211,74,.38)';cx.beginPath();for(const q of Q){q.forEach((p,k)=>k?cx.lineTo(...p):cx.moveTo(...p));cx.closePath()}cx.fill();
  cx.lineWidth=(genis?3:2)*dp;cx.lineCap=cx.lineJoin='round';cx.strokeStyle='#ffdc3c';cx.beginPath();for(const q of Q){cx.moveTo(...q[0]);cx.lineTo(...q[1]);cx.moveTo(...q[3]);cx.lineTo(...q[2]);if(q.sol){cx.moveTo(...q[0]);cx.lineTo(...q[3])}if(q.sag){cx.moveTo(...q[1]);cx.lineTo(...q[2])}}cx.stroke();
  const o=Q[Q.length>>1],ort=(o[0][0]+o[2][0])/2;let ty=Math.min(...Q.map(q=>Math.min(q[2][1],q[3][1])))-30*dp;const yz=zemin()?`Dükkân ${dno()}`:`Daire ${no()}`;cx.font=`600 ${(genis?14:12)*dp}px "Hanken Grotesk",Arial,sans-serif`;const g=cx.measureText(yz).width+(genis?24:16)*dp,eh=(genis?32:25)*dp,lx=Math.min(Math.max(ort,g/2+8*dp),w-g/2-8*dp);{const k=document.querySelector('.baslik');if(ty-22*dp<(k.offsetTop+k.offsetHeight)*dp&&lx-g/2<(k.offsetLeft+k.offsetWidth)*dp)ty=Math.max(...Q.map(q=>Math.max(q[0][1],q[1][1])))+32*dp}
  cx.fillStyle='#232427';cx.beginPath();cx.roundRect(lx-g/2,ty-eh/2,g,eh,8*dp);cx.fill();cx.fillStyle='#fff';cx.textBaseline='middle';cx.textAlign='center';cx.fillText(yz,lx,ty)}
// secili katin o yonden gorunen cephe parcalari; her yon icin bir kez hesaplanir
const VB=new Map(),SAC=.95,SACZ=17.75;
function vurgu(j,t,z0,z1,G,E,en){const zs=zemin(),sec=zs?D.dk:D.daire,BL=V.izd[(zs?'Z':'')+D.blok].filter(q=>q[3]===sec),an=D.blok+D.kat+'_'+sec+'_'+j+AL();if(VB.has(an))return VB.get(an);let alan=0,Q=[],us=null;const bas=Math.max(0,G.findIndex((a,i)=>Math.hypot(a[0]-G[(i+1)%G.length][0],a[1]-G[(i+1)%G.length][1])>3)),ng=G.length;G=[...G.slice(bas),...G.slice(0,bas)];for(let i=0;i<G.length;i++){const a=G[i],b=G[(i+1)%G.length];alan+=a[0]*b[1]-b[0]*a[1]}
  for(let i=0;i<G.length;i++){const a=G[i],b=G[(i+1)%G.length];let nx=b[1]-a[1],ny=a[0]-b[0];if(alan<0){nx=-nx;ny=-ny}const l=Math.hypot(nx,ny),dik=(nx*(E[0]-(a[0]+b[0])/2)+ny*(E[1]-(a[1]+b[1])/2))/l;if(dik<=0)continue;
    const en1=Math.max(...G.map(p=>(nx*(p[0]-a[0])+ny*(p[1]-a[1]))/l)),ust=l<1.3&&us?us:Math.min(z1,SACZ-SAC*(E[2]-SACZ)/Math.max(dik-en1,1));if(l>=1.3)us=ust;if(ust-z0<1.2)continue;   // sacak altinda kalan kisim isaretlenmez
    for(const[,f0,f1]of BL.filter(q=>q[0]===(i+bas)%ng)){const n=Math.max(1,Math.round(l*(f1-f0)/.8)),u=g=>{const f=f0+(f1-f0)*g;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]},zo=(z0+ust)/2;
    for(let k=0;k<n;k++){const c=u((k+.5)/n);if(!en.some(o=>kapali(E,[c[0],c[1],zo],o))&&!kapali(E,[c[0]+nx/l*.3,c[1]+ny/l*.3,zo],{p:G,h:19}))Q.push([[u(k/n),z0],[u((k+1)/n),z0],[u((k+1)/n),ust],[u(k/n),ust]])}}}
  const ayni=(p,r)=>Math.hypot(p[0][0]-r[0][0],p[0][1]-r[0][1])<.06,yak=(a,b)=>a.some(p=>b.some(r=>ayni(p,r)));let kume=[];for(const q of Q){const L=kume.filter(k=>k.some(r=>yak(r,q)));kume=kume.filter(k=>!L.includes(k));kume.push([...L.flat(),q])}
  const en_=Math.max(0,...kume.map(k=>k.length));Q=kume.filter(k=>k.length>3||k.length===en_).flat();// acik uclar: cerceve iki yandan da kapanir
  const uc_=(p,o)=>!Q.some(r=>r!==o&&(ayni([p],[r[0][0]])||ayni([p],[r[1][0]])));for(const q of Q){q.sol=uc_(q[0][0],q);q.sag=uc_(q[1][0],q)}VB.set(an,Q);return Q}
function kapali(E,c,o){for(let i=0;i<o.p.length;i++){const a=o.p[i],b=o.p[(i+1)%o.p.length],dx=E[0]-c[0],dy=E[1]-c[1],ex=b[0]-a[0],ey=b[1]-a[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const s=((a[0]-c[0])*ey-(a[1]-c[1])*ex)/d,u=((a[0]-c[0])*dy-(a[1]-c[1])*dx)/d;if(s>.002&&s<1&&u>=0&&u<=1&&c[2]+(E[2]-c[2])*s<o.h)return true}return false}
const don=$('don');
let hz=0,zaman=0;const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
// bina yalniz kullanici surukledikce doner; birakinca kisa bir suzulme ile durur
const acilisKapat=()=>{const o=$('acilis');if(!o||o.classList.contains('bitti'))return;if(!resim[M()].size){setTimeout(acilisKapat,120);return}o.classList.add('bitti');setTimeout(()=>o.parentNode.remove(),700)};
don.addEventListener('pointermove',e=>{if(tut&&Math.abs(e.clientX-tut[0])>4)acilisKapat()});don.addEventListener('keydown',acilisKapat);
don.onpointerdown=e=>{if(!dokundu){dokundu=true;yukle()}git_=0;hz=0;don.setPointerCapture(e.pointerId);if(D.gr){kbas=[e.clientX,e.clientY,kapida(e)];return}tut=[e.clientX,aci];$('ipucu').style.opacity=0};
let kbas=null;
don.onpointermove=e=>{if(kbas){if(Math.hypot(e.clientX-kbas[0],e.clientY-kbas[1])<9)return;kbas=null;D.gr=false;guncel();tut=[e.clientX,aci]}if(!tut){if(D.gr)don.style.cursor=kapida(e)?'pointer':'';return}don.style.cursor='';const a=tut[1]-(e.clientX-tut[0])*(KK?.45:.3),s=performance.now();hz=hz*.6+(a-aci)/Math.max(s-zaman,8)*.4;zaman=s;aci=a;iste()};
don.onpointerup=don.onpointercancel=e=>{if(kbas){const k=kbas;kbas=null;if(e.type==='pointerup'&&k[2])girisAc();return}if(!tut)return;tut=null;if(az||performance.now()-zaman>60||Math.abs(hz)<.01)hz=0;if(hz)suz();else durul()};
function suz(){let s=performance.now();const f=z=>{if(tut||git_||!hz)return;const g=Math.min(z-s,40);s=z;aci+=hz*g;hz*=Math.pow(.994,g);iste();if(Math.abs(hz)>.004)requestAnimationFrame(f);else{hz=0;durul()}};requestAnimationFrame(f)}
function yonel(h,sure){hz=0;let f=((h-aci)%360+540)%360-180;if(az||D.gor!=='tur'||Math.abs(f)<.01){git_=0;aci=aci+f;iste();netle();return}const a0=aci,no=++kay_,s=performance.now(),T=sure||Math.min(1900,750+Math.abs(f)*7);git_=no;const g=z=>{if(git_!==no)return;const u=Math.min(1,Math.max(0,(z-s)/T)),v=u*u*u*(u*(6*u-15)+10);aci=a0+f*v;iste();if(u<1)requestAnimationFrame(g);else{git_=0;iste();netle()}};requestAnimationFrame(g)}
don.onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){if(D.gr){D.gr=false;guncel()}yonel(Math.round(aci/15)*15+k*15,420);e.preventDefault()}};
new ResizeObserver(iste).observe(tv);

/* ---------- 360 oda ---------- */
const kv=$('kure'),gl=kv.getContext('webgl',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});let yon=0,egim=-.2,acik=1.8,doku=null,kd=null,son3=0,prog,uA,uF,olcek=1,vx=0,vy=0,sont=0;
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 a;uniform vec2 f;void main(){float X=v.x*f.x,Y=v.y*f.y,k=X*X/2.25,q=(-k*.5+sqrt(max(0.,k*k*.25-(k+1.)*(k*.25-1.))))/(k+1.),S=1.5/(.5+q);vec3 d=normalize(vec3(X,Y,S*q));float c=cos(a.y),s=sin(a.y);d=vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);float u=atan(d.x,d.z)+a.x;gl_FragColor=texture2D(t,vec2(u/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.1415927));}'));
  gl.linkProgram(prog);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);uA=gl.getUniformLocation(prog,'a');uF=gl.getUniformLocation(prog,'f')}
function kure(z){son3=0;if(!gl||!doku)return;const w0=kv.clientWidth,h0=kv.clientHeight;if(!w0||!h0)return;
  // yavas cihazda cozunurluk kendiliginden iner, donus akici kalir
  if(sont&&z-sont<200){const f=z-sont;if(f>30&&++agir>6&&olcek>.55){olcek*=.8;agir=0}else if(f<20)agir=Math.max(0,agir-.5)}sont=z;
  const dp=Math.min(devicePixelRatio||1,2)*Math.min(1,Math.sqrt(2.2e6/(w0*h0*Math.min(devicePixelRatio||1,2)**2)))*olcek,w=w0*dp|0,h=h0*dp|0;if(kv.width!==w||kv.height!==h){kv.width=w;kv.height=h}gl.viewport(0,0,w,h);// genis aci: telefonda yatay yaklasik 98, bilgisayarda dikey 76 derece; mimari (panini) izdusum kenarlari esnetmez
  const o=Math.tan(acik/2)/Math.tan(.9),fx=o*(h>w?1.13:.78*w/h),fy=o*(h>w?1.13*Math.pow(h/w,.8):.78);
  gl.bindTexture(gl.TEXTURE_2D,doku);gl.uniform2f(uA,yon,egim);gl.uniform2f(uF,fx,fy);gl.drawArrays(gl.TRIANGLES,0,3);noktaYer(w0,h0,fx,fy);
  if(!uc.size&&(Math.abs(vx)>2e-4||Math.abs(vy)>2e-4)){yon+=vx;egim=Math.min(1.3,Math.max(-1.3,egim+vy));vx*=.93;vy*=.9;iste3()}else if(!uc.size)sont=0}
let agir=0,uc=new Map();
const iste3=()=>{if(!son3)son3=requestAnimationFrame(kure)};
const DK=new Map(),EN=matchMedia('(max-width:900px)').matches?4:8,veri=new Map(),bek=new Map(),KUCUK={};
// gorsel ana akisi durdurmadan cozulur, sonra ekran kartina bir kez yuklenir
const coz=async url=>{const b=await(async()=>{const[a,d]=url.split(','),s=atob(d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:a.slice(5,a.indexOf(';'))})})();
  if(window.createImageBitmap)try{return await createImageBitmap(b)}catch{}
  const im=new Image();im.src=URL.createObjectURL(b);await im.decode();return im};
function dokuYap(im){const d=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,d);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);im.close&&im.close();return d}
function sakla(ad,d){DK.delete(ad);DK.set(ad,d);for(const[k,v]of DK)if(DK.size>EN&&k!==D.oda){gl.deleteTexture(v);DK.delete(k)}}
window.ODA=(ad,url)=>{const b=bek.get(ad);b&&b.tamam(url)};
function odaVeri(ad){if(!bek.has(ad)){const b={};b.soz=new Promise((ok,red)=>{b.tamam=ok;const s=document.createElement('script');s.src='oda/'+ad+'.js';s.onload=()=>s.remove();s.onerror=()=>{bek.delete(ad);s.remove();red()};document.head.append(s)});bek.set(ad,b)}return bek.get(ad).soz}
window.ONIZLE=o=>Object.assign(KUCUK,o);let onz=null;
const onizle=()=>onz||=new Promise(ok=>{const s=document.createElement('script');s.src='oda/onizle.js';s.onload=s.onerror=()=>{const g=document.createElement('script');g.src='oda/onizle_g.js';g.onload=g.onerror=ok;document.head.append(g)};document.head.append(s)});
const bosta=window.requestIdleCallback||(f=>setTimeout(f,200));
async function odaAc(ad){D.oda=ad;const r=V.daire[D.daire].oda.find(o=>o.k===ad);$('odaad').textContent=`Daire ${no()}, ${r.ad}`;$('odam2').textContent=say(r.m2)+' m²';odaListe();yon=(V.yon[ad]||0)*Math.PI/180;egim=-.14;D.or=null;noktaKur([]);cikYaz(D.hol?'Kat holüne dön':'Plana dön');await panoAc(ad);
  if(D.oda===ad)bosta(()=>{const L=V.daire[D.daire].oda.filter(o=>o.k).map(o=>o.k),i=L.indexOf(ad);for(const k of[L[i+1],L[i-1]])if(k&&!DK.has(k))odaVeri(k).catch(()=>{})})}
async function panoAc(ad){acik=1.8;vx=vy=0;
  if(!gl){$('odayukle').hidden=false;$('odayukle').textContent='Bu cihaz 360° görünümü açamıyor';return}
  if(DK.has(ad)){doku=DK.get(ad);sakla(ad,doku);$('odayukle').hidden=true;iste3()}
  else{$('odayukle').hidden=false;$('odayukle').textContent='Yükleniyor';let tam=false;
    onizle().then(async()=>{if(tam||D.oda!==ad||!KUCUK[ad])return;const im=await coz(KUCUK[ad]);if(tam||D.oda!==ad)return;const d=dokuYap(im);if(kd)gl.deleteTexture(kd);kd=d;doku=d;iste3()});
    try{const im=await coz(await odaVeri(ad));tam=true;const d=dokuYap(im);if(D.oda===ad){doku=d;$('odayukle').hidden=true}sakla(ad,d);iste3()}catch{if(D.oda===ad)$('odayukle').textContent='Görüntü yüklenemedi';return}}}
function odaListe(){dugmeler($('odalar'),V.daire[D.daire].oda.filter(o=>o.k).map(o=>[o.k,o.ad]),D.oda,odaAc)}
let t3=null;const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
kv.onpointerdown=e=>{vx=vy=0;uc.set(e.pointerId,[e.clientX,e.clientY]);t3=[e.clientX,e.clientY,yon,egim];kv.setPointerCapture(e.pointerId)};
kv.onpointermove=e=>{if(!uc.has(e.pointerId))return;if(uc.size===2){const o=[...uc.values()],d0=Math.hypot(o[0][0]-o[1][0],o[0][1]-o[1][1]);uc.set(e.pointerId,[e.clientX,e.clientY]);const n=[...uc.values()],d1=Math.hypot(n[0][0]-n[1][0],n[0][1]-n[1][1]);acik=Math.min(D.or?2.2:1.95,Math.max(.6,acik*d0/Math.max(d1,1)));t3=null}else{uc.set(e.pointerId,[e.clientX,e.clientY]);if(!t3)t3=[e.clientX,e.clientY,yon,egim];const k=acik*1.25/Math.max(kv.clientWidth,kv.clientHeight);const y0=yon,g0=egim;yon=t3[2]-(e.clientX-t3[0])*k;egim=Math.min(1.3,Math.max(-1.3,t3[3]+(e.clientY-t3[1])*k));if(!sakin){vx=vx*.5+(yon-y0)*.5;vy=vy*.5+(egim-g0)*.5;zs=performance.now()}}iste3()};
let zs=0;kv.onpointerup=kv.onpointercancel=e=>{uc.delete(e.pointerId);t3=null;if(performance.now()-zs>60)vx=vy=0;iste3()};
kv.addEventListener('wheel',e=>{e.preventDefault();acik=Math.min(D.or?2.2:1.95,Math.max(.6,acik*(1+e.deltaY*.001)));iste3()},{passive:false});
kv.onkeydown=e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){yon+=k[0];egim=Math.min(1.3,Math.max(-1.3,egim+k[1]));iste3();e.preventDefault()}};
new ResizeObserver(iste3).observe(kv);

/* ---------- bina girisi, asansor, kat holu ---------- */
let NL=[];const cikYaz=s=>{$('cik').textContent=s};
function noktaKur(L){NL=L;$('odanokta').replaceChildren(...L.map(n=>{const b=document.createElement('button');b.type='button';b.className='nokta3'+(n.ana?' ana':'');b.innerHTML=`<i></i><b>${n.ad}</b>${n.alt?`<span>${n.alt}</span>`:''}`;if(n.sat)b.append(rozet());b.onclick=n.fn;n.el=b;return b}))}
// golgelendiricideki izdusumun tersi: panodaki yon -> ekran
function noktaYer(w,h,fx,fy){const c=Math.cos(egim),s=Math.sin(egim);for(const n of NL){const a=n.y[0]*Math.PI/180-yon,p=n.y[1]*Math.PI/180,x=Math.sin(a)*Math.cos(p),y=Math.sin(p),z=Math.cos(a)*Math.cos(p),y0=y*c-z*s,z0=y*s+z*c,H=Math.hypot(x,z0),q=z0/H,S=1.5/(.5+q),X=S*x/H/fx,Y=S*y0/H/fy,g=q>-.2&&Math.abs(X)<1.02&&Math.abs(Y)<1.02;n.el.hidden=!g;if(g){const k=n.el.offsetWidth/2+6;n.el.style.transform=`translate(${Math.min(Math.max((X+1)/2*w,k),w-k)}px,${Math.min(Math.max((1-Y)/2*h,74),h-100)}px) translate(-50%,-50%)`}}}
const ok_=()=>D.blok.toLowerCase(),ORT=()=>V.ortak[D.or==='kabin'?'kabin':ok_()+D.or];
async function ortakAc(t){D.or=t;D.hol=false;const ad=t==='kabin'?'g_kabin':'g_'+ok_()+t;D.oda=ad;if(D.gor!=='oda')git('oda');history.replaceState(null,'','#giris');
  const Y=ORT(),B=D.blok+' Blok';yon=0;egim=t==='kabin'?-.12:-.1;$('odam2').textContent='';
  const L=[];
  if(t==='0'){$('odaad').textContent=`${B}, bina girişi`;cikYaz('Dışarı çık');L.push({y:Y.asansor,ad:'Asansör holü',ana:1,fn:()=>ortakAc('1')},{y:Y.cikis,ad:'Dışarı çık',fn:disari})}
  if(t==='1'){$('odaad').textContent=`${B}, asansör holü`;cikYaz('Girişe dön');L.push({y:[Y.asansor[0],-4],ad:'Asansöre bin',ana:1,fn:bin},{y:Y.cikis,ad:'Bina girişi',fn:()=>ortakAc('0')})}
  if(t==='kabin'){$('odaad').textContent=`${B}, asansör`;$('odam2').textContent='Katınızı seçin';cikYaz('Asansörden çık')}
  if(t==='k'){$('odaad').textContent=`${B}, ${D.kat}. kat`;$('odam2').textContent='Daire kapısına dokunun';cikYaz('Dışarı çık');V.blok[D.blok].forEach((k,i)=>{const d=V.daire[k];L.push({y:[Y['d'+(i+1)][0],-7],ad:'Daire '+no(k),alt:`${d.tip}, ${say(d.brut)} m²`,sat:satildi(k),ana:1,fn:()=>daireGir(k)})});L.push({y:[Y.asansor[0],12],ad:'Asansör',fn:bin})}
  noktaKur(L);ortakAlt();document.body.classList.toggle('kabinde',t==='kabin');const p=panoAc(ad);acik=innerHeight>innerWidth?2.02:2.14;
  bosta(()=>{for(const k of t==='0'?['g_'+ok_()+'1','g_kabin','g_'+ok_()+'k']:t==='1'?['g_kabin','g_'+ok_()+'k']:[])if(!DK.has(k))odaVeri(k).catch(()=>{})});await p}
function ortakAlt(){const t=D.or;if(t==='kabin')dugmeler($('odalar'),[[5,'5. kat'],[4,'4. kat'],[3,'3. kat'],[2,'2. kat'],[1,'1. kat'],[0,'Giriş']],D.as,katGit);
  else if(t==='k')dugmeler($('odalar'),[...V.blok[D.blok].map(k=>['d'+k,'Daire '+no(k)]),['as','Asansör']],null,v=>v==='as'?bin():daireGir(+v.slice(1)));
  else dugmeler($('odalar'),[['0','Bina girişi'],['1','Asansör holü'],['as','Asansöre bin']],t,v=>v==='as'?bin():ortakAc(v))}
const disari=()=>{D.hol=false;D.gr=true;D.sec=D.ks=false;git('tur');guncel()};
const bek_=ms=>new Promise(r=>setTimeout(r,ms));let yolda=false;
// kapilar kapanir, kat gostergesi sayar, kapilar acilir
async function yol(fn,a,b){if(yolda)return;yolda=true;const e=$('asans'),g=$('asno'),yz=k=>k?k:'Z';e.hidden=false;$('odalar').inert=true;document.body.classList.add('yolda');g.textContent=yz(a);g.dataset.y=b>a?'▲':b<a?'▼':'';void e.offsetWidth;e.classList.add('kapali');await bek_(sakin?60:680);const p=fn();
  for(let k=a;k!==b;){k+=Math.sign(b-a);await bek_(sakin?60:430);g.textContent=yz(k)}await Promise.race([p,bek_(6000)]);await bek_(sakin?30:a===b?160:380);g.dataset.y='';document.body.classList.remove('yolda');e.classList.remove('kapali');await bek_(sakin?60:680);e.hidden=true;$('odalar').inert=false;yolda=false}
function bin(){D.as=D.or==='k'?D.kat:0;return yol(()=>ortakAc('kabin'),D.as,D.as)}
function katGit(k){if(yolda)return;const a=D.as;D.as=k;ortakAlt();return yol(()=>{if(k){D.kat=k;return ortakAc('k')}return ortakAc('1')},a,k)}
function daireGir(k){D.sec=D.ks=true;D.gr=false;D.daire=k;D.or=null;guncel();document.body.classList.remove('kabinde');odaAc(V.daire[k].oda.find(o=>o.k&&/salon/.test(o.k)).k,D.hol=true)}
function girisAc(b){if(b)D.blok=b;D.gr=true;D.as=0;return ortakAc('0')}
$('cik').onclick=()=>{if(yolda)return;const t=D.or;if(t==='0'||t==='k')disari();else if(t==='1')ortakAc('0');else if(t==='kabin')yol(()=>ortakAc(D.as?'k':'1'),D.as,D.as);else if(D.hol)ortakAc('k');else git('planlar')};

/* ---------- plan ---------- */
const satilan=new Set((window.SATILAN||[]).map(s=>String(s).toUpperCase().replace(/\s/g,''))),satildi=(d=D.daire)=>satilan.has(`${D.blok}-${no(d)}`);
const rozet=()=>{const e=document.createElement('em');e.className='satildi';e.textContent='SATILDI';return e};
/* seçili daire net ve aydınlık, katın geri kalanı flu ve koyu */
function odak(src,tek){const o=$('odak');o.hidden=tek;if(tek){o.dataset.src='';return}
  if(o.dataset.src!==src){o.dataset.src=src;const P=V.odak[D.blok],pts=q=>q.map(c=>c.join()).join(' ');
    o.innerHTML=Object.entries(P).map(([k,L])=>L.map(q=>`<i data-k="${k}" style="background-image:url(${src.replace('.jpg','_f.webp')});clip-path:polygon(${q.map(c=>c[0]+'% '+c[1]+'%').join()})"></i>`).join('')).join('')+`<svg viewBox="0 0 100 100" preserveAspectRatio="none">${Object.entries(P).filter(([k])=>k!=='k').map(([k,L])=>L.map(q=>`<polygon data-k="${k}" points="${pts(q)}"/>`).join('')).join('')}</svg>`;
    for(const p of o.querySelectorAll('polygon'))p.onclick=()=>{D.sec=true;D.daire=+p.dataset.k;guncel()}}
  for(const e of o.querySelectorAll('[data-k]'))e.classList.toggle('sec1',e.dataset.k===String(D.daire))}
function plan(){const d=V.daire[D.daire],n=$('noktalar'),U=$('planust'),tek=D.planTek,E=V.etiket[tek?'d'+D.daire:D.blok];
  $('plan').classList.toggle('tek',tek);$('cerceve').style.setProperty('--o',E.wh[0]/E.wh[1]);const src=tek?`img/plan${D.daire}.jpg`:`img/kat_${D.blok}_${D.gece?'gece':'gunduz'}.jpg`,yeni=$('planimg').getAttribute('src')!==src;
  if(yeni)$('planimg').src=src;$('planimg').alt=tek?`Daire ${no()}, yukarıdan görünüş`:`${D.blok} Blok normal kat, yukarıdan görünüş`;U.replaceChildren();odak(src,tek);
  if(tek){const b=document.createElement('button'),p=document.createElement('p');b.textContent='Bütün kat';b.onclick=()=>{D.planTek=false;guncel()};p.innerHTML=`<b>${D.kat}. kat, Daire ${no()}</b><span>${d.tip}, brüt ${say(d.brut)} m²</span>`;U.append(b,p);if(satildi())p.append(rozet());n.replaceChildren()}
  else{const g=innerWidth>900;n.replaceChildren(...V.blok[D.blok].map(k=>{const b=document.createElement('button'),q=(g?V.dis:V.nokta)[k];b.textContent='Daire '+no(k);b.style.left=q[0]*100+'%';b.style.top=q[1]*100+'%';b.setAttribute('aria-pressed',k===D.daire);if(satildi(k))b.append(rozet());b.onclick=()=>{D.sec=true;if(D.daire===k)D.planTek=true;D.daire=k;guncel()};return b}));const b=document.createElement('button');b.textContent=`Yalnız Daire ${no()}`;b.onclick=()=>{D.sec=true;D.planTek=true;guncel()};U.append(b)}
  if($('etiketler').dataset.src!==src){$('etiketler').dataset.src=src;$('etiketler').replaceChildren(...Object.entries(E.o).map(([a,[x,y,w]])=>{const[no,o]=a.split('_'),r=V.daire[no].oda.find(q=>q.o===o);if(!r)return'';const b=document.createElement(r.k?'button':'div');b.className='oe';b.dataset.d=no;b.dataset.w=w;b.innerHTML=`<b>${r.ad}</b><span>${say(r.m2)} m²</span>`;b.style.left=x*100+'%';b.style.top=y*100+'%';if(r.k){b.setAttribute('aria-label',`${r.ad}, ${say(r.m2)} m², 360 derece gez`);b.onclick=()=>{D.sec=true;D.daire=+no;guncel();D.hol=false;git('oda');odaAc(r.k)}}return b}));}
  for(const e of $('etiketler').children){const s=tek||+e.dataset.d===D.daire;e.classList.toggle('geri',!s);e.tabIndex=s?0:-1}
  sigdir();if(yeni&&tek)requestAnimationFrame(()=>{const p=$('plan');p.scrollLeft=(p.scrollWidth-p.clientWidth)/2})}
// telefonda secili daire, hangisi olursa olsun ayni cerceveyi doldurur ve ortalanir
let zum=1;
function odakla(){const c=$('cerceve'),p=$('plan'),L=V.odak[D.blok][D.daire];if(innerWidth>900||D.planTek||!p.clientWidth){zum=1;c.style.transform='';c.style.setProperty('--ks',1);return}
  const W=c.offsetWidth,H=c.offsetHeight||W*.5833,N_=L.flat(),x=N_.map(q=>q[0]*W/100),y=N_.map(q=>q[1]*H/100),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),ust=56,PW=p.clientWidth,PH=p.clientHeight;
  zum=Math.min((PW-14)/(x1-x0),(PH-ust-12)/(y1-y0));c.style.setProperty('--ks',1/zum);
  c.style.transform=`translate(${PW/2-c.offsetLeft-zum*(x0+x1)/2}px,${ust+(PH-ust-12)/2-c.offsetTop-zum*(y0+y1)/2}px) scale(${zum})`}
// etiket odaya sigmazsa iki satira iner, sonra kuculur
function sigdir(){odakla();const W=$('cerceve').clientWidth*zum;if(!W)return;const tek=D.planTek,gizle=!tek&&W<430;$('etiketler').hidden=gizle;if(gizle)return;for(const e of $('etiketler').children){const yer=Math.max(e.dataset.w*W,26);e.style.whiteSpace='nowrap';let f=innerWidth>900?(tek?Math.min(14,Math.max(11,W/80)):Math.min(12.5,Math.max(10,W/105))):Math.min(11.5,Math.max(9,W/(tek?37:60)));const en=innerWidth>900?(tek?10:9):8;e.style.fontSize=f+'px';if(e.offsetWidth>yer&&/ \D/.test(e.firstChild.textContent)){e.firstChild.innerHTML=e.firstChild.textContent.replace(' ','<br>')}while(e.offsetWidth>yer&&f>en){f-=.5;e.style.fontSize=f+'px'}}}
new ResizeObserver(sigdir).observe($('cerceve'));

/* ---------- galeri ---------- */
let G=V.galeri,grup='Dış cephe',gi=0;
function galeri(){const g=[...new Set(V.galeri.map(x=>x.g))];dugmeler($('galsec'),g.map(x=>[x,x]),grup,x=>{grup=x;galeri()});G=V.galeri.filter(x=>x.g===grup);$('izgara').replaceChildren(...G.map((x,i)=>{const b=document.createElement('button'),im=document.createElement('img'),s=document.createElement('span');im.loading='lazy';im.src='img/'+x.f;im.alt='';s.textContent=x.ad;b.append(im,s);b.onclick=()=>{gi=i;buyuk();$('buyuk').showModal()};return b}))}
function buyuk(){const x=G[(gi+G.length)%G.length];$('buyukimg').src='img/'+x.f;$('buyukimg').alt=x.ad;$('buyukad').textContent=x.ad}
$('kapat').onclick=()=>$('buyuk').close();$('onc').onclick=()=>{gi=(gi-1+G.length)%G.length;buyuk()};$('son').onclick=()=>{gi=(gi+1)%G.length;buyuk()};
$('buyuk').onkeydown=e=>{if(e.key==='ArrowLeft')$('onc').click();if(e.key==='ArrowRight')$('son').click()};

/* ---------- durum ---------- */
/* mini kat seması: seçili dairenin ya da dükkânın plandaki yeri */
function sema(){const Z=zemin(),S=V.sema[(Z?'Z':'')+D.blok],cz=(g,c)=>`<polygon class="${c}" points="${g.map(q=>q.join()).join(' ')}"/>`,sec=secili()?(Z?D.dk:D.daire):-1;
  const b=Object.keys(S.b).map(Number).sort((a,c)=>(a===sec)-(c===sec));
  $('sema').innerHTML=`<svg viewBox="${S.k.join(' ')}" role="img" aria-label="${Z?'Zemin kat':D.kat+'. kat'} şeması${sec<0?'':', seçili: '+(Z?'Dükkân '+dno():'Daire '+no())}">${S.dis.map(g=>cz(g,'ortak')).join('')}${b.map(k=>{const q=S.b[k],s=Z?satilan.has(`${D.blok}-${dno(k)}`):satildi(k);return`<g data-k="${k}" class="${k===sec?'secili':''}${s?' satik':''}">${cz(q.p,'dis')}${q.o.map(o=>cz(o,'oda')).join('')}<text x="${q.m[0]}" y="${q.m[1]}">${Z?dno(k):no(k)}</text></g>`}).join('')}</svg>`;
  for(const g of $('sema').querySelectorAll('g'))g.onclick=()=>{D.sec=true;D.gr=false;if(Z)D.dk=+g.dataset.k;else D.daire=+g.dataset.k;guncel()}}
let yuz=null;
let ilkG=0;function guncel(){if(ilkG++)acilisKapat();sema();{const s=secili(),G_=D.gr&&D.gor==='tur',y=D.blok+(G_?'G':s?(zemin()?'Z'+D.dk:D.daire):'');if(yuz&&yuz!==y&&(s||G_||yuz[0]!==y[0])){yonel(G_?V.don.gir[D.blok]:s?cephe():HL().on[D.blok]);coz_()}yuz=y;kapiGit();$('ipucu').hidden=G_;document.body.classList.toggle('girisde',G_);$('panel').classList.toggle('bos',!s);$('panel').classList.toggle('giris',G_);$('bgir').setAttribute('aria-pressed',G_);$('panel').classList.toggle('katsiz',!s&&!D.ks)}const Z=zemin(),d=Z?V.dukkan[D.blok][D.dk]:V.daire[D.daire],ad=Z?`${D.blok} Blok, zemin kat, Dükkân ${dno()}`:`${D.blok} Blok, ${D.kat}. kat, Daire ${no()}`,sat=Z?satilan.has(`${D.blok}-${dno()}`):satildi();
  dugmeler($('blok'),[['A','A Blok'],['B','B Blok']],D.blok,v=>{D.blok=v;if(!V.blok[v].includes(D.daire))D.daire=V.blok[v][V.blok[v==='A'?'B':'A'].indexOf(D.daire)];D.dk=0;D.planTek=false;guncel()});
  dugmeler($('kat'),[...(D.gor==='tur'?[[0,'Zemin']]:[]),...[1,2,3,4,5].map(k=>[k,k+'.'])],secili()||D.ks?D.kat:-1,v=>{D.kat=v;D.ks=true;D.gr=false;guncel()});
  $('tur_').textContent=Z?'No':'Daire';$('wa').textContent=Z?'Bu Dükkân İçin Bilgi Al':'Bu Daire İçin Bilgi Al';if(Z)dugmeler($('daire'),V.dukkan[D.blok].map((q,i)=>[i,'Dükkân '+dno(i)]),secili()?D.dk:-1,v=>{D.sec=true;D.dk=v;guncel()});else dugmeler($('daire'),V.blok[D.blok].map(k=>[k,'Daire '+no(k)]),secili()?D.daire:-1,v=>{D.sec=true;D.daire=v;guncel()});
  if(!secili()&&!D.ks){const e=document.createElement('em');e.textContent='Önce kat seçin';$('daire').replaceChildren(e)}
  {const s=sat,w=$('wa');$('durum').replaceChildren(ad,s?rozet():Object.assign(document.createElement('em'),{className:'satista',textContent:'Satışta'}));[...$('daire').children].forEach((b,i)=>{if(Z?satilan.has(`${D.blok}-${dno(i)}`):satildi(V.blok[D.blok][i]))b.append(rozet())});w.classList.toggle('pasif',s);w.setAttribute('aria-disabled',s)}
  $('tip').textContent=Z?'Dükkân':d.tip;$('net').textContent=say(d.net)+' m²';$('brut').textContent=say(d.brut)+' m²';
  $('wa').href='https://wa.me/905327472910?text='+encodeURIComponent(`Merhaba, Proje Özçelik ${ad} (${Z?'':d.tip+', '}brüt ${say(d.brut)} m²) hakkında bilgi almak istiyorum.`);
  if(sat)$('wa').removeAttribute('href');
  if(!secili()){$('durum').textContent=D.gr?`${D.blok} Blok, bina girişi`:D.ks?(Z?'Dükkân seçin':'Daire seçin'):'Kat ve daire seçin';const w=$('wa');w.textContent='Proje İçin Bilgi Al';w.classList.remove('pasif');w.removeAttribute('aria-disabled');w.href='https://wa.me/905327472910?text='+encodeURIComponent('Merhaba, Proje Özçelik hakkında bilgi almak istiyorum.')}
  document.body.classList.toggle('gecemi',D.gece);$('gece').setAttribute('aria-pressed',D.gece);$('gece').lastElementChild.textContent=D.gece?'Gündüz':'Gece';$('gece').setAttribute('aria-label',D.gece?'Gündüz görünüşüne geç':'Gece görünüşüne geç');
  if(!Z)plan();iste()}
function git(g){if(!bolum.includes(g))g='tur';const e_=D.gor;D.gor=g;if(g!=='oda'){D.or=null;D.hol=false;document.body.classList.remove('kabinde')}if(g==='planlar'){if(zemin())D.kat=1;if(e_==='tur')D.planTek=false}if(e_!==g)guncel();for(const b of bolum)$(b).hidden=b!==g;$('panel').hidden=!(g==='tur'||g==='planlar');for(const b of document.querySelectorAll('header [data-git]:not(.marka)')){b.getAttribute('data-git')===(g==='oda'?(D.or?'tur':'planlar'):g)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
  if(g!=='filmler')document.querySelectorAll('video').forEach(v=>v.pause());if(g==='tur')iste();if(g==='planlar')plan();if(g==='galeri')galeri();if(g!=='oda'&&location.hash.slice(1)!==g)history.replaceState(null,'','#'+g)}
document.querySelectorAll('[data-git]').forEach(b=>b.onclick=()=>git(b.getAttribute('data-git')));
const halkaDeg=()=>{for(const m in resim)if(m!==M()){const e=resim[m];for(const[k,v]of e){v.close&&v.close();e.delete(k)}}yukle();coz_();guncel();netle()};
$('gece').onclick=()=>{D.gece=!D.gece;bakYaz();halkaDeg()};
const bakYaz=()=>{document.body.classList.toggle('alcakta',AL());$('bakis').hidden=!V.alcak||D.gece&&!V.alcak.gece;$('bakis').textContent=D.al?'Yukarıdan bak':'Sokaktan bak'};bakYaz();$('bakis').onclick=()=>{D.al=!D.al;if(D.gr){D.gr=false}bakYaz();halkaDeg()};
$('bgir').onclick=()=>{D.gr=!D.gr;D.sec=D.ks=false;guncel()};
$('gir').onclick=()=>{if(D.gr&&D.gor==='tur'){girisAc();return}D.hol=false;D.sec=true;if(zemin()){const f=V.dukkan[D.blok][D.dk].f;G=V.galeri.filter(x=>x.f.startsWith(f+'_'));gi=D.gece?1:0;buyuk();$('buyuk').showModal();return}git('oda');odaAc(V.daire[D.daire].oda.find(o=>o.k&&/salon/.test(o.k)).k)};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='giris')girisAc();else if(h!=='oda')git(h)});
yukle();guncel();setTimeout(netle,900);if(location.hash==='#giris')girisAc();else git(location.hash.slice(1)||'tur');
}

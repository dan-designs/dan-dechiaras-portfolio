/* Aidan: the visual engine. Plain WebGL and JavaScript, no dependencies.
   About 68,000 grains are simulated and each leads three more, so about 270,000 are drawn, in five sizes.

   const r = createAidan(canvas, { headUrl: '/avatar/head.json', voice });
   r.rest(); r.think(); await r.answer('Text to say'); r.destroy();

   States: 'idle' (resting sand), 'ask' (eight layers), 'answer' (the face). */

export const DEFAULTS = { weight: 19, settle: 88, overshoot: 85, grain: 14, tempo: 130, periphery: 40 };

/* Aidan's own colouring, like the colours in a photo. Not site tokens. */
export const LIKENESS = { skin: [.960,.907,.882], hair: [.771,.611,.513], freckle: [.673,.521,.455], eyes: [.648,.742,.828], frame: [.02,.02,.025], cloth: [.075,.075,.09] };

/* The face is seen from slightly above (radians). At rest and while answering, the empty space
   keeps this share of its floating grains. At rest they drift at this share of the answering speed, and the figures around the face fade out. */
const TILT = .15, CALM_AIR = .36, REST_PACE = .46;

const PI = Math.PI, R = Math.random, len = Math.hypot;
const mix = (a, b, t) => a + (b - a) * t;
const cl = (x, a, b) => (x < a ? a : x > b ? b : x);
const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* [n, m, sign] of the standing wave behind each figure */
const modes = [[2,4,1],[4,6,-1],[2,6,1],[2,4,-1],[2,8,1],[4,6,1],[2,8,-1],[2,6,-1]];
const figs = [[0,2,1],[0,4,1],[2,4,1],[0,2,-1],[2,4,-1]];
const vow = { a: 0, e: 1, i: 3, o: 2, u: 7, y: 5 };

const vs=`attribute vec4 p,o;attribute vec3 n,k;attribute float h;uniform float pre,per,pi,ya,oy,zm,asp,gs,dk,fc,pd,yd,sp;uniform vec3 ink,hue,cSkin,cHair,cFrk,cEye,cFrm,cCloth;varying vec4 col;varying float sf;
vec3 rot(vec3 q,float y,float x){float c=cos(y),s=sin(y);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);c=cos(x);s=sin(x);return vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);}
void main(){float dust=step(1.5,k.z),cs=cos(sp),sn=sin(sp);float dst=step(1.5,k.z);vec3 rn=vec3(fract(h*91.7),fract(h*37.3),fract(h*63.1))-.5;vec3 pp=p.xyz+mix(rn*vec3(.05,.05,.03)*(1.-dst)*step(.0001,abs(o.x)+abs(o.y)+k.z)+o.xyz*dst,o.xyz,p.w*(1.-dst));vec3 p3=vec3(pp.x*cs-pp.y*sn,pp.x*sn+pp.y*cs,pp.z);vec3 q=rot(p3,ya+yd,pi+pd),m=rot(n,ya+yd,pi+pd);if(dust>.5)q=rot(pp,(ya+yd)*.6,pd);
float sc=min(1.,asp*1.02),hid=0.;if(dust<.5){vec2 e=(q.xy-vec2(0.,.33))/vec2(.4,.56);vec2 b=(q.xy-vec2(0.,-1.15))/vec2(.95,.6);hid=fc*(1.-p.w)*step(q.z,.25)*max(1.-smoothstep(.75,1.05,length(e)),1.-smoothstep(.8,1.05,length(b)));}
q*=zm*mix(1.,sc,1.-dust*.4);float z=q.z;q.y+=oy;float w=2.9*(1.-z/mix(2.9,7.,p.w));gl_Position=vec4(q.x*2.5/asp,q.y*2.5+.17*w,(-z*.3+pre*.03)*w,w);if(w<.25)gl_Position=vec4(9.,9.,9.,1.);
vec3 L=normalize(vec3(-.55,.5,.66));float d=clamp(dot(m,L),0.,1.);float rim=pow(1.-clamp(m.z,0.,1.),3.)*.35*clamp(m.x+.2,0.,1.);
float knit=step(.35,k.z)*step(k.z,.45),solid=step(1.5,k.x),alb=min(k.x,1.);float lit=(.42+.52*clamp(dot(m,normalize(vec3(-.4,.42,.82))),0.,1.)+rim*.5)*(.45+.55*k.y)*alb;lit=clamp(lit*1.08,0.,1.);
float tone=mix(smoothstep(.2,.95,1.-lit),pow(lit,1.35)*.96+.02,dk);tone=mix(tone,1.,solid);float vis=smoothstep(-.04,.12,m.z);
float fog=clamp(1.-(-z-.1)*.42,.16,1.),bl=max(0.,abs(z-mix(.1,.35,fc))*mix(1.,.55,p.w*fc)-.18);
float a=mix(.85*fog,mix(.05,1.,tone)*vis,p.w)*(1.-hid),s=mix(.95,mix(mix(.86,1.04,tone),.56,solid),p.w);
float keep=1.-smoothstep(per-.03,per+.03,fract(h*57.31));if(dust>.5)a=.75*fog*keep;else a*=1.-fc*step(.5,k.z);
float g=1.+bl*2.2;gl_PointSize=min(gs*s*sc*2.9/w*o.w*(.9+.2*h)*g*mix(.8,mix(.66,.94,max(dk,knit)),p.w*(1.-solid)),48.);if(pre>.5){gl_PointSize=gs*sc*mix(mix(2.6,3.7,dk),4.6,knit);if(p.w<.8||(h>1.-.1*per&&knit<.5)||(knit>.5&&abs(p.x)>.5+.34*fract(h*23.7))||p.y<mix(-.42,-.64,knit)-.3*fract(h*17.9)||m.z<.05||solid>.5||dust>.5)gl_Position=vec4(9.,9.,9.,1.);if(solid>.5&&p.w>=.8&&m.z>=.02){gl_PointSize=gs*sc*.6;gl_Position=vec4(q.x*2.5/asp,q.y*2.5+.17*w,(-z*.3+.002)*w,w);}}a/=pow(g,1.55);float bigG=smoothstep(1.3,2.8,o.w);a*=mix(1.,.5,bigG)*mix(1.,.72,(1.-p.w)*(1.-dst));sf=clamp(bl*.9+bigG*.75,0.,1.);
float hh=step(h,mix(.26,.11*(1.-solid),p.w));vec3 c3=mix(ink,hue,hh);
/* the settled face takes on real colouring: full in the dark, a hint of it in the light */
float id=floor(k.z*10.+.5)*step(k.z,.45),isH=step(.5,id)*step(id,1.5),isF=step(1.5,id)*step(id,2.5),isE=step(2.5,id)*step(id,3.5);
vec3 lc=isH>.5?mix(cHair*(.34+1.0*lit),vec3(.957,.883,.80),.45*smoothstep(.55,.95,lit)):isF>.5?cFrk*(.6+.55*lit):isE>.5?cEye*(.4+.62*lit):cSkin*(.16+.86*pow(lit,1.25));
lc=mix(lc,cCloth*.75+vec3(.21,.215,.23)*pow(lit*1.5,2.)+vec3(.5,.51,.54)*rim,knit);
vec3 lt=mix(ink,isH>.5?cHair*(.62+.3*lit):isF>.5?cFrk*.9:isE>.5?cEye*.7:ink,.86);lt=mix(lt,cCloth*.8+vec3(.20)*pow(lit*1.5,2.4),knit);
vec3 fcA=mix(lt,lc,dk);float fcD=mix(isF>.5?max(a,.62*vis):isE>.5?max(a,.8*vis):a,mix(.92,.5,bigG)*vis,dk);fcD=mix(fcD,mix(.95,.6,bigG)*vis,knit);
float on=p.w*step(k.z,.45)*(1.-solid);c3=mix(c3,fcA,on*(1.-.6*hh*(1.-dk)*(1.-knit)));a=mix(a,fcD,on);
if(solid>.5){vec3 fr=mix(cFrm,vec3(.5),step(.93,h)*dk*.8);c3=mix(c3,fr,p.w);a=mix(a,.95*vis,p.w);}
if(pre>.5&&solid<.5){c3*=isH>.5?.42:knit>.5?.7:.8;float cap=isH*step(.1,p.y)*max(step(.3,abs(p.x)),step(.55,p.y));if(dk<.5&&cap>.5)c3=lt*1.15;a=.94*max(dk,max(knit,cap*.24));sf=-1.;}
col=vec4(c3,a);}`;
const fs=`precision mediump float;varying vec4 col;varying float sf;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=sf<0.?col.a:col.a*(1.-smoothstep(mix(.36,.02,sf),.5,d));gl_FragColor=vec4(col.rgb*a,a);}`;

/* Mouth timing estimated from spelling. Replace with real audio analysis when recordings exist. */
function timeline(txt) {
  let t = 0; const k = [];
  for (const ch of txt) {
    const c = ch.toLowerCase(); k.push([t, c]);
    t += /[aeiouy]/.test(c) ? .095 : /[.!?]/.test(c) ? .38 : /[,;:]/.test(c) ? .22 : c === ' ' ? .05 : .058;
  }
  return { txt, k, t: 0, end: t, i: -1, word: -1 };
}

export function createAidan(canvas, opts = {}) {
  const o_ = { headUrl: 'head.json', voice: null, dark: false, colors: {}, lead: 2.9, linger: 1,
    reducedMotion: matchMedia('(prefers-reduced-motion:reduce)').matches,
    small: Math.min(innerWidth, innerHeight) < 560, onStep() {}, onState() {}, onProgress() {}, onVoiceBlocked() {}, ...opts };
  const RM = o_.reducedMotion, small = o_.small, N = o_.grains || (small ? 36000 : 68000);
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) throw new Error('webgl-unavailable');
  const set = { ...DEFAULTS, ...o_.settings };
  let colors = { ink: [.07,.07,.09], think: [.846,.641,.116], answer: [.122,.270,.688], ...LIKENESS, ...o_.colors }, dark = o_.dark ? 1 : 0;
  let act = N, DL = new Float32Array(0), ready = false, dead = false, paused = false, seen = true, raf = 0, last = 0, slow = 0;

  /* role: 0 face, 1 surrounding figure, 2 flying grain */
  /* every simulated grain leads three more that ride along with it, so four times as many are drawn */
  const FOL=o_.followers??(small?2:3);let passes=FOL+1;const st4=[];for(let f=0;f<=FOL;f++)st4.push({o:new Float32Array(N*4),k:new Float32Array(N*3),h:new Float32Array(N)});
  const SIZES=[.42,.72,1.08,1.75,3.1],anySize=()=>{const r=R();return SIZES[r<.36?0:r<.66?1:r<.86?2:r<.965?3:4]};
  const role=new Uint8Array(N),F=new Float32Array(N*3),nrm=new Float32Array(N*3),mat=new Float32Array(N*3),slot=new Int32Array(N).fill(-1),kind=new Uint8Array(N),ring=new Float32Array(N);
  const P=new Float32Array(N*4),V=new Float32Array(N*3),H=new Float32Array(N*2),seed=new Float32Array(N),lay=new Float32Array(N),side=Math.ceil(Math.sqrt(N));
  for(let i=0;i<N;i++){role[i]=i%5===4?(i%10===4?1:2):0;const k=(i*7919)%N;H[i*2]=((k%side+R())/side)*2-1;H[i*2+1]=((Math.floor(k/side)+R())/side)*2-1;seed[i]=R();lay[i]=Math.floor(R()*8);mat[i*3]=1;mat[i*3+1]=1;mat[i*3+2]=role[i];
   P[i*4]=H[i*2];P[i*4+1]=H[i*2+1];for(const q of st4){q.k.set([1,1,role[i]],i*3);q.h[i]=seed[i]>.93?seed[i]:R()*.93;q.o[i*4+3]=anySize();if(role[i]===2&&q!==st4[0]){q.o[i*4]=(R()-.5)*.9;q.o[i*4+1]=(R()-.5)*.7;q.o[i*4+2]=(R()-.5)*.9}}
   if(role[i]===2){P[i*4]=(R()*2-1)*2.4;P[i*4+1]=(R()*2-1)*1.6;P[i*4+2]=(R()*2-1)*1.7}}
  const st={s:'idle',t:0,pitch:-1.12,yaw:0,y:-.1,mode:0,fig:0,step:0,clock:0,amp:0,o:0,w:0,r:0,T:0,zoom:1,face:0,spin:0,air:CALM_AIR,ox:0,oy:0,dx:0,dy:0,blink:0,gx:0,gy:0,ny:0,nx:0};
  let hue=[...colors.ink],sp=null,nextBlink=2,bt=9,hx=0,hy=0,drag=0,px=0,py=0,lx=0,ly=0;

  async function loadHead(){
   const d=await(await fetch(o_.headUrl)).json(),u=(k,T)=>{const b=atob(d[k]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
   const p=u('pos',Int16Array),n=u('nrm',Int8Array),t=u('tone',Uint8Array),lk=u('look',Uint8Array),fo=u('off',Int8Array),ft=u('ftone',Uint8Array),fl=u('flook',Uint8Array),ao=u('ao',Uint8Array),k=u('kind',Uint8Array),id=u('idx',Uint32Array),dl=u('delta',Int8Array),mp=new Int32Array(d.count).fill(-1);id.forEach((v,i)=>mp[v]=i);
   DL=Float32Array.from(dl,v=>v/500);let j=0;
   for(let i=0;i<N;i++){if(role[i])continue;const q=j++%d.count;for(let c=0;c<3;c++){F[i*3+c]=p[q*3+c]/16000;nrm[i*3+c]=n[q*3+c]/127}
    for(let f=0;f<=FOL;f++){const g=st4[f],w=(f-1)*d.count+q,z=f?fl[w]:lk[q];g.k[i*3]=k[q]===4?2:(f?ft[w]:t[q])/255;g.k[i*3+1]=ao[q]/255;g.k[i*3+2]=(z&7)*.1;g.o[i*4+3]=SIZES[z>>3];if(f)for(let c=0;c<3;c++)g.o[i*4+c]=fo[w*3+c]/2000}kind[i]=k[q];slot[i]=mp[q];ring[i]=cl(len(F[i*3],F[i*3+1]-.3)/1.5,0,.999)}
   if(dead)return;gl.bindBuffer(gl.ARRAY_BUFFER,bn);gl.bufferSubData(gl.ARRAY_BUFFER,0,nrm);for(const g of st4){gl.bindBuffer(gl.ARRAY_BUFFER,g.bo);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.o);gl.bindBuffer(gl.ARRAY_BUFFER,g.bk);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.k)}ready=true}

  function to(s){st.s=s;st.t=0;st.spin=Math.atan2(Math.sin(st.spin),Math.cos(st.spin));if(s==='ask'){st.fig=0;st.clock=0}o_.onState(s)}
  function finish(r){const d=sp;sp=null;o_.voice?.cancel();d?.resolve(r)}

  function speech(dt){let o=0,w=0,r=0,e=0;
   if(sp){sp.t+=dt;
    if(!sp.started&&sp.t>=0){sp.started=true;const me=sp;
     if(sp.speak&&o_.voice?.supported){sp.waiting=true;sp.limit=sp.end*2.2+4;
      o_.voice.speak(sp.txt,{onStart(){if(sp===me){me.heard=true;me.t=0}},onWord(i){if(sp===me&&me.k[i])me.t=me.k[i][0]},onBlocked(){if(sp===me){me.blocked=true;o_.onVoiceBlocked()}},onEnd(){if(sp===me){me.waiting=false;if(!me.blocked)me.t=Math.max(me.t,me.end)}}})}}
    if(sp.waiting&&(sp.age=(sp.age||0)+dt)>sp.limit)sp.waiting=false;
    let i=-1;while(i+1<sp.k.length&&sp.k[i+1][0]<=sp.t)i++;
    if(i>=0&&sp.t<sp.end){const c=sp.k[i][1];
     if('aeiouy'.includes(c)){o={a:.5,e:.32,i:.22,o:.42,u:.22,y:.22}[c];w={a:.2,e:.6,i:.8,o:0,u:0,y:.5}[c];r='ou'.includes(c)?.9:0;e=1}else if('mbp'.includes(c)){o=-.03;e=.25}else if(/[a-z]/.test(c)){o=.12;e=.5;r='wrq'.includes(c)?.5:0}}
    if(i!==sp.i){const a=cl(i+1,0,sp.txt.length);let j=a;while(j<sp.txt.length&&sp.txt[j]!==' ')j++;
     if(j!==sp.word){o_.onProgress(j,sp.txt);const v=sp.txt.slice(a,j).toLowerCase().match(/[aeiouy]/);if(v)st.mode=vow[v[0]];if(R()<.3){st.ny=(R()-.5)*.16;st.nx=(R()-.5)*.09}}sp.word=j;sp.i=i}
    if(sp.t>sp.end+o_.linger&&!sp.waiting)finish('done')}
   const k=1-Math.exp(-dt*20);st.o+=(o-st.o)*k;st.w+=(w-st.w)*k;st.r+=(r-st.r)*k;st.amp+=(e-st.amp)*k}

  function sim(dt){const g=set,s=st.s,face=s==='answer',gen=face,ask=s==='ask',idle=s==='idle',per=cl(g.periphery/100,.02,1);st.t+=dt;st.T+=dt;const T=st.T;
   st.clock+=dt*g.tempo/60*4;const n=Math.floor(st.clock)%16;if(n!==st.step){st.step=n;o_.onStep(n);if(ask&&n===0&&st.t>1)st.fig=(st.fig+1)%figs.length}
   speech(dt);if(ask)st.spin+=RM?0:dt*.3*ss(0,2,st.t);else st.spin*=Math.exp(-dt*2);
   const pose={idle:[-1.1,0,-.05,1],ask:[-.98+Math.sin(T*.35)*.1,Math.sin(T*.27)*.16,.02,.9],answer:[TILT,Math.sin(T*.42)*.13,.02,1.04]}[s],kp=1-Math.exp(-dt*(idle?1.5:2.2)),z4=1-Math.exp(-dt*4);
   st.dx*=Math.exp(-dt*(drag?0:.9));st.dy*=Math.exp(-dt*(drag?0:.9));st.ox+=(st.dx+(RM?0:px*.16)-st.ox)*z4*1.6;st.oy+=(st.dy+(RM?0:py*.1)-st.oy)*z4*1.6;
   st.pitch+=(pose[0]-st.pitch)*kp;st.yaw+=((RM?0:pose[1])-st.yaw)*kp;st.y+=(pose[2]-st.y)*kp;st.zoom+=(pose[3]-st.zoom)*kp;st.face+=((face?1:0)-st.face)*(1-Math.exp(-dt*1.6));
   st.air+=((ask?1:CALM_AIR)-st.air)*(1-Math.exp(-dt*1.6));const hT=ask?colors.think:face?colors.answer:colors.ink;for(let i=0;i<3;i++)hue[i]+=(hT[i]-hue[i])*z4;
   if((nextBlink-=dt)<0){nextBlink=2+R()*3.4;bt=0;st.gx=(R()-.5)*.012;st.gy=(R()-.5)*.006}bt+=dt;st.blink=bt<.07?bt/.07:bt<.2?1-(bt-.07)/.13:0;
   hy+=(st.ny-hy)*dt*4;hx+=(st.nx-hx)*dt*4;const cy=Math.cos(hy),sy=Math.sin(hy),cx=Math.cos(hx),sx=Math.sin(hx);
   const heavy=g.weight/100,K=mix(70,16,heavy),D0=2*Math.sqrt(K)*mix(1.1,.38,g.overshoot/100),wave=mix(.3,2.4,g.settle/100);
   const[mn,mm,sg]=ask?figs[st.fig]:modes[st.mode],a=mn*PI/2,b=mm*PI/2,base=mix(3.4,1.6,heavy)/(Math.max(mm,3)*.35);
   const beat=Math.exp(-(st.clock%4)*.9),G=mix(3,9,heavy),amp=st.amp,drg=Math.exp(-dt*(idle?2.2:3.2)),br=Math.sin(T*1.3)*.005,calm=RM?.25:1;
   const damp=Math.exp(-dt*D0),firm=Math.exp(-dt*21),{o,w,r,blink}=st;
 for(let i=0;i<act;i++){const p=i*4,v=i*3;let x=P[p],y=P[p+1],z=P[p+2],q=P[p+3],vx=V[v],vy=V[v+1],vz=V[v+2];const h=seed[i],ro=role[i];
  if(ro===2){/* flying grains: a slow current that speech pushes outward */
   const go=idle?calm*REST_PACE:calm,sw=ask?.5:.07,l=len(x,y,z)+.3,pu=amp*.18*per/l;
   vx+=((z*sw+Math.sin(y*2.1+T*.31+h*6)*.13+x*pu)*go-vx)*dt*1.7;vy+=((Math.sin(x*1.7-T*.23+h*4)*.1+(ask?.05:.015)+y*pu*.7)*go-vy)*dt*1.7;vz+=((-x*sw+Math.cos(x*1.3+y*1.9+T*.2)*.12+z*pu)*go-vz)*dt*1.7;
   x+=vx*dt;y+=vy*dt;z+=vz*dt;if(x>2.5)x-=5;else if(x<-2.5)x+=5;if(y>1.7)y-=3.4;else if(y<-1.7)y+=3.4;if(z>1.9)z-=3.8;else if(z<-1.9)z+=3.8;q=0;
  }else if(face&&!ro&&ready&&st.t>Math.floor(ring[i]*8)/8*wave+h*.3){
   let tx=F[v],ty=F[v+1],tz=F[v+2];const j=slot[i]*12;let mv=0;
   if(j>=0){mv=1;tx+=DL[j]*o+DL[j+3]*w+DL[j+6]*r+DL[j+9]*blink;ty+=DL[j+1]*o+DL[j+4]*w+DL[j+7]*r+DL[j+10]*blink;tz+=DL[j+2]*o+DL[j+5]*w+DL[j+8]*r+DL[j+11]*blink}
   if(kind[i]===1||kind[i]===3){mv=1;tx+=st.gx;ty+=st.gy}
   const nk=kind[i]===6?0:ss(-.62,-.3,ty);if(nk){const X=tx,Y=ty+.4,Z=tz+.05,x1=X*cy+Z*sy,z1=-X*sy+Z*cy,y1=Y*cx-z1*sx,z2=Y*sx+z1*cx;tx+=(x1-X)*nk;ty+=(y1-Y)*nk;tz+=(z2-Z)*nk}
   ty+=br*(1-nk*.5);
   if(kind[i]===4||kind[i]===6){mv=1}else if(gen&&h>1-.036*per){const u=(h-1+.036*per)/(.036*per),f=.02+.14*u*u*(1+amp*.7);tx+=nrm[v]*f*(1+Math.sin(T*1.7+h*90))*.7+Math.sin(T*.9+ty*7)*f*.5;ty+=Math.sin(T*1.1+h*70+tx*5)*f*.6;tz+=nrm[v+2]*f*.6}
   else if(h>1-.05*per){const f=.04*(h-1+.05*per)/(.05*per);tx+=nrm[v]*f;ty+=nrm[v+1]*f+Math.sin(T+h*50)*f*.4;tz+=nrm[v+2]*f}
   const kk=K*(1+q*(mv?10:3)),dd=mix(damp,firm,q*q);
   vx=(vx+(tx-x)*kk*dt)*dd;vy=(vy+(ty-y)*kk*dt)*dd;vz=(vz+(tz-z)*kk*dt)*dd;
   q+=((len(tx-x,ty-y,tz-z)<.14?1:0)-q)*Math.min(1,dt*2.6);x+=vx*dt;y+=vy*dt;z+=vz*dt;
  }else{q-=q*Math.min(1,dt*2.6);
   if(idle){const wv=.02;vx+=((H[i*2]-x)*.5+Math.sin(y*5+T*.184+h)*wv)*dt;vy+=((H[i*2+1]-y)*.5+Math.cos(x*5-T*.138)*wv)*dt;if(z<.004&&h>.99)vz+=R()*dt*6;
    const fl=.022*Math.sin(x*PI*4+Math.sin(y*PI*2)*.9+T*.092)+.022;vx*=drg;vy*=drg;vz-=G*dt;z+=vz*dt;if(z<fl){z=z<fl-.05?z+(fl-z)*Math.min(1,dt*5):fl;if(vz<0)vz=vz<-.5?-vz*.18:0}
    x+=vx*dt;y+=vy*dt;
   }else{/* eight stacked plates, each a slice through one changing volume */
    const e=face?1.75:1,L=lay[i],zl=face?mix(-1.5,.25,L/7):(L/7*2-1)*.7,c=face?.75*Math.sin(L*.79+T*.55):1.35*Math.sin(L*.79+T*.4)*(mn?.6:1),A=a/e,B=b/e,ux=(x+e)*A,uy=(y+e)*B,wx=(x+e)*B,wy=(y+e)*A;
    const c1=Math.cos(ux),c2=Math.cos(uy),c3=Math.cos(wx),c4=Math.cos(wy),f=c1*c2+sg*c3*c4-c,pl=base*(face?.75:2.6)*e;
    vx+=f*(A*Math.sin(ux)*c2+sg*B*Math.sin(wx)*c4)*pl*dt;vy+=f*(B*c1*Math.sin(uy)+sg*A*c3*Math.sin(wy))*pl*dt;
    const fr=(face?.6+amp*2.2*per:.06+beat*.3)*calm*(h>1-.14*per?4:1);
    vx+=(R()-.5)*fr*dt*8;vy+=(R()-.5)*fr*dt*8;vz+=((zl-z)*13+(R()-.5)*fr*16)*dt;
    if(face){const ex=x/.62,ey=(y-.1)/1.05,rr=ex*ex+ey*ey;if(rr<1&&z>-.75){const l=Math.sqrt(rr)+.08;vx+=ex/l*6*dt;vy+=ey/l*3*dt;vz-=3*dt}}
    vx*=drg;vy*=drg;vz*=drg;x+=vx*dt;y+=vy*dt;z+=vz*dt;
    if(x>e){x=e;vx*=-.3}else if(x<-e){x=-e;vx*=-.3}if(y>e){y=e;vy*=-.3}else if(y<-e){y=-e;vy*=-.3}}}
  P[p]=x;P[p+1]=y;P[p+2]=z;P[p+3]=q;V[v]=vx;V[v+1]=vy;V[v+2]=vz}}

  const pr=gl.createProgram(),U={};
  for(const[t,src]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const q=gl.createShader(t);gl.shaderSource(q,src);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));gl.attachShader(pr,q)}
  gl.linkProgram(pr);gl.useProgram(pr);for(const k of['pre','per','pi','ya','oy','zm','asp','gs','dk','ink','hue','cSkin','cHair','cFrk','cEye','cFrm','cCloth','fc','pd','yd','sp'])U[k]=gl.getUniformLocation(pr,k);
  const mk=(n,z,d,u)=>{const b=gl.createBuffer(),l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,0,0);return b};
  st4[0].h.set(seed);const bn=mk('n',3,nrm,gl.STATIC_DRAW);for(const g of st4){g.bo=mk('o',4,g.o,gl.STATIC_DRAW);g.bk=mk('k',3,g.k,gl.STATIC_DRAW);g.bh=mk('h',1,g.h,gl.STATIC_DRAW)}
  const loc=Object.fromEntries(['o','k','h'].map(a=>[a,gl.getAttribLocation(pr,a)])),use=g=>{for(const[a,z,b]of[['o',4,g.bo],['k',3,g.bk],['h',1,g.bh]]){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(loc[a],z,gl.FLOAT,false,0,0)}};
  const bp=mk('p',4,P,gl.DYNAMIC_DRAW);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

  function draw(){const d=Math.min(devicePixelRatio||1,2),W=Math.round(canvas.clientWidth*d),Hh=Math.round(canvas.clientHeight*d);if(!W||!Hh)return;if(canvas.width!==W||canvas.height!==Hh){canvas.width=W;canvas.height=Hh}
   gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferSubData(gl.ARRAY_BUFFER,0,P);
   const f=(k,v)=>gl.uniform1f(U[k],v);f('per',set.periphery/100*st.air);f('pi',st.pitch);f('ya',st.yaw);f('oy',st.y);f('zm',st.zoom*.74*(1+st.face*.38*cl(1.25-W/Hh,0,.75)));f('asp',W/Hh);f('dk',dark);f('fc',st.face);f('pd',st.oy);f('yd',st.ox);f('sp',st.spin);
   f('gs',Hh*mix(.0026,.0088,set.grain/100)*(small?1.35:1));gl.uniform3fv(U.ink,colors.ink);gl.uniform3fv(U.hue,hue);for(const[k,c]of[['cSkin','skin'],['cHair','hair'],['cFrk','freckle'],['cEye','eyes'],['cFrm','frame'],['cCloth','cloth']])gl.uniform3fv(U[k],colors[c]);
   /* the settled face writes depth first, so nothing behind it shows through.
      It also lays a solid base under the clothes and hair, and under the skin in the dark theme, so gaps do
      not look like marks */
   if(st.face>.3){gl.depthMask(true);f('pre',1);for(let m=dark?1:0;m<2;m++){const c=m>0;gl.colorMask(c,c,c,c);for(let f_=Math.min(passes,dark?3:2)-1;f_>=0;f_--){use(st4[f_]);gl.drawArrays(gl.POINTS,0,act)}}}
   gl.depthMask(false);f('pre',0);for(let f_=passes-1;f_>=0;f_--){use(st4[f_]);gl.drawArrays(gl.POINTS,0,act)}gl.depthMask(true)}

  const ac=new AbortController(),on=(e,f)=>canvas.addEventListener(e,f,{signal:ac.signal});
  on('pointerdown',e=>{drag=1;lx=e.clientX;ly=e.clientY;try{canvas.setPointerCapture(e.pointerId)}catch{}});
  on('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1}if(drag){st.dx=cl(st.dx+(e.clientX-lx)*.007,-.45,.45);st.dy=cl(st.dy+(e.clientY-ly)*.004,-.3,.3);lx=e.clientX;ly=e.clientY}});
  for(const k of['pointerup','pointercancel','lostpointercapture'])on(k,()=>drag=0);
  const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(canvas);

  function frame(t){if(dead)return;raf=requestAnimationFrame(frame);const raw=t-last;last=t;if(!seen)return;
   if(!paused){sim(cl(raw/1000,.001,.033));if(raw<200)slow+=((raw>27?1:0)-slow)*.02;if(slow>.7){if(passes>2){passes--;slow=.2}else if(act>18000){act=Math.floor(act*.8);slow=.2}}}draw()}
  raf=requestAnimationFrame(frame);
  const loaded=loadHead();

  return {
    loaded, state: () => st.s, grains: () => act*passes,
    rest(){finish('stopped');to('idle')},
    think(){finish('stopped');to('ask')},
    /* Resolves 'done' when speech ends, or 'stopped' if interrupted. speak:false shows captions only. */
    answer(text,{speak=true}={}){finish('stopped');to('answer');return new Promise(resolve=>{sp=Object.assign(timeline(text),{t:-(RM?.6:o_.lead),speak,resolve})})},
    setSettings(v){Object.assign(set,v)},
    setColors(c,isDark){colors={...colors,...c};dark=isDark?1:0},
    pause(){paused=true;o_.voice?.cancel()},
    resume(){paused=false},
    destroy(){dead=true;cancelAnimationFrame(raf);ac.abort();io.disconnect();finish('stopped');gl.getExtension('WEBGL_lose_context')?.loseContext()},
    _test:{sim,draw,stop(){dead=true}}, 
  };
}

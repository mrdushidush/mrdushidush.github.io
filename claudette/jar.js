// The bell jar: one fragment shader, no libraries. Glass and light are computed per pixel; the turned
// brass (bell, base) comes from two small distance maps drawn here from their outlines.
(() => {
const VERT = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FRAG = `#version 300 es
precision highp float;precision highp int;
uniform vec4 V;uniform vec2 J;uniform vec3 C;uniform vec4 S;uniform vec4 W;uniform vec4 A;uniform float Q;uniform float M;
uniform sampler2D B0,B1,TX;out vec4 O;
#define Z min(0,int(Q))
const vec3 PIV=vec3(0.,1.62,0.);const float H=1.5;const float TH=.036;
const vec3 GC=vec3(1.5,.36,.86);const vec3 GN=vec3(.2286,.3047,.9246);
const vec3 KEY=vec3(-.6286,.6129,.4787);const vec3 RIM=vec3(.8165,.4082,.4082);
#define NE mix(vec3(.02,.72,1.),vec3(1.,.035,.40),S.z)
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
vec3 hue(float h){return h<.40?vec3(1.,.05,.40):h<.72?vec3(.03,.60,1.):h<.90?vec3(.40,.10,1.):vec3(1.,.66,.04);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec4 prof(sampler2D t,vec2 q,vec2 lo,vec2 hi){vec2 c=clamp(q,lo+.004,hi-.004);vec4 v=textureLod(t,(c-lo)/(hi-lo),0.);v.x+=length(q-c);return v;}
vec4 base(vec3 p){return prof(B0,vec2(length(p.xz),p.y),vec2(0,-.62),vec2(1.9,.2));}
vec3 inBell(vec3 p){p-=PIV;p.xy=rot(S.x)*p.xy;return p;}
vec4 bell(vec3 p){vec3 q=inBell(p);return prof(B1,vec2(length(q.xz),q.y),vec2(0,-1.),vec2(.7,.1));}
float seg(vec3 p,vec3 a,vec3 b,float r){vec3 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float rcyl(vec2 q,vec2 h,float r){vec2 d=abs(q)-h+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
void gb(out vec3 u,out vec3 v){u=normalize(cross(vec3(0,1,0),GN));v=cross(GN,u);}
vec3 inGauge(vec3 p){vec3 u,v;gb(u,v);p-=GC;return vec3(dot(p,u),dot(p,v),dot(p,GN));}
#ifndef THING
#define THING 0
#endif
uniform float L; // how far the glass is lifted
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float arc(vec3 p,float R,float r,float s){return length(vec2(length(p.xy)-R,p.z))-r+step(p.x*s,0.)*0.;}
float tri(vec3 p,vec3 a,vec3 b,vec3 c){vec3 ba=b-a,pa=p-a,cb=c-b,pb=p-b,ac=a-c,pc=p-c,n=cross(ba,ac);
  return sqrt((sign(dot(cross(ba,n),pa))+sign(dot(cross(cb,n),pb))+sign(dot(cross(ac,n),pc))<2.)?min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa,ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa),dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb,cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb)),dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc,ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc)):dot(n,pa)*dot(n,pa)/dot(n,n));}
float brace(vec3 p,float s){ // a curly brace of brass rod
  p.x*=s;p.y=abs(p.y-1.02);float R=.17,r=.058,d;
  vec3 a=p-vec3(-.17,0,0);a.y-=R;d=(a.x>0.&&a.y<0.||false)?1e3:1e3;
  // tip quarter: from (-.34,0) curving to (-.17,.17); stem; end quarter to (0,.72)
  vec3 q=p-vec3(-.34,.17,0);d=length(vec2(q.x>0.&&q.y<0.?length(q.xy)-R:min(length(q.xy-vec2(R,0)),length(q.xy-vec2(0,-R))),q.z))-r;
  d=min(d,seg(p,vec3(-.17,.17,0),vec3(-.17,.55,0),r));
  q=p-vec3(0.,.55,0);d=min(d,length(vec2(q.x<0.&&q.y>0.?length(q.xy)-R:min(length(q.xy-vec2(-R,0)),length(q.xy-vec2(0,R))),q.z))-r);
  return min(d,seg(p,vec3(0,.72,0),vec3(.05,.72,0),r));}
vec2 thing(vec3 p){
#if THING==1
  vec3 q=p;q.xz=rot(.32)*q.xz;float d=min(brace(q+vec3(.30,0,0),1.),brace(q-vec3(.30,0,0),-1.));
  d=min(d,rcyl(vec2(length((q.xz)/vec2(1.9,1.))*1.,q.y-.03),vec2(.3,.03),.015));d=min(d,min(seg(q,vec3(-.47,.05,0),vec3(-.47,.35,0),.02),seg(q,vec3(.47,.05,0),vec3(.47,.35,0),.02)));
  float c=1e3;for(int i=0;i<3;i++)c=min(c,length(q-vec3(-.15+.15*float(i),1.02,0))-.045);
  return d<c?vec2(d,3.):vec2(c,7.);
#elif THING==2
  vec3 q=p-vec3(.05,1.18,0);q.xz=rot(.42)*q.xz;q.xy=rot(-.5)*q.xy;float d=length(vec2(length(q.xy)-.46,q.z))-.052;
  d=min(d,seg(q,vec3(0,-.5,0),vec3(0,-.66,0),.04));float hd=seg(q,vec3(0,-.70,0),vec3(0,-1.2,0),.062+.012*sin(q.y*18.));d=min(d,seg(q,vec3(0,-.66,0),vec3(0,-.71,0),.068));
  d=min(d,min(seg(p,vec3(-.42,.0,-.12),vec3(-.16,.72,-.1),.018),rcyl(vec2(length(p.xz-vec2(-.42,-.12)),p.y-.02),vec2(.12,.02),.01)));
  return d<hd?vec2(d,3.):vec2(hd,8.);
#elif THING==3
  float d=1e3,id=6.;for(int i=0;i<4;i++){float k=float(i);vec3 q=p-vec3(.04*sin(k*2.1),.115+k*.215,.03*cos(k*1.7));q.xz=rot(.35+.34*sin(k*2.6+.4))*q.xz;
    vec3 b=vec3(.60-.045*k,.095,.42-.03*k);float cv=max(bx(q,b,.022),-bx(q-vec3(.06,0,0),b-vec3(.0,.022,-.05),.004));float pg=bx(q+vec3(.0,0,0),b-vec3(.035,.02,.028),.006);
    if(cv<d){d=cv;id=i==0?7.:i==1?8.:i==2?9.:7.;}if(pg<d){d=pg;id=6.;}}
  vec3 rb=p-vec3(.02,.98,0.);float br=length(vec2(length(rb.xz)-.13,rb.y*1.))-.0;return vec2(d,id);
#elif THING==4
  vec3 q=p-vec3(.02,1.05,0);q.xz=rot(-.75)*q.xz;q.xy=rot(.42)*q.xy;q.yz=rot(.22)*q.yz;q*=1.12;vec3 n=vec3(.72,0,0),t=vec3(-.62,.0,0);
  float d=min(tri(q,n,vec3(-.62,.10,.50),vec3(-.62,.0,.05)),tri(q,n,vec3(-.62,.10,-.50),vec3(-.62,.0,-.05)));d=min(d,min(tri(q,n,vec3(-.62,0.,.05),vec3(-.58,-.24,0.)),tri(q,n,vec3(-.62,0.,-.05),vec3(-.58,-.24,0.))));
  d=d/1.12-.006;float w=min(seg(p,vec3(-.1,0,-.05),vec3(-.02,.86,-.0),.012),rcyl(vec2(length(p.xz-vec2(-.1,-.05)),p.y-.02),vec2(.13,.02),.01));return d<w?vec2(d,6.):vec2(w,3.);
#else
  return vec2(1e3,3.);
#endif
}
float crook(vec3 p){
  float d=seg(p,vec3(-.64,.0,0),vec3(-.64,1.62,0),.03);
  vec3 q=p-vec3(-.32,1.62,0);float a=length(q.xy)-.32;float t=length(vec2(q.y>0.?a:length(vec2(abs(q.x)-.32,q.y)),q.z))-.03;
  d=min(d,t);
  d=min(d,rcyl(vec2(length(p.xz-vec2(-.64,0)),p.y-.03),vec2(.1,.035),.02));
  d=min(d,length(p-vec3(-.64,.115,0))-.055);d=min(d,rcyl(vec2(length(p.xz-vec2(-.64,0)),p.y-1.62),vec2(.05,.03),.012));
  return d;}
float clapper(vec3 p){p-=PIV;p.xy=rot(S.y)*p.xy;float d=seg(p,vec3(0,-.25,0),vec3(0,-.78,0),.013);p.y+=.8;p.y*=.86;return min(d,length(p)-.072);}
float gauge(vec3 p){vec3 q=inGauge(p);float r=length(q.xy);
  float d=rcyl(vec2(r,q.z),vec2(.34,.07),.03);d=max(d,-rcyl(vec2(r,q.z-.075),vec2(.288,.05),.01));
  d=min(d,seg(p,GC-vec3(.03,.36,.02),GC-vec3(.0,.5,.03),.05));d=min(d,length(p-(GC-vec3(.02,.4,.02)))-.075);
  d=min(d,seg(p,GC-vec3(0,.5,.03),vec3(1.05,-.09,.55),.045));return d;}
// ids: 1 base, 2 bell, 3 crook, 4 clapper, 5 gauge
#if THING>0
vec2 map(vec3 p){vec2 h=vec2(base(p).x,1.),t=thing(p);return t.x<h.x?t:h;}
#else
vec2 map(vec3 p){vec2 h=vec2(base(p).x,1.);float d=bell(p).x;if(d<h.x)h=vec2(d,2.);d=crook(p);if(d<h.x)h=vec2(d,3.);d=clapper(p);if(d<h.x)h=vec2(d,4.);
  d=length(p-GC+vec3(0,.2,0))-.62;if(d<.25)d=gauge(p);if(d<h.x)h=vec2(d,5.);return h;}
#endif
vec3 nrm(vec3 p,float id){
  if(id<1.5){vec4 b=base(p);vec2 r=p.xz/max(length(p.xz),1e-4);return normalize(vec3(r.x*b.y,b.z,r.y*b.y));}
  if(id<2.5){vec3 q=inBell(p);vec4 b=bell(p);vec2 r=q.xz/max(length(q.xz),1e-4);vec3 n=normalize(vec3(r.x*b.y,b.z,r.y*b.y));n.xy=n.xy*rot(S.x);return n;}
  vec3 n=vec3(0);for(int i=Z;i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+e*.0013).x;}return normalize(n);}
float panel(vec3 d,vec3 l,vec2 h,float r,float bars){float z=dot(d,l);if(z<=.02)return 0.;vec3 u=normalize(cross(vec3(0,1,0),l)),v=cross(l,u);
  vec2 p=vec2(dot(d,u),dot(d,v))/z;float e=.018+r*.7;vec2 a=smoothstep(h+e,h-e,abs(p));
  float b=1.;if(bars>0.){float w=h.y*.155,g=smoothstep(.022+r*.2,.036+r*.2,abs(mod(p.y+w*.5,w)-w*.5));b=mix(.72,g,clamp(1.-r*5.,0.,1.));}
  return a.x*a.y*b*(h.x*h.y)/((h.x+r*.5)*(h.y+r*.5));}
vec3 sky(vec3 d,float r){
  vec3 c=mix(vec3(.004,.002,.012),vec3(.026,.008,.075),smoothstep(-.35-r,.35+r,d.y));c=mix(c,vec3(.012,.006,.040),smoothstep(.35,1.,d.y));
  c+=panel(d,vec3(-.7634,.3817,.5210),vec2(.34,.86),r,1.)*vec3(1.,.10,.52)*(5.4*mix(.6,1.15,smoothstep(-.5,.9,d.y)));
  c+=panel(d,normalize(vec3(-.42,.30,.86)),vec2(.035,.9),r,0.)*vec3(1.,.86,.96)*2.4;
  c+=panel(d,normalize(vec3(.95,.18,.12)),vec2(.13,.95),r,0.)*vec3(.04,.80,1.)*5.2;
  c+=panel(d,normalize(vec3(.15,1.,-.35)),vec2(.6,.22),r,0.)*vec3(.78,.70,1.)*2.4;
  c+=panel(d,normalize(vec3(-.25,.1,-1.)),vec2(.9,.5),r,0.)*vec3(.12,.03,.40)*.8;return c;}
vec3 ground(vec3 P){float r=length(P.xz);float ao=smoothstep(1.40,1.80,r);
  vec3 c=vec3(.0012,.0006,.0036);c+=NE*exp(-max(r-1.46,0.)*2.6)*.20*ao;c+=vec3(.030,.001,.015)*exp(-dot(P.xz-vec2(-2.4,.9),P.xz-vec2(-2.4,.9))*.22)*ao;c+=vec3(.001,.016,.028)*exp(-dot(P.xz-vec2(2.8,.4),P.xz-vec2(2.8,.4))*.24)*ao;return c;}
// a city at night, far out of focus: q is the direction on a plane in front, y=0 the horizon
vec3 city(vec3 d,float dim){vec2 q=d.xy/max(-d.z,.2);
  vec3 c=mix(vec3(.0085,.0024,.0240),vec3(.0012,.0007,.0060),smoothstep(-.02,.55,q.y));vec2 a=(q-vec2(-.30,.05))*vec2(2.1,3.),b=(q-vec2(.36,.08))*vec2(2.2,2.8);
  c+=vec3(.030,.0014,.026)*exp(-dot(a,a))+vec3(.001,.019,.044)*exp(-dot(b,b));
  for(int k=Z;k<4;k++){float fk=float(k),s=.138-.031*fk;vec2 g=q/s+vec2(7.3*fk+.4,3.1*fk+.2),i=floor(g),f=fract(g)-.5;vec4 u=vec4(h1(i),h1(i+17.),h1(i+31.),h1(i+53.));
    float cy=(i.y+.5-3.1*fk-.2)*s,side=smoothstep(-.34,-.12,(i.x+.5-7.3*fk-.4)*s),R=.17+.20*u.x,l=length(f-(u.yz-.5)*(1.-2.*R)),p=step(u.w,(.30+.10*fk)*exp(-abs(cy-.045)*(4.+3.2*fk)));c+=hue(h1(i+71.))*p*smoothstep(R,R-.05,l)*(.75+.35*smoothstep(R-.12,R-.03,l))*(.010+.15*u.y*u.y*u.y)*(1.+.55*fk)*side*dim;}
  return c;}
vec3 back(vec3 ro,vec3 rd){
  if(rd.y>-.0005)return city(rd,1.);
  float t=(-.52-ro.y)/rd.y;vec3 P=ro+rd*t;float dn=-rd.y;
  return city(normalize(vec3(rd.x,dn*.42,rd.z)),.8)*mix(1.,.34,smoothstep(0.,.16,dn))+ground(P)*smoothstep(.02,.16,dn);}
float shade1(vec3 p){vec2 h=vec2(1.);float t=.03;for(int i=Z;i<15;i++){float d=map(p+KEY*t).x;h.x=min(h.x,9.*d/t);t+=clamp(d,.02,.22);if(d<.001||t>2.6)break;}return smoothstep(0.,1.,h.x);}
float occ(vec3 p,vec3 n){float a=0.,k=1.;for(int i=Z+1;i<5;i++){float d=.055*float(i);a+=(d-map(p+n*d).x)*k;k*=.62;}return clamp(1.-3.*a,0.,1.);}
vec3 paint(float id){return id<6.5?vec3(.80,.74,.62):id<7.5?vec3(.72,.010,.23):id<8.5?vec3(.020,.012,.045):vec3(.010,.30,.44);}
vec3 alb(float id,vec3 p){if(id>5.5)return paint(id);float r=length(p.xz);if(id<1.5){if(p.y>-.018&&r<1.02)return vec3(.010,.006,.022);if(p.y<-.135)return p.y>-.178?NE*.55:vec3(.010,.007,.022);}return vec3(.74,.72,.82);}
vec3 nrm2(vec3 p,float id){vec3 q=p;vec4 b;if(id<1.5)b=base(p);else{q=inBell(p);b=bell(p);}vec2 r=q.xz/max(length(q.xz),1e-4);return normalize(vec3(r.x*b.y,b.z,r.y*b.y));}
vec3 bounce(vec3 p,vec3 d,float r){float t=.03,id=0.;for(int i=Z;i<20;i++){vec2 h=map(p+d*t);if(h.x<.004){id=h.y;break;}t+=max(h.x,.014);if(t>2.6)break;}
  if(id>.5){vec3 q=p+d*t,n=id<2.5?nrm2(q,id):-d,a=alb(id,q);return a.x>.6?sky(reflect(d,n),.35)*a*.75:a*(max(dot(n,KEY),0.)*1.3+.14);}
  if(d.y<-.02){float g=(-.52-p.y)/d.y;return mix(ground(p+d*g),sky(d,r),smoothstep(3.,8.,g));}return sky(d,r);}
vec3 shade(vec3 p,vec3 rd,float id){
  vec3 n=nrm(p,id),f0=vec3(.80,.78,.88),a=vec3(0),em=vec3(0);float ao=occ(p,n),r=length(p.xz),ro=.12,gl=1.,fz=0.;vec3 rn=n;float dial=0.;
  if(id<1.5){
    if(p.y>-.018&&r<1.02){a=vec3(.008,.005,.018);f0=vec3(.075);ro=.10;float px=6.6/V.z*1.6,k=0.;for(int i=0;i<5;i++)k+=smoothstep(px+.006,.0,abs(r-(.19+.19*float(i))))*(i==4?1.:.42);float an=atan(p.z,p.x),tk=smoothstep(px*1.5+.006,0.,abs(fract(an*36./6.28318+.5)-.5)*6.28318/36.*r);k+=tk*smoothstep(.80,.82,r)*smoothstep(.90,.88,r)*.6;em=NE*k*1.5+NE*.008;}
    else if(p.y<-.135&&p.y>-.180){a=vec3(.02);f0=vec3(.04);em=NE*1.9+.05;}
    else if(p.y<-.175){float an=atan(p.x,p.z);vec2 uv=vec2(an/.98*.5+.5,(p.y+.47)/.26);float m=0.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)m=textureLod(TX,vec2(uv.x,uv.y*.25),clamp(log2(760./V.z),0.,4.)).r;
      a=vec3(.008,.005,.018)*(1.-m);f0=vec3(.05);ro=.05;em=vec3(.92,1.,.05)*m*1.15;}
    else ro=p.y>-.04?.16+.05*sin(r*420.):.11;}
  else if(id>5.5){a=paint(id);f0=vec3(id<6.5?.02:.045);ro=id<6.5?.5:.10;}
  else if(id<2.5)ro=.075;
  else if(id>4.5&&id<5.5){vec3 q=inGauge(p);if(length(q.xy)<.284&&q.z>-.01&&q.z<.06&&dot(n,GN)>.7){dial=1.;
    vec2 uv=q.xy/.284;a=textureLod(TX,vec2(uv.x*.25+.25,uv.y*.25+.75),clamp(log2(900./V.z),0.,3.)).rgb;a*=a;
    float th=mix(2.28,-2.28,S.w);vec2 nd=vec2(-sin(th),cos(th));float al=dot(uv,nd),ac=abs(dot(uv,vec2(nd.y,-nd.x)));
    a=mix(a,vec3(.95,1.,.04),smoothstep(.034,.012,ac+.02*smoothstep(.3,.8,al))*step(-.2,al)*step(al,.74));a=mix(a,vec3(.03),smoothstep(.1,.085,length(uv)));em=a*1.25;a*=.2;
    f0=vec3(.055);ro=0.;rn=normalize(GN+vec3(uv*.10,0.));}}
  float s=shade1(p+n*.015),nk=max(dot(n,KEY),0.),nv=clamp(1.+dot(rd,n),0.,1.);
  vec3 c=a*(vec3(1.30,.62,1.05)*nk*1.9*s+vec3(.10,.72,1.)*max(dot(n,RIM),0.)*1.1*ao+vec3(.11,.07,.20)*ao)+em;
  if(gl>0.){vec3 F=f0+(1.-f0)*pow(nv,5.);if(f0.x>.6)F=mix(f0,vec3(1.),pow(nv,5.))*(.86+.20*cos(6.28318*(nv*1.5+vec3(.02,.36,.70))));
    vec3 b=bounce(p+n*.006,reflect(rd,rn),ro);if(f0.x>.6)b=mix(b,dot(b,vec3(.34,.50,.16))*vec3(.96,.93,1.08),.22);c+=b*F*mix(.42,1.,ao);if(f0.x>.6)c+=vec3(.20,.12,.22)*nk*.5*mix(.3,1.,s)*ao;}
  return c;}
bool jar(vec3 ro,vec3 rd,float R,out float t0,out float t1,out vec3 n0,out vec3 n1){
  t0=1e5;t1=-1.;float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-R*R,d=b*b-a*c;
  if(d>0.){d=sqrt(d);float u=(-b-d)/a,y=ro.y+rd.y*u;if(y>0.&&y<=H){t0=u;n0=vec3(ro.x+rd.x*u,0,ro.z+rd.z*u)/R;}u=(-b+d)/a;y=ro.y+rd.y*u;if(y>0.&&y<=H){t1=u;n1=vec3(ro.x+rd.x*u,0,ro.z+rd.z*u)/R;}}
  vec3 o=ro-vec3(0,H,0);b=dot(o,rd);c=dot(o,o)-R*R;d=b*b-c;
  if(d>0.){d=sqrt(d);float u=-b-d;if(o.y+rd.y*u>0.&&u<t0){t0=u;n0=(o+rd*u)/R;}u=-b+d;if(o.y+rd.y*u>0.&&u>t1){t1=u;n1=(o+rd*u)/R;}}
  return t0<1e4;}
bool box(vec3 ro,vec3 rd,out float a,out float b){vec3 lo=vec3(-1.6,-.53,-1.6),hi=vec3(1.9,2.1,1.6);vec3 i=1./rd,x=(lo-ro)*i,y=(hi-ro)*i,m=min(x,y),n=max(x,y);a=max(max(m.x,m.y),m.z);b=min(min(n.x,n.y),n.z);return b>max(a,0.);}
float fres(float c){return .04+.96*pow(1.-c,5.);}
void main(){
  vec2 f=gl_FragCoord.xy+J;vec3 ro=vec3(0,0,C.z),rd=normalize(vec3((f-V.xy)/V.z,-1.));
  ro.yz=rot(C.y)*ro.yz;rd.yz=rot(C.y)*rd.yz;ro.xz=rot(-C.x)*ro.xz;rd.xz=rot(-C.x)*rd.xz;ro.y+=1.02;
  // sound: shells that grow from the bell and bend the light a little
  vec3 sc=vec3(0.,1.02,0.);float tc=dot(sc-ro,rd);vec3 pc=ro+rd*tc-sc;float bb=length(pc);float ring=0.,bend=0.;
  for(int i=0;i<4;i++){float R=W[i];if(A[i]<.004||R<.05)continue;float w=.010+R*.007,x=(bb-R)/w;float g=exp(-x*x);ring+=A[i]*(g*1.5+(bb<R?.34*exp((bb-R)/(.07*R+.02)):0.));bend+=A[i]*exp(-x*x*.12)*x*.4;}
  vec3 rb=normalize(rd+(bb>0.?pc/bb:vec3(0))*bend*.05);
  float ta,tb,t0,t1;vec3 n0,n1;vec2 h=vec2(-1);float tO=1e5;vec3 col=back(ro,rb);
  bool inside=jar(ro-vec3(0,L,0),rd,1.,t0,t1,n0,n1),in2=false;vec3 r2=ro;
  if(box(ro,rd,ta,tb)){float t=max(ta,0.);vec3 q=ro;if(inside){float c0=max(-dot(rd,n0),.08);r2=ro-(n0*c0+rd)*min(TH*.42/c0,.07);}
    for(int i=Z;i<96;i++){if(inside&&!in2&&t>=t0){in2=true;q=r2;}vec2 m=map(q+rd*t);if(m.x<.0009){h=vec2(t,m.y);break;}t+=m.x*.93;if(inside&&!in2)t=min(t,t0+1e-4);if(t>tb)break;}
    if(h.x>0.){tO=h.x;if(inside&&!in2)inside=false;col=shade(q+rd*h.x,rd,h.y);}}
  if(inside){
    float c0=max(-dot(rd,n0),0.);
    if(t1<tO&&t1>0.){float c1=max(dot(rd,n1),0.);float F=fres(c1);col=col*mix(vec3(.80,.82,.98),vec3(.965,.965,.995),smoothstep(0.,.7,c1));col=mix(col,sky(reflect(rd,-n1),.0)*.8,F*.85);}
    float e=smoothstep(.36,.10,c0);vec3 rr=refract(rd,n0,.66);vec3 th=back(ro,normalize(mix(rd,rr,.9)))*vec3(.80,.78,1.)+sky(rr,.05)*.12+NE*.035;
    col=mix(col*mix(vec3(.80,.82,.98),vec3(.97,.97,.995),smoothstep(0.,.65,c0)),th*(.55+.9*smoothstep(.16,.0,c0)),e*.86);
    float F=fres(c0);col=col*(1.-F)+sky(reflect(rd,n0),.0)*min(F*1.12,1.);
    float y=ro.y-L+rd.y*t0;col+=NE*exp(-pow((y-.03)/.022,2.))*.55;
  }
  {vec3 o=ro-vec3(0,2.615+L,0);float b=dot(o,rd),d=b*b-dot(o,o)+.0169;if(d>0.){float t=-b-sqrt(d);vec3 n=(o+rd*t)/.13;float c=-dot(rd,n);vec3 r=refract(rd,n,.66);r=reflect(-r,n);
    vec3 k=back(ro,normalize(rd+vec3(-n.x,-n.y,0)*.9))*vec3(.9,.9,1.)+sky(vec3(-n.x*.8,-n.y*.8,-.6),.1)*.25;col=mix(k,sky(reflect(rd,n),0.),fres(c));}
   float y=ro.y;vec2 q=vec2(0);}
  if(ring>.002){float v=tc<tO?1.:.0;if(tO<1e4)v=smoothstep(-.2,.1,tO-tc);col+=mix(vec3(1.),NE,.72)*ring*.30*v;}
  col*=1.22*M;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  O=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}`;
const SHOW = `#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 R;out vec4 O;
float n(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec3 c=texture(T,gl_FragCoord.xy/R).rgb;O=vec4(c+(n(gl_FragCoord.xy)-.5)/255.,1);}`;

// An outline as corners [x, y, rounding]; returns a dense closed line.
function outline(pts) {
  const o = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y, r = .008] = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y), ra = Math.min(r, la * .499), rb = Math.min(r, lb * .499);
    const A = [x + (a[0] - x) / la * ra, y + (a[1] - y) / la * ra], B = [x + (b[0] - x) / lb * rb, y + (b[1] - y) / lb * rb];
    const k = r > .03 ? 14 : 6;
    for (let j = 0; j <= k; j++) { const t = j / k, u = 1 - t; o.push([u * u * A[0] + 2 * u * t * x + t * t * B[0], u * u * A[1] + 2 * u * t * y + t * t * B[1]]); }
  }
  return o;
}
// Distance and direction to that line for every texel: [distance, nx, ny, 0].
function bake(pts, lo, hi, w, h) {
  const L = outline(pts), n = L.length, out = new Float32Array(w * h * 4), nx = [], ny = [];
  let area = 0; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  const fn = i => { const a = L[(i + n) % n], b = L[(i + 1 + n) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l, l]; };
  for (let i = 0; i < n; i++) { const p = fn(i - 1), q = fn(i); let x = p[0] + q[0], y = p[1] + q[1]; const l = Math.hypot(x, y) || 1; nx.push(x / l); ny.push(y / l); }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = lo[0] + (i + .5) / w * (hi[0] - lo[0]), Y = lo[1] + (j + .5) / h * (hi[1] - lo[1]); let best = 1e9, bi = 0, bt = 0, inside = false;
    for (let k = 0, m = n - 1; k < n; m = k++) {
      const a = L[m], b = L[k], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy;
      if ((a[1] > Y) !== (b[1] > Y) && X < dx * (Y - a[1]) / dy + a[0]) inside = !inside;
      let t = q ? ((X - a[0]) * dx + (Y - a[1]) * dy) / q : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - a[0] - dx * t, ey = Y - a[1] - dy * t, d = ex * ex + ey * ey; if (d < best) { best = d; bi = m; bt = t; }
    }
    const e = (bi + 1) % n; let x = nx[bi] * (1 - bt) + nx[e] * bt, y = ny[bi] * (1 - bt) + ny[e] * bt; const l = Math.hypot(x, y) || 1, o = (j * w + i) * 4;
    out[o] = Math.sqrt(best) * (inside ? -1 : 1); out[o + 1] = x / l; out[o + 2] = y / l;
  }
  return { data: out, w, h };
}
const BELL = [[0, .034, .01], [.034, .034, .03], [.034, -.03, .03], [.018, -.05, .01], [.02, -.075, .01], [.05, -.08, .02], [.05, -.13, .02], [.12, -.14, .05], [.225, -.2, .09], [.245, -.33, .1], [.262, -.5, .09], [.268, -.505, .003], [.276, -.515, .004], [.268, -.525, .003], [.274, -.53, .003], [.30, -.66, .1], [.385, -.775, .09], [.462, -.822, .012], [.455, -.85, .012], [.425, -.85, .012], [.345, -.765, .09], [.268, -.66, .1], [.235, -.5, .1], [.21, -.3, .1], [.18, -.215, .06], [0, -.185, .01]];
const BASE = [[0, 0, .002], [1.0, 0, .004], [1.012, -.02, .004], [1.03, -.02, .004], [1.045, .012, .008], [1.09, .012, .012], [1.10, -.03, .012], [1.2, -.035, .02], [1.215, -.055, .008], [1.25, -.055, .01], [1.30, -.09, .03], [1.30, -.135, .02], [1.27, -.17, .012], [1.33, -.182, .01], [1.40, -.185, .02], [1.42, -.205, .012], [1.42, -.47, .008], [1.45, -.475, .008], [1.47, -.50, .015], [1.46, -.53, .004], [0, -.53, .002]];

function sheet(label) { // the inlaid name and the gauge's face
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  g.save(); g.translate(512, 900); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 118px "DM Sans",sans-serif';
  const w = [...label], m = w.map(ch => g.measureText(ch).width), gap = 34; let x = -(m.reduce((a, b) => a + b) + gap * (w.length - 1)) / 2; g.textAlign = 'left'; w.forEach((ch, i) => { g.fillText(ch, x, 0); x += m[i] + gap; }); g.restore();
  g.save(); g.translate(256, 256); g.fillStyle = '#0b0620'; g.beginPath(); g.arc(0, 0, 256, 0, 7); g.fill(); g.fillStyle = '#8ff4ff'; g.strokeStyle = '#8ff4ff';
  const P = (t, r) => [Math.sin(t) * r, -Math.cos(t) * r]; g.lineCap = 'butt';
  for (let i = 0; i <= 40; i++) { const t = -2.28 + 4.56 * i / 40, big = i % 10 === 0, mid = i % 5 === 0; g.lineWidth = big ? 8 : mid ? 5 : 3; g.beginPath(); g.moveTo(...P(t, 226)); g.lineTo(...P(t, big ? 182 : mid ? 194 : 204)); g.stroke(); }
  g.lineWidth = 14; g.strokeStyle = '#ff2a8a'; g.beginPath(); g.arc(0, 0, 160, -Math.PI / 2 + 1.55, -Math.PI / 2 + 2.28); g.stroke();
  g.textAlign = 'center'; g.font = '700 44px "DM Sans",sans-serif'; g.fillText('AIR', 0, -88); g.font = '600 34px "DM Sans",sans-serif'; g.fillText('IN', -92, 176); g.fillText('OUT', 92, 176); g.restore();
  return c;
}

window.BellJar = function (canvas, opt = {}) {
  const frag = opt.thing ? FRAG.replace('precision highp float;', 'precision highp float;\n#define THING ' + opt.thing + '\n') : FRAG;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = f => { const p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, VERT), q = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, v); gl.attachShader(p, q); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); p.log = () => gl.getProgramParameter(p, gl.LINK_STATUS) ? '' : (gl.getShaderInfoLog(q) || gl.getProgramInfoLog(p)); return p; };
  const P = prog(frag), D = prog(SHOW), par = gl.getExtension('KHR_parallel_shader_compile');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (u, f) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); f(); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  const map = (u, b) => tex(u, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, b.w, b.h, 0, gl.RGBA, gl.FLOAT, b.data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); });
  let fbo, acc, w = 0, h = 0, U = {}, ready = false, frames = 0;
  const self = { state: { az: 0, el: .1, swing: 0, clap: 0, air: 1, needle: 0, shells: [0, 0, 0, 0], power: [0, 0, 0, 0], quality: 1, light: 1 }, view: { x: .5, y: .5, f: 2 }, gl, get frames() { return frames; } };
  const born = performance.now(); self.ready = () => {
    if (ready) return true; if (par && !(gl.getProgramParameter(P, par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(D, par.COMPLETION_STATUS_KHR))) return false;
    const e = P.log() || D.log(); if (e) { console.error('jar shader', e); self.failed = true; return false; }
    map(0, bake(BASE, [0, -.62], [1.9, .2], 512, 224)); map(1, bake(BELL, [0, -1], [.7, .1], 224, 352));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); tex(2, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet(opt.label || 'CLAUDETTE')); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.useProgram(P); for (const k of ['V', 'J', 'C', 'S', 'W', 'A', 'Q', 'M', 'L', 'B0', 'B1', 'TX']) U[k] = gl.getUniformLocation(P, k); gl.uniform1i(U.B0, 0); gl.uniform1i(U.B1, 1); gl.uniform1i(U.TX, 2);
    gl.useProgram(D); U.T = gl.getUniformLocation(D, 'T'); U.R = gl.getUniformLocation(D, 'R'); gl.uniform1i(U.T, 3); fbo = gl.createFramebuffer(); self.took = performance.now() - born; return ready = true;
  };
  self.size = (W, H) => { if (W === w && H === h) return; w = canvas.width = W; h = canvas.height = H; if (acc) gl.deleteTexture(acc); acc = tex(3, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, acc, 0); frames = 0; };
  const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  // draw `n` more samples; `fresh` throws away what was there (something moved)
  self.draw = (fresh, n = 1) => {
    if (fresh) frames = 0; const s = self.state, v = self.view; gl.viewport(0, 0, w, h); gl.useProgram(P); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.uniform4f(U.V, v.x * w, v.y * h, v.f * h, h); gl.uniform3f(U.C, s.az, s.el, 6.6); gl.uniform4f(U.S, s.swing, s.clap, s.air, s.needle); gl.uniform4f(U.W, ...s.shells); gl.uniform4f(U.A, ...s.power); gl.uniform1f(U.Q, s.quality); gl.uniform1f(U.M, s.light); gl.uniform1f(U.L, s.lift || 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    for (let i = 0; i < n; i++) { frames++; gl.uniform2f(U.J, halton(frames, 2) - .5, halton(frames, 3) - .5); gl.blendColor(0, 0, 0, 1 / frames); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(D); gl.uniform2f(U.R, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return self;
};
})();

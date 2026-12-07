/**
 * ALAN GLASS ENGINE — shaders GLSL originais (WebGL 1).
 * Todos recebem uTime (s) e uRes (px). Saída com alfa pré-multiplicado.
 */

/** Campo de energia do cabeçalho: fumaça, aurora, feixes e partículas em profundidade. */
export const HERO_FIELD = /* glsl */ `
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;      // -1..1, já suavizado
uniform vec3 uColorA;     // azul elétrico
uniform vec3 uColorB;     // ciano neon
uniform float uIntensity; // 0..1.5
uniform float uSpeed;     // 0..2
uniform float uDetail;    // 1..5 oitavas
uniform float uParticles; // 0..1
uniform float uBeams;     // 0..1
uniform float uCalmLeft;  // 0..1 — protege a área do texto

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);
  for(int i=0;i<5;i++){if(float(i)>=uDetail)break;v+=a*noise(p);p=r*p*2.02+.13;a*=.5;}return v;}

float stars(vec2 uv,float scale,float t,float seed){
  vec2 g=uv*scale;vec2 id=floor(g);vec2 f=fract(g)-.5;
  float r=h21(id+seed);
  if(r>.16)return 0.;
  vec2 o=vec2(h21(id+seed*1.7),h21(id+seed*2.3))-.5;
  float d=length(f-o*.7);
  float tw=.55+.45*sin(t*(1.+r*6.)+r*40.);
  return smoothstep(.09,0.,d)*tw;
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float t=uTime*uSpeed;
  vec2 m=uMouse*.04;

  // Fumaça volumétrica com domain warping
  vec2 q=p*1.35+m;
  vec2 w=vec2(fbm(q+vec2(0.,t*.05)),fbm(q+vec2(5.2,1.3)-t*.04));
  float smoke=fbm(q*1.2+2.6*w+vec2(t*.03,-t*.02));
  smoke=smoothstep(.35,.95,smoke);

  // Aurora: faixas suaves que ondulam
  float band=sin((p.x*1.6+fbm(p*1.4+t*.06)*2.2)+t*.12)*.5+.5;
  float aurora=smoothstep(.55,1.,band)*smoothstep(-.6,.5,p.y)*(.5+.5*w.x);

  // Feixes holográficos diagonais e finos
  float beams=0.;
  for(int i=0;i<3;i++){
    float fi=float(i);
    float k=p.x*.92+p.y*.38-(.28+fi*.34)+sin(t*.18+fi*2.)*.05;
    float glow=exp(-abs(k)*90.)*.9+exp(-abs(k)*14.)*.18;
    float flow=.55+.45*sin(p.y*7.-t*(1.2+fi*.3)+fi);
    beams+=glow*flow;
  }
  beams*=uBeams;

  // Partículas em três profundidades com parallax do cursor
  float sp=0.;
  if(uParticles>0.){
    sp+=stars(uv+m*.6+vec2(0.,t*.004),38.,uTime,1.)*.55;
    sp+=stars(uv+m*1.2+vec2(t*.003,t*.009),22.,uTime,7.)*.8;
    sp+=stars(uv+m*2.2+vec2(-t*.004,t*.016),12.,uTime,13.)*1.;
    sp*=uParticles;
  }

  vec3 col=uColorA*smoke*.55+mix(uColorA,uColorB,w.y)*aurora*.45+uColorB*beams*.7+vec3(.75,.95,1.)*sp;
  // Mantém a área do texto (esquerda) mais calma
  float calm=mix(1.,smoothstep(.12,.62,uv.x)*.75+.25,uCalmLeft);
  col*=calm*uIntensity;
  float a=clamp(max(max(col.r,col.g),col.b),0.,1.);
  gl_FragColor=vec4(col,a);
}`;

/** Aurora digital de fundo, mais lenta e discreta (para seções e laboratório). */
export const AURORA = /* glsl */ `
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uIntensity;
uniform float uSpeed;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float t=uTime*uSpeed*.15;
  float v=0.;
  for(int i=0;i<4;i++){float fi=float(i);
    float y=p.y+.25*sin(p.x*(1.2+fi*.4)+t*(1.+fi*.3)+fi*1.7)+.15*n(p*2.+t+fi);
    v+=exp(-abs(y-(-.2+fi*.14))*(9.-fi))*(.55-fi*.1);
  }
  vec3 col=mix(uColorA,uColorB,clamp(p.x+.5,0.,1.))*v*uIntensity;
  gl_FragColor=vec4(col,clamp(v*uIntensity,0.,1.));
}`;

/**
 * Cristal 3D: símbolo "A" (letra-símbolo da marca) modelado por SDF e
 * renderizado por raymarching com reflexo, refração aproximada, dispersão
 * cromática e brilho interno azul.
 */
export const CRYSTAL = /* glsl */ `
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uIntensity;
uniform float uSpeed;
uniform float uDispersion;

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdA(vec3 p){
  // Duas pernas inclinadas + travessa, com chanfro (r) para bordas polidas.
  vec3 q=p;q.x=abs(q.x);
  vec3 l=q-vec3(.34,0.,0.);l.xy=rot(.36)*l.xy; // pernas convergem no topo
  float legs=sdBox(l,vec3(.1,.78,.12),.035);
  float bar=sdBox(p-vec3(0.,-.12,0.),vec3(.31,.07,.1),.03);
  float cap=sdBox(p-vec3(0.,.7,0.),vec3(.15,.07,.12),.035);
  return min(min(legs,bar),cap);
}
float map(vec3 p){
  float t=uTime*uSpeed;
  // Oscila em vez de girar 360°, para o símbolo ficar legível a maior parte do tempo.
  p.xz=rot(sin(t*.45)*.75+uMouse.x*.5)*p.xz;
  p.yz=rot(.16*sin(t*.33)+uMouse.y*.25)*p.yz;
  return sdA(p);
}
vec3 normal(vec3 p){vec2 e=vec2(.0015,0.);
  return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
vec3 env(vec3 d){
  float y=d.y*.5+.5;
  vec3 c=mix(vec3(.004,.012,.03),uColorA*.35,pow(y,2.));
  c+=uColorB*pow(max(0.,1.-abs(d.y-.25)*6.),3.)*.9;          // faixa de luz horizontal
  c+=vec3(.9,.97,1.)*pow(max(0.,dot(d,normalize(vec3(.6,.7,.4)))),40.)*2.; // softbox
  c+=uColorA*pow(max(0.,dot(d,normalize(vec3(-.7,.2,.5)))),12.)*.8;
  return c;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec3 ro=vec3(0.,0.,3.4),rd=normalize(vec3(p,-1.55));
  float d=0.,hit=0.;
  for(int i=0;i<80;i++){float s=map(ro+rd*d);if(s<.001){hit=1.;break;}d+=s;if(d>6.)break;}
  vec3 col=vec3(0.);float a=0.;
  // Halo interno sempre presente (iluminação de fundo do cristal)
  float halo=exp(-length(p)*3.2)*.35;
  col+=uColorA*halo;a+=halo;
  if(hit>.5){
    vec3 pos=ro+rd*d;vec3 n=normal(pos);
    float fres=pow(1.-max(0.,dot(-rd,n)),3.);
    vec3 refl=env(reflect(rd,n));
    // Refração com dispersão: cada canal desvia um pouco diferente
    float k=uDispersion;
    vec3 refr=vec3(env(refract(rd,n,1./(1.45-k))).r,env(refract(rd,n,1./1.45)).g,env(refract(rd,n,1./(1.45+k))).b);
    // Espessura aproximada -> brilho interno azul
    float th=0.;vec3 ip=pos-n*.02;
    for(int j=0;j<16;j++){float s=map(ip+rd*th);if(s>.0)break;th+=max(.02,-s);}
    vec3 inner=mix(uColorA,uColorB,.5+.5*sin(uTime*uSpeed+pos.y*4.))*(1.2+th*1.5);
    // Arestas acesas (bordas polidas) a partir da curvatura aproximada
    float edge=smoothstep(.25,1.1,length(normal(pos+vec3(.025,0.,0.))-n)+length(normal(pos+vec3(0.,.025,0.))-n));
    col=mix(refr*.75+inner*.45,refl,.3+fres*.6)+vec3(.85,.97,1.)*pow(fres,2.)*.7+uColorB*edge*.5;
    a=clamp(.78+fres*.4+th*.15,0.,1.);
  }
  col*=uIntensity;
  gl_FragColor=vec4(col*min(a,1.),min(a,1.));
}`;

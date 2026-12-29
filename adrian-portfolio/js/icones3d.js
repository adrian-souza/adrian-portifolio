/* Ícones 3D dos serviços, desenhados em tempo real pelo motor de js/cenas.js.
   Cada ícone define a forma (mapa: distância e material) e as cores dos materiais. */
window.ICONES3D = (() => {
  const BASE = `
#define LISO
float cx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float ext(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float cil(vec3 p,float r,float h,float a){return ext(length(p.xy)-r,p.z,h,a);}
float anel(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float tri(vec2 p,float r){p=vec2(p.y,p.x);const float k=1.7320508;p.x=abs(p.x)-r;p.y+=r/k;if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)*.5;p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
float cor2(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;vec2 a=p-vec2(0.,1.),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
float cone(vec2 q,float h,float r1,float r2){vec2 k1=vec2(r2,h),k2=vec2(r2-r1,2.*h);vec2 ca=vec2(q.x-min(q.x,q.y<0.?r1:r2),abs(q.y)-h);vec2 cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.,1.);float s=(cb.x<0.&&ca.y<0.)?-1.:1.;return s*sqrt(min(dot(ca,ca),dot(cb,cb)));}
mat2 giro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 u(vec2 a,vec2 b){return a.x<b.x?a:b;}
`;
  const FIM = `
vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}
vec3 scene(vec2 p,float t,float ax){
 p-=uPan;float ret=step(uRes.x,uRes.y*1.05);
 vec3 col=mix(FA,FB,smoothstep(-.45,.5,p.y));
 vec2 c=vec2(0.,mix(.165,.215,ret));float esc=mix(.235,.205,ret);vec2 q=(p-c)/esc;
 col+=FB*1.1*exp(-dot(q,q)*.38);
 float som=length((q-vec2(.1,-1.42))*vec2(1.,4.2));col*=1.-.55*smoothstep(1.25,.1,som);
 vec3 ro=vec3(0.,0.,6.),rd=normalize(vec3(q,-6.));
 mat2 my=giro(-.38+.3*sin(t*.8)+uPan.x*16.),mx=giro(.2+.08*sin(t*1.1)-uPan.y*16.);float sobe=.05*sin(t*1.5);
 ro.y-=sobe;ro.yz=mx*ro.yz;rd.yz=mx*rd.yz;ro.xz=my*ro.xz;rd.xz=my*rd.xz;
 if(dot(q,q)<2.9){float d=4.2;vec2 m=vec2(1.);for(int i=0;i<64;i++){m=mapa(ro+rd*d);if(m.x<.002||d>8.)break;d+=m.x*.9;}
  if(m.x<.012&&d<8.){vec3 P=ro+rd*d,n=nor(P),L1=vec3(-.5,.75,.62),L2=vec3(.8,.1,.35);
   /* as luzes ficam paradas: giram junto com o raio para o espaço do objeto */
   L1.yz=mx*L1.yz;L1.xz=my*L1.xz;L2.yz=mx*L2.yz;L2.xz=my*L2.xz;L1=normalize(L1);L2=normalize(L2);
   vec3 b=tinta(m.y);float df=max(dot(n,L1),0.),ao=clamp(mapa(P+n*.12).x/.12,0.,1.);
   vec3 r=reflect(rd,n);float fr=pow(1.-max(dot(n,-rd),0.),3.);
   col=b*(.34+.78*df)*(.55+.45*ao)+b*FB*max(dot(n,L2),0.)*.55;
   col+=pow(max(dot(r,L1),0.),42.)*.75;col+=smoothstep(.55,.8,dot(r,L1))*.12;
   col+=(FB+.25)*fr*.6;}}
 return col;}`;
  const icone = (fa, fb, cores, mapa) => `${BASE}
const vec3 FA=vec3(${fa});const vec3 FB=vec3(${fb});
vec3 tinta(float m){return ${cores.map((c, i) => i < cores.length - 1 ? `m<${i}.5?vec3(${c}):` : `vec3(${c})`).join('')};}
vec2 mapa(vec3 p){${mapa}}${FIM}`;
  const BRANCO = '.93,.96,1.', NOITE = '.05,.09,.19', AZUL = '.2,.47,1.';
  return {
    /* celular com play e coração */
    celular: icone('.03,.09,.25', '.12,.34,.82', [BRANCO, NOITE, AZUL, '1.,.27,.42'], `
 vec2 r=vec2(cx(p,vec3(.56,1.04,.11),.1),0.);r=u(r,vec2(cx(p-vec3(0.,0.,.1),vec3(.49,.97,.03),.025),2.));
 r=u(r,vec2(cx(p-vec3(0.,.86,.13),vec3(.13,.035,.02),.02),1.));
 r=u(r,vec2(ext(tri(p.xy-vec2(-.03,.02),.23)-.05,p.z-.2,.09,.04),0.));
 r=u(r,vec2(cx(p-vec3(-.1,-.72,.14),vec3(.28,.04,.025),.025),0.));
 vec3 h=p-vec3(.62,.42,.3);r=u(r,vec2(ext(cor2(h.xy/.42+vec2(0.,.5))*.42-.03,h.z,.1,.06),3.));return r;`),
    /* botão de play */
    play: icone('.03,.07,.2', '.1,.27,.68', ['.95,.1,.14', BRANCO], `
 vec2 r=vec2(cx(p,vec3(1.08,.76,.2),.19),0.);
 float a=length(max(abs(p.xy)-vec2(.72,.4),0.))-.36;r.x=max(r.x,a);
 return u(r,vec2(ext(tri(p.xy-vec2(-.04,0.),.31)-.06,p.z-.24,.12,.05),1.));`),
    /* megafone com ondas de som */
    megafone: icone('.03,.09,.25', '.12,.34,.82', [BRANCO, AZUL, '1.,.6,.16', NOITE], `
 p.xy=giro(.26)*p.xy;p.x+=.12;float R=length(p.yz);
 float c=cone(vec2(R,p.x-.12),.48,.2,.62)-.03;c=max(c,-(cone(vec2(R,p.x-.3),.48,.13,.6)));
 vec2 r=vec2(c,0.);r=u(r,vec2(cone(vec2(R,p.x+.58),.2,.25,.25)-.04,1.));
 r=u(r,vec2(length(vec2(R-.63,p.x-.61))-.055,1.));r=u(r,vec2(length(p-vec3(.34,0.,0.))-.16,2.));
 vec3 h=p-vec3(-.5,-.52,0.);h.xy=giro(-.2)*h.xy;r=u(r,vec2(cx(h,vec3(.12,.34,.1),.08),3.));
 vec2 o=p.xy-vec2(.55,0.);float an=clamp(atan(o.y,o.x),-.55,.55);
 for(int i=0;i<2;i++){float q=.52+.27*float(i);r=u(r,vec2(length(vec3(o-q*vec2(cos(an),sin(an)),p.z))-.055,2.));}return r;`),
    /* nota musical */
    nota: icone('.07,.04,.24', '.34,.2,.84', ['1.,.32,.62', BRANCO], `
 vec3 a=p-vec3(-.48,-.66,0.),b=p-vec3(.52,-.48,0.);a.xy=giro(-.4)*a.xy;b.xy=giro(-.4)*b.xy;
 float d=(length(a/vec3(.34,.25,.22))-1.)*.22;d=min(d,(length(b/vec3(.34,.25,.22))-1.)*.22);
 d=min(d,cap(vec2(length(p.xz-vec2(-.2,0.)),p.y),vec2(0.,-.6),vec2(0.,.62),.085));
 d=min(d,cap(vec2(length(p.xz-vec2(.8,0.)),p.y),vec2(0.,-.42),vec2(0.,.8),.085));
 vec3 v=p-vec3(.3,.72,0.);v.y-=v.x*.18;d=min(d,cx(v,vec3(.585,.17,.1),.07)*.95);
 vec3 e=p-vec3(.3,.36,0.);e.y-=e.x*.18;return u(vec2(d,0.),vec2(cx(e,vec3(.5,.06,.06),.05)*.95,1.));`),
    /* alianças com diamante */
    aliancas: icone('.05,.07,.2', '.2,.32,.7', ['1.,.7,.27', '.68,.9,1.'], `
 vec3 a=p-vec3(-.36,-.2,0.),b=p-vec3(.4,-.06,0.);a.xz=giro(.4)*a.xz;b.xz=giro(-.5)*b.xz;
 float ra=length(a.xy)-.62,rb=length(b.xy)-.62;
 float d=length(max(abs(vec2(ra,a.z))-vec2(.03,.09),0.))-.05;d=min(d,length(max(abs(vec2(rb,b.z))-vec2(.03,.09),0.))-.05);
 vec3 g=a-vec3(0.,.94,0.);g.xz=giro(.4)*g.xz;vec3 k=abs(g);float o=(g.y>0.?max((k.x+k.z)*.6+k.y*.9-.25,k.y-.1):(max(k.x,k.z)+(k.x+k.z)*.35)*.62+k.y*.72-.262);
 d=min(d,cone(vec2(length(a.xz),a.y-.7),.06,.06,.15)-.02);return u(vec2(d,0.),vec2(o*.8,1.));`),
    /* câmera de cinema */
    camera: icone('.03,.09,.25', '.12,.34,.82', [BRANCO, AZUL, NOITE, '1.,.27,.3'], `
 p.x+=.12;vec2 r=vec2(cx(p-vec3(0.,-.32,0.),vec3(.72,.44,.27),.1),0.);
 vec3 a=p-vec3(-.36,.42,0.),b=p-vec3(.33,.48,0.);
 float fa=cil(a,.33,.15,.05),fb=cil(b,.4,.15,.05);
 for(int i=0;i<3;i++){float g=float(i)*2.0944+.4;vec2 s=vec2(cos(g),sin(g));fa=max(fa,.075-length(a.xy-s*.18));fb=max(fb,.092-length(b.xy-s*.22));}
 r=u(r,vec2(min(fa,fb),1.));
 r=u(r,vec2(cone(vec2(length(p.yz-vec2(-.3,0.)),p.x-.92),.2,.16,.36)-.03,2.));
 r=u(r,vec2(cx(p-vec3(-.12,-.34,.27),vec3(.36,.2,.03),.03),1.));
 return u(r,vec2(length(p-vec3(.5,-.1,.27))-.075,3.));`)
  };
})();

/* Cenas animadas em WebGL. Um único contexto desenha todas as "filmagens"
   e copia cada quadro para o canvas visível, a 24 quadros por segundo. */
window.Film = (() => {
  const HEAD = `precision highp float;
uniform vec2 uRes;uniform float uT,uLog,uTemp,uCon,uSat,uFade,uSplit,uAzul;uniform vec2 uPan;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.1;a*=.5;}return s;}
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
/* pessoa em pé: pés na origem, altura 1 */
float fig(vec2 p,float s){float d=length((p-vec2(0.,.925))*vec2(1.12,1.))-.066;d=min(d,cap(p,vec2(0.,.86),vec2(0.,.78),.03));
 float k=clamp((p.y-.42)/.36,0.,1.);d=min(d,length(max(vec2(abs(p.x)-mix(.062,.082,k),abs(p.y-.6)-.15),0.))-.055);
 d=min(d,cap(p,vec2(-.045,.44),vec2(-.052-s,.02),.046));d=min(d,cap(p,vec2(.045,.44),vec2(.05+s,.02),.046));
 d=min(d,cap(p,vec2(-.112,.765),vec2(-.142,.45),.028));d=min(d,cap(p,vec2(.112,.765),vec2(.142,.45),.028));return d;}
float ms(float d,float e){return smoothstep(e,-e,d);}
`;
  const S = {
    mar: `vec3 scene(vec2 p,float t,float ax){
 float h=-.05;vec2 sun=vec2(.36*ax,.05);
 vec3 sky=mix(vec3(1.,.66,.36),vec3(.86,.38,.36),smoothstep(-.05,.2,p.y));
 sky=mix(sky,vec3(.16,.27,.45),smoothstep(.1,.6,p.y));
 float ds=length(p-sun);
 float c=fbm(vec2(p.x*1.5+t*.015,p.y*6.5+2.));
 sky=mix(sky,vec3(1.,.72,.52),smoothstep(.48,.75,c)*.55*smoothstep(-.02,.2,p.y));
 sky+=vec3(1.,.55,.2)*exp(-ds*5.)*.6;
 sky=mix(sky,vec3(1.,.95,.78),smoothstep(.082,.078,ds));
 float d=.12/(max(h-p.y,0.)+.02);
 float w=fbm(vec2(p.x*d*2.6+t*.1,d*7.+t*.55));
 vec3 sea=mix(vec3(.05,.17,.25),vec3(.93,.48,.36),smoothstep(-.42,-.05,p.y)*.75+(w-.5)*.7);
 float path=exp(-abs(p.x-sun.x)*(3.+d*1.6))*smoothstep(.46,.72,noise(vec2(p.x*d*7.,d*22.+t*2.2))+.12*w);
 sea+=vec3(1.,.72,.4)*path*1.1;
 vec3 col=mix(sea,sky,smoothstep(h-.002,h+.002,p.y));
 float hill=h+.075*fbm(vec2(p.x*3.+4.,1.))*smoothstep(.1,-.7,p.x-.1*ax);
 col=mix(col,vec3(.42,.27,.36),smoothstep(hill+.002,hill-.002,p.y)*step(h,p.y));
 float rk=-.36+.2*smoothstep(.2*ax,.75*ax,p.x)+.05*fbm(vec2(p.x*7.,3.));
 col=mix(col,vec3(.055,.06,.09)+.05*fbm(p*14.),smoothstep(rk+.004,rk-.004,p.y));
 vec2 f=p-vec2(.56*ax,-.255);col=mix(col,vec3(.05,.05,.08),ms(fig(f/.2,.0),.012));
 return col;}`,
    dunas: `vec3 scene(vec2 p,float t,float ax){
 vec3 col=mix(vec3(.98,.83,.66),vec3(.25,.5,.68),smoothstep(-.05,.5,p.y));
 vec2 s=vec2(-.42*ax,.2);col+=vec3(1.,.75,.4)*exp(-length(p-s)*4.)*.55;
 col=mix(col,vec3(1.,.97,.86),smoothstep(.052,.048,length(p-s)));
 for(int i=0;i<5;i++){float k=float(i);float z=k/4.;
  float x=p.x*(1.9-z*1.25)+k*3.7+t*(.006+z*.012);
  float r=.1-z*.36+(.10+.12*z)*sin(x*1.7+k)+.07*noise(vec2(x*2.2,k));
  float dx=.02;float x2=x+dx;float r2=.1-z*.36+(.10+.12*z)*sin(x2*1.7+k)+.07*noise(vec2(x2*2.2,k));
  float sl=(r2-r)/dx;float dep=r-p.y;
  float rip=sin((p.y*90.+sin(p.x*9.+k)*4.+p.x*30.)*(1.3-z*.6))*.022*z;
  vec3 lit=mix(vec3(.96,.72,.5),vec3(.9,.47,.2),z),sh=mix(vec3(.72,.52,.5),vec3(.3,.13,.14),z);
  vec3 g=mix(lit,sh,smoothstep(-.12,.14,-sl+dep*.5-.05))+rip;
  if(i==3){vec2 f=p-vec2(.2*ax+mod(t*.006,.25)*ax,0.);float fx=(.2*ax+mod(t*.006,.25)*ax)*(1.9-z*1.25)+k*3.7+t*(.006+z*.012);
   f.y-=.1-z*.36+(.10+.12*z)*sin(fx*1.7+k)+.07*noise(vec2(fx*2.2,k))-.004;
   col=mix(col,vec3(.16,.08,.1),ms(fig(f/.115,.05*sin(t*3.)),.02));}
  col=mix(col,g,smoothstep(r+.002,r-.002,p.y));}
 col+=vec3(1.,.7,.4)*.09*fbm(vec2(p.x*3.-t*.25,p.y*9.))*smoothstep(.1,-.4,p.y);
 return col;}`,
    palco: `vec3 scene(vec2 p,float t,float ax){
 float beat=.75+.25*pow(.5+.5*sin(t*4.2),4.);
 vec3 col=mix(vec3(.10,.02,.09),vec3(.02,.03,.09),smoothstep(-.4,.5,p.y));
 float hz=.55+.75*fbm(vec2(p.x*2.6+t*.12,p.y*2.6-t*.05));
 for(int i=0;i<7;i++){float k=float(i)-3.;vec2 o=vec2(k*.25*ax,.54);
  float a=k*.1+.34*sin(t*.55+k*1.3);vec2 d=vec2(sin(a),-cos(a)),q=p-o;
  float l=dot(q,d),w=abs(q.x*d.y-q.y*d.x);float b=exp(-w*w/(.0007+l*l*.011))*smoothstep(1.35,.0,l)*step(0.,l);
  vec3 c=mod(float(i),2.)<.5?vec3(1.,.24,.36):vec3(.3,.52,1.);
  col+=c*b*hz*.75*beat;col+=vec3(1.,.93,.9)*exp(-length(q-vec2(0.,-.03))*38.)*1.3;}
 col+=vec3(1.,.6,.5)*exp(-length((p-vec2(0.,-.02))*vec2(1.,1.2))*5.5)*.95*beat;
 float st=-.17;col=mix(col,vec3(.05,.015,.04)+vec3(.55,.18,.22)*exp(-abs(p.x)*3.)*smoothstep(-.3,st,p.y),smoothstep(st+.002,st-.002,p.y));
 vec2 f=(p-vec2(.012*sin(t*2.1),st-.005))/.3;float d=fig(f,.05);
 d=min(d,cap(f,vec2(.1,.76),vec2(.29,1.02+.05*sin(t*2.1)),.032));
 col=mix(col,vec3(.035,.01,.035),ms(d,.012));
 for(int i=0;i<3;i++){float k=float(i);float sc=9.-k*2.2;float x=p.x*sc+k*3.3;float id=floor(x);vec2 q=vec2(fract(x)-.5,0.);
  float hh=hash(vec2(id,k));float y=-.24-k*.085+.03*hh+.014*abs(sin(t*4.2+hh*6.));q.y=(p.y-y)*sc;
  float m=length(q)-.27;m=min(m,cap(q,vec2(0.,-.55),vec2(0.,-2.4),.42));
  if(hh>.52){m=min(m,cap(q,vec2(.33,-.6),vec2(.3+.12*sin(t*2.+id),.62),.07));}
  col=mix(col,vec3(.085,.025,.06)*(1.-k*.38),ms(m,.03));}
 return col;}`,
    chuva: `vec3 pal(float h){return h<.3?vec3(1.,.36,.3):h<.55?vec3(1.,.72,.34):h<.8?vec3(.16,.78,.8):vec3(.95,.3,.62);}
vec3 scene(vec2 p,float t,float ax){
 vec2 q=p;vec2 g=p*vec2(15.,11.);g.y+=t*.22;vec2 gi=floor(g);vec2 gf=fract(g)-.5;float gh=hash(gi);
 vec2 o=vec2(gh-.5,fract(gh*17.)-.5)*.5;float dr=length((gf-o)*vec2(1.,.8));float rad=.1+.2*fract(gh*7.)*step(.45,gh);
 float drop=smoothstep(rad,rad*.6,dr)*step(.35,gh);q-=(gf-o)*drop*.42;
 vec3 col=mix(vec3(.02,.05,.09),vec3(.06,.12,.19),smoothstep(-.5,.4,p.y));
 for(int L=0;L<3;L++){float k=float(L);float sc=4.6-k*1.35;vec2 u=q*sc+vec2(k*5.3+t*(.03+.05*k),k*2.);
  for(int a=0;a<4;a++){vec2 e=vec2(mod(float(a),2.),floor(float(a)/2.))-.5;vec2 id=floor(u+e);float h=hash(id+k*9.);
   vec2 c=id+.5+(vec2(h,fract(h*31.))-.5)*.7;float r=.2+.24*fract(h*13.);float d=length(u-c);
   float disc=smoothstep(r,r-.035,d)*(.5+.7*smoothstep(r*.55,r,d));
   float yy=c.y/sc;disc*=step(.36,h)*smoothstep(.5,.1,abs(yy-.06-k*.02));
   col+=pal(fract(h*5.))*disc*(.34+.12*sin(t*1.3+h*20.));}}
 float w=noise(vec2(q.x*34.,q.y*2.5+t*.4));vec3 rf=vec3(0.);
 for(int i=0;i<7;i++){float k=float(i);float x=(hash(vec2(k,4.))-.5)*1.5*max(ax,.5);rf+=pal(hash(vec2(k,2.)))*exp(-abs(q.x-x+(w-.5)*.06)*24.);}
 col=mix(col,vec3(.015,.03,.055)+rf*(.32+.5*w),smoothstep(-.17,-.23,p.y));
 vec2 f=(p-vec2(-.02,-.40))/mix(.4,.5,ax);float u=min(length((f-vec2(0.,1.))*vec2(1.,1.35))-.36,99.);u=max(u,.98-f.y);
 float d=min(fig(f,.02),u);d=min(d,cap(f,vec2(.1,.55),vec2(.03,1.2),.008));
 col=mix(col,vec3(.012,.02,.035)+vec3(.9,.3,.35)*.35*smoothstep(-.03,.0,u)*step(u,.0),ms(d,.008));
 col+=drop*.09*vec3(.7,.9,1.)*smoothstep(.0,.3,gf.y-o.y+.1);
 float r=noise(vec2(p.x*95.+p.y*8.,p.y*3.+t*9.));col+=smoothstep(.83,1.,r)*.09;
 return col;}`,
    tunel: `vec3 scene(vec2 p,float t,float ax){
 vec2 c=vec2(.05*sin(t*.33),.03+.004*sin(t*9.));vec2 q=p-c;q.y*=1.12;
 float r=length(q)+1e-3;float a=atan(q.y,q.x);float z=.42/r;float v=z+t*3.1;
 float fog=exp(-z*.16);
 vec3 wall=mix(vec3(.10,.085,.08),vec3(.17,.13,.11),step(.5,fract(v*.5)))*(.8+.4*noise(vec2(a*9.,v*2.)));
 float sg=smoothstep(.06,.0,abs(fract(v*.5)-.5));wall*=1.-.4*sg;
 float up=smoothstep(.0,.25,sin(a));
 float la=min(abs(a-1.13),abs(a-2.01));
 float dash=smoothstep(.16,.24,fract(v*.33))*smoothstep(.8,.72,fract(v*.33));
 vec3 lamp=vec3(1.,.66,.28);
 vec3 col=wall*(.6+lamp*2.4*(.25+.75*dash)*exp(-la*2.1));
 col+=lamp*1.9*smoothstep(.075,.035,la)*dash*up;col+=lamp*.35*exp(-la*9.)*up;
 float fl=-.0-q.y;float x=q.x/max(fl,.001);
 if(q.y<0.){float road=smoothstep(1.75,1.7,abs(x));float dz=.3/max(fl,.001);
  vec3 rd=vec3(.055,.055,.065)+lamp*.22*exp(-abs(abs(x)-.6)*2.2)*(.6+.4*noise(vec2(x*5.,dz*2.+t*9.)));
  rd+=vec3(.95)*.8*smoothstep(.045,.02,abs(x))*step(.5,fract(dz*.5+t*2.2));
  rd+=vec3(1.,.8,.4)*.55*smoothstep(.04,.02,abs(abs(x)-1.55));
  col=mix(col,rd,road);}
 col=mix(vec3(1.,.8,.52),col,clamp(fog+.05,0.,1.));
 col+=vec3(1.,.75,.45)*exp(-r*11.)*.8;
 vec2 k=p-vec2(.17+.015*sin(t*.7),-.135);
 float body=max(abs(k.x)-.105,abs(k.y)-.03)-.012;body=min(body,max(abs(k.x)-.07+max(k.y-.03,0.)*.55,abs(k.y-.058)-.026)-.008);
 col=mix(col,vec3(0.),.7*exp(-pow(length((k+vec2(0.,.055))*vec2(1.,3.5)),2.)*70.));
 col=mix(col,vec3(.05,.045,.055)+lamp*.35*smoothstep(.07,.09,k.y),ms(body,.003));
 vec2 tl=vec2(abs(k.x)-.082,k.y-.008);float lt=max(abs(tl.x)-.026,abs(tl.y)-.007);
 col=mix(col,vec3(1.,.16,.1)*1.5,ms(lt,.003));col+=vec3(1.,.1,.06)*exp(-length(tl)*28.)*.8;
 return col;}`,
    floresta: `vec3 scene(vec2 p,float t,float ax){
 vec3 col=mix(vec3(.86,.86,.55),vec3(.4,.6,.42),smoothstep(-.1,.55,p.y));
 vec2 s=vec2(.1*ax,.27);float ds=length(p-s);col+=vec3(1.,.9,.55)*exp(-ds*3.4)*.7;
 for(int i=0;i<5;i++){float k=float(i),z=k/4.;float sc=8.5-k*1.55;float x=p.x*sc+k*7.3+t*.012*(1.+k);
  float id=floor(x);float h=hash(vec2(id,k+3.));float fx=fract(x)-.5-(h-.5)*.5+.02*noise(vec2(p.y*8.,id))*2.;
  float wd=.055+.085*h;float clear=smoothstep(.1,.24,abs((id+.5-k*7.3)/sc))+step(z,.4);
  float tr=ms(abs(fx)-wd,.02)*step(.22,h)*min(clear,1.);
  vec3 tc=mix(vec3(.55,.66,.42),vec3(.07,.13,.09),z);
  col=mix(col,tc+vec3(.3,.24,.08)*smoothstep(0.,wd,fx*sign(s.x-p.x))*(1.-z*.6),tr);
  float lf=fbm(vec2(p.x*(9.-k)+k*4.+.05*sin(t*.8+k),p.y*(9.-k)));float top=.42-z*.06-.1*smoothstep(.0,.6,abs(p.x));
  col=mix(col,mix(vec3(.6,.72,.36),vec3(.1,.22,.1),z),smoothstep(.5,.62,lf+(p.y-top)*2.2)*.9);
  float gy=-.2-z*.19+.03*noise(vec2(p.x*5.+k*2.,k))+.012*noise(vec2(p.x*80.,k));
  col=mix(col,mix(vec3(.64,.72,.36),vec3(.11,.21,.09),z),smoothstep(gy+.004,gy-.004,p.y));
  if(i==2){vec2 f=(p-vec2(-.028,-.325))/.27;float d=fig(f,.0);vec2 g=(p-vec2(.034,-.325))/.255;
   col=mix(col,vec3(.09,.12,.12),ms(d,.012));
   float dr=max(abs(g.x)-.07-max(.6-g.y,0.)*.34,abs(g.y-.34)-.33);
   dr=min(dr,cap(g,vec2(0.,.72),vec2(0.,.55),.075));vec3 wh=mix(vec3(.82,.84,.74),vec3(1.,.98,.88),smoothstep(-.1,.15,g.x));
   col=mix(col,wh,ms(dr,.014));col=mix(col,vec3(.24,.15,.09),ms(length(g-vec2(0.,.93))-.078,.014));}}
 vec2 q=p-s;float an=atan(q.x,-q.y);float core=smoothstep(.0,.16,ds);float ray=noise(vec2(an*9.+t*.05,1.))*noise(vec2(an*23.-t*.04,4.));
 col+=vec3(1.,.9,.55)*core*ray*.85*smoothstep(.95,.1,ds)*smoothstep(.1,-.1,q.y);
 for(int i=0;i<12;i++){float k=float(i);vec2 c=vec2(sin(k*2.4+t*.13)*.6*ax,cos(k*1.7+t*.17)*.34-.03);
  col+=vec3(1.,.93,.6)*.5*smoothstep(.0065,.002,length(p-c))*(.5+.5*sin(t*1.5+k));}
 return col;}`
  };
  const nomes = Object.keys(S); Object.assign(S, window.ICONES3D);
  const MAIN = `
void main(){vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;float ax=min(asp,1.78)/1.78;
 float zoom=asp>1.78?1.78/asp:1.;
 vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y*zoom*.97+uPan;
 vec3 c=clamp(scene(p,uT,ax),0.,1.2);
 float l=dot(c,vec3(.3,.59,.11));float lg=uv.x<uSplit?1.:uLog;
 if(uv.x>=uSplit){vec3 g=c*vec3(1.+.3*uTemp,1.+.02*uTemp,1.-.34*uTemp);float gl=dot(g,vec3(.3,.59,.11));
  g=mix(vec3(gl),g,uSat);g=(g-.42)*uCon+.42;g=mix(g,g*.82+vec3(.10,.095,.12),uFade);c=g;}
 c=mix(c,mix(vec3(l),c,.4)*.42+.31,lg);
 vec3 bl=l<.45?mix(vec3(.02,.045,.10),vec3(.10,.27,.60),l/.45):mix(vec3(.10,.27,.60),vec3(.80,.90,1.),clamp((l-.45)/.55,0.,1.));
 c=mix(c,bl,uAzul);
 float v=length((uv-.5)*vec2(1.,.9));c*=1.-.55*smoothstep(.4,.85,v)*(1.-lg*.7);
#ifndef LISO
 c+=(hash(gl_FragCoord.xy+fract(uT)*61.)-.5)*.055;
#endif
 gl_FragColor=vec4(c,1.);}`;
  const NEUTRO = { log: 0, temp: 0, con: 1.06, sat: 1.06, fade: 0, split: -1, azul: 0 };
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glc = document.createElement('canvas');
  const gl = glc.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const progs = {}, items = new Set();
  let quad, scale = 1, custo = 8;

  function prog(name) {
    if (progs[name]) return progs[name];
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],
     [gl.FRAGMENT_SHADER, HEAD + S[name] + MAIN]].forEach(([type, src]) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(name, gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    const u = {}; ['Res', 'T', 'Log', 'Temp', 'Con', 'Sat', 'Fade', 'Split', 'Azul', 'Pan'].forEach(k => u[k] = gl.getUniformLocation(p, 'u' + k));
    return progs[name] = { p, u };
  }
  if (gl) {
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  function paint(cv, name, t, g, pan, W, H) {
    if (!gl || gl.isContextLost()) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    if (glc.width < W) glc.width = W;
    if (glc.height < H) glc.height = H;
    const { p, u } = prog(name);
    gl.useProgram(p); gl.viewport(0, 0, W, H);
    gl.uniform2f(u.Res, W, H); gl.uniform1f(u.T, t); gl.uniform1f(u.Log, g.log); gl.uniform1f(u.Temp, g.temp);
    gl.uniform1f(u.Con, g.con); gl.uniform1f(u.Sat, g.sat); gl.uniform1f(u.Fade, g.fade);
    gl.uniform1f(u.Split, g.split); gl.uniform1f(u.Azul, g.azul); gl.uniform2f(u.Pan, pan[0], pan[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv._c = cv._c || cv.getContext('2d', { alpha: false });
    cv._c.drawImage(glc, 0, glc.height - H, W, H, 0, 0, W, H);
  }

  const io = new IntersectionObserver(es => es.forEach(e => {
    const it = e.target._film; if (it) { it.on = e.isIntersecting; it.dirty = true; }
  }), { rootMargin: '80px' });

  function add(cv, cena, o = {}) {
    const it = { cv, cena: S[cena] ? cena : 'mar', g: { ...NEUTRO }, pan: [0, 0], t: o.t0 ?? 6, parado: false, max: o.max || 960, on: false, off: false, dirty: true };
    cv._film = it; items.add(it); io.observe(cv); return it;
  }
  function remove(it) { io.unobserve(it.cv); items.delete(it); }
  function still(cv, cena, t, W, H, g) { paint(cv, cena, t, { ...NEUTRO, ...g }, [0, 0], W, H); }

  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || now - last < 40) return;
    const dt = now - last; last = now;
    /* baixa a resolução se o aparelho não acompanhar */
    if (dt < 400) { custo += (dt - custo) * .06; if (custo > 62 && scale > .45) { scale *= .85; custo = 45; } }
    items.forEach(it => {
      if (!it.on || it.off || ((reduz || it.parado) && !it.dirty)) return;
      if (!reduz && !it.parado) it.t += Math.min(dt, 200) / 1000;
      if (it.alvo) it.pan = it.pan.map((v, i) => v + (it.alvo[i] - v) * .16);
      const w = it.cv.clientWidth, h = it.cv.clientHeight; if (!w || !h) return;
      const k = Math.min(1.5, it.max / Math.max(w, h * 1.2)) * scale;
      paint(it.cv, it.cena, it.t, it.g, it.pan, Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k)));
      it.dirty = false;
    });
  }
  requestAnimationFrame(loop);
  return { add, remove, still, ok: !!gl, cenas: nomes, icones: Object.keys(window.ICONES3D || {}), prep: n => gl && prog(n) };
})();

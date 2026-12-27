export const KEY = "efeitos-animados/fx";
export const HEAD = `
uniform vec2 size; uniform float time;
uniform vec3 a; uniform vec3 b; uniform float k; uniform float power; uniform float speed;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
float fbm(vec2 q){ float s=0., w=.5; for(int i=0;i<4;i++){ s+=w*n(q); q=vec2(q.x*1.6+q.y*1.2, q.y*1.6-q.x*1.2); w*=.5; } return s*1.067; }
float oval(vec2 u){ float d=length(u*2.-1.); return pow(clamp(1.-d*d,0.,1.),1.6); }
float box(vec2 u){ float m=min(min(u.x,1.-u.x),min(u.y,1.-u.y)); return smoothstep(0.,.16,m*(.3+1.4*fbm(u*6.))); }
half4 out4(vec3 c, float al){ c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1),0.); c+=c*c*c*.1; al=clamp(al*power,0.,1.); al=clamp(al+(h(c.xy*311.+al*97.)-.5)*.012*step(.004,al),0.,1.); return half4(c*al,al); }
`;
export const MAIN = "half4 main(float2 xy){ vec2 u=xy/size; float t=mod(time,600.)*speed; vec2 p=u*vec2(size.x/size.y,1.);";
const s = body => HEAD + MAIN + body + "}";

export const FX = {
fogo: { nome:"Fogo", ico:"🔥", blend:"SCREEN", sksl:s(`
  float f=fbm(vec2(u.x*5., u.y*4.+t*2.2)); f+=fbm(vec2(u.x*9.+3., u.y*8.+t*3.5))*.5;
  float w=(u.x-.5)*2.+(f-.7)*.5;
  float m=smoothstep(1.,0.,length(vec2(w*1.25,(u.y-.68)*1.7)))*(f+.35);
  vec3 c=mix(a,b,smoothstep(.35,.9,m));
  float e=step(.985,h(floor(vec2(u.x*30.,u.y*30.+t*9.))))*oval(u);
  return out4(c+e*b, smoothstep(.08,.6,m)+e);`),
  vars:[["Fogueira",[1,.25,.02],[1,.85,.3]],["Arcano",[.45,.05,.9],[.55,.8,1]],["Espectral",[0,.55,.35],[.7,1,.6]]] },
chuva: { nome:"Chuva", ico:"🌧️", sksl:s(`
  float r=0.;
  for(int i=0;i<3;i++){ float z=float(i); vec2 q=vec2(p.x+p.y*k, p.y)*vec2(38.+z*17., 5.+z*2.);
    q.y-=t*(11.+z*3.); q.y+=h(vec2(floor(q.x),z))*9.; vec2 c=floor(q), f=fract(q);
    r+=step(.62,h(c+z*31.))*smoothstep(.12,0.,abs(f.x-.5))*f.y*(.8-z*.18); }
  float raio=step(.9,k)*step(.93,n(vec2(t*.7,3.)))*step(.5,n(vec2(t*14.,9.)));
  return out4(mix(a,vec3(1),raio), (r+.12+raio*.45)*box(u));`),
  vars:[["Garoa",[.65,.78,.95],[0,0,0],.08],["Temporal",[.6,.72,.9],[0,0,0],.35],["Tempestade",[.5,.6,.85],[0,0,0],.95]] },
poeira: { nome:"Poeira", ico:"🌫️", sksl:s(`
  float d=0.;
  for(int i=0;i<3;i++){ float z=float(i); vec2 q=p*(9.+z*7.)+vec2(t*(.35+z*.2), sin(t*.3+z)*.6-t*.12);
    vec2 c=floor(q), f=fract(q)-.5; vec2 o=vec2(h(c),h(c+7.))-.5;
    d+=smoothstep(.11,0.,length(f-o*.7))*(.5+.5*sin(t*2.+h(c)*6.3)); }
  float haze=fbm(p*3.+vec2(t*.2,0.))*k;
  return out4(a, (d+haze)*box(u));`),
  vars:[["Ruína",[.9,.8,.62],[0,0,0],.2],["Areia",[.85,.62,.3],[0,0,0],.7],["Brilhos",[1,.93,.65],[0,0,0],0]] },
nevoa: { nome:"Névoa", ico:"☁️", sksl:s(`
  float f=fbm(p*3.+vec2(t*.15,0.)); float g=fbm(p*5.-vec2(t*.1,t*.05)+f);
  return out4(a, smoothstep(.25,.85,(f+g)*.5)*.85*box(u));`),
  vars:[["Branca",[.86,.89,.93],[0,0,0]],["Tóxica",[.45,.8,.3],[0,0,0]],["Sombria",[.09,.05,.14],[0,0,0]]] },
luz: { nome:"Luz piscando", ico:"💡", blend:"SCREEN", sksl:s(`
  float l=.75+.25*n(vec2(t*7.,1.));
  l*=1.-k*step(.68,n(vec2(t*3.,5.)))*step(.45,h(vec2(floor(t*18.),2.)));
  return out4(a, oval(u)*l*.85);`),
  vars:[["Vela",[1,.62,.22],[0,0,0],.15],["Lâmpada falhando",[1,.94,.72],[0,0,0],.95],["Alarme",[1,.08,.05],[0,0,0],.8]] },
tv: { nome:"Luz de TV", ico:"📺", blend:"SCREEN", sksl:s(`
  float c=floor(t*3.5); vec3 col=mix(a,b,h(vec2(c,4.)));
  float l=.55+.45*h(vec2(c,8.)); l*=.92+.08*sin(t*40.);
  float cone=smoothstep(.55,0.,abs(u.x-.5)-u.y*.32)*smoothstep(1.,.1,u.y)*smoothstep(0.,.06,u.y);
  float est=k*h(floor(xy*.4)+floor(t*24.));
  return out4(col+est, cone*l);`),
  vars:[["Noticiário",[.35,.55,1],[.85,.9,1],0],["Filme",[.2,.8,.75],[1,.55,.4],0],["Sem sinal",[.6,.65,.7],[.9,.9,.95],.5]] },
vhs: { nome:"Filtro VHS", ico:"📼", post:true, sksl:`
uniform shader scene; uniform mat3 modelView;
` + HEAD + MAIN + `
  float linha=floor(u.y*90.); float j=(h(vec2(linha,floor(t*12.)))-.5)*3.;
  float faixa=smoothstep(.06,0.,abs(u.y-fract(t*.13))); j+=faixa*18.*(n(vec2(linha,t*20.))-.5);
  vec2 q=xy+vec2(j*power,0.); float d=k*power;
  vec3 c;
  c.r=scene.eval((vec3(q+vec2(d,0.),1.)*modelView).xy).r;
  c.g=scene.eval((vec3(q,1.)*modelView).xy).g;
  c.b=scene.eval((vec3(q-vec2(d,0.),1.)*modelView).xy).b;
  vec3 v=mix(c, vec3(dot(c,vec3(.3,.59,.11))), a.x)*b;
  v*=.9+.1*sin(u.y*size.y*1.6); v+=(h(floor(xy*.6)+floor(t*24.))-.5)*.14+faixa*.12;
  return half4(mix(c,v,clamp(power,0.,1.)),1.);}`,
  vars:[["Fita antiga",[.25,0,0],[1.05,1,.9],4],["Câmera de segurança",[1,0,0],[.8,1,.82],1.5],["Fita danificada",[.1,0,0],[1,.92,1.05],11]] }
};

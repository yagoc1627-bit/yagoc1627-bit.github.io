import { FX, HEAD, MAIN } from "./effects.js";
const LIB = `
float pt(vec2 p, vec2 vel, float dens, float r, float prob, float t, float wob){ float s=0.;
 for(int i=0;i<2;i++){ float z=float(i); vec2 q=(p+z*3.7)*dens*(1.+z*.6)-vel*t*(1.-z*.3);
  q.x+=sin(q.y*1.3+t+z)*wob; vec2 c=floor(q), f=fract(q)-.5; vec2 o=(vec2(h(c),h(c+7.))-.5)*.5;
  s+=step(1.-prob,h(c+3.))*smoothstep(r,r*.3,length(f-o))*(1.-z*.35); } return s; }
float vor(vec2 q, float t){ vec2 i=floor(q), f=fract(q); float d=2.;
 for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y));
  vec2 o=.5+.4*sin(t+6.28*vec2(h(i+g),h(i+g+5.))); d=min(d,length(g+o-f)); } return d; }
float line(float d, float w){ return w/(abs(d)+w)-w; }
`;
const POLAR = " vec2 c=u*2.-1.; float r=length(c); float g=atan(c.y,c.x); vec2 dir=c/max(r,.001);";
const hex = x => [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16) / 255);
function add(id, nome, ico, k, vars, body, blend) {
  FX[id] = { nome, ico, blend, sksl: HEAD + LIB + MAIN + POLAR + body + "}",
    vars: vars.split(",").map(v => { const [n, a, b] = v.split(":"); return [n, hex(a), hex(b), k]; }) };
}
function post(id, nome, ico, vars, body) {
  add(id, nome, ico, 0, vars, "");
  FX[id].post = true;
  FX[id].sksl = "uniform shader scene; uniform mat3 modelView;" + HEAD + LIB +
    "vec3 ver(vec2 q){ return scene.eval((vec3(q,1.)*modelView).xy).rgb; }" + MAIN +
    "vec3 o=ver(xy); " + body + " return half4(mix(o,v,box(u)*clamp(power,0.,1.)),1.);}";
}
const S = "SCREEN";
add("neve","Neve","❄️",0,"Suave:ffffff:cfe4ff,Cinzas:8a8580:504a46",`return out4(mix(a,b,u.y), pt(p,vec2(.3,1.),12.,.16,.6,t,.25)*box(u));`);
add("brasas","Brasas","✨",0,"Brasa:ff7a1a:ffd36b,Azul:2a8cff:bfeaff",`float s=pt(p,vec2(.2,-1.4),13.,.13,.35,t,.3); return out4(mix(a,b,n(p*9.)), s*(.6+.4*sin(t*9.+p.x*40.))*box(u),);`.replace(",);",");"),S);
add("vagalumes","Vagalumes","🪲",0,"Verde:c8ff5a:f8ffd0,Fadas:ff8ae0:a8e8ff",`float s=pt(p,vec2(.12,-.08),7.,.28,.35,t,.5); return out4(mix(a,b,n(p*4.)), s*s*(.5+.5*sin(t*2.+n(p*7.)*12.))*1.6*box(u));`,S);
add("bolhas","Bolhas","🫧",0,"Água:bfeaff:ffffff,Veneno:7dff4a:d8ff9a",`float e=pt(p,vec2(0,-.8),7.,.3,.45,t,.2); float m=pt(p,vec2(0,-.8),7.,.22,.45,t,.2); return out4(mix(a,b,u.y), clamp(e-m*.75,0.,1.)*box(u));`);
add("folhas","Folhas","🍂",0,"Outono:d9781f:8c2f12,Floresta:6fae3a:2f6b2a",`vec2 q=vec2(p.x+p.y*.3,p.y*1.8); float s=pt(q,vec2(.8,1.1),7.,.24,.4,t,.6); return out4(mix(a,b,n(p*6.)), s*1.5*box(u));`);
add("petalas","Pétalas","🌸",0,"Cerejeira:ffb3cf:ff6fa5,Rosas:d3123c:6e0520",`vec2 q=vec2(p.x*1.6+p.y*.5,p.y); float s=pt(q,vec2(.6,.7),8.,.2,.45,t,.5); return out4(mix(a,b,n(p*8.)), s*1.4*box(u));`);
add("confete","Confete","🎉",0,"Festa:ffd23f:ee4266,Frio:3bceac:7b5cff",`float s=pt(p,vec2(.1,1.3),14.,.18,.5,t,.5); float s2=pt(p+9.,vec2(-.1,1.),12.,.18,.4,t,.6); return out4(s>s2?a:b, (s+s2)*2.*box(u));`);
add("estrelas","Céu estrelado","🌌",0,"Noite:ffffff:3b2a7a,Cósmico:ffd9f5:0f5a78",`float s=pt(p,vec2(.02,0),22.,.12,.4,t,0.)*(.6+.4*sin(t*3.+h(floor(p*22.))*9.)); float neb=fbm(p*3.+t*.03); return out4(mix(b,a,clamp(s,0.,1.)), (s+neb*neb*.8)*box(u));`,S);
add("aurora","Aurora","🌠",0,"Boreal:2dffa0:5a6bff,Rubra:ff3d77:8a2be2",`float s=0.; for(int i=0;i<3;i++){ float z=float(i); float y=.3+z*.2+(n(vec2(u.x*3.+z*4.,t*.25))-.5)*.4; s+=line(u.y-y,.035)*(.4+n(vec2(u.x*30.,t+z))); } return out4(mix(a,b,u.y), s*box(u));`,S);
add("agua","Água","🌊",0,"Cristalina:7fdcff:0a5a8a,Pântano:8fae4a:2a3a14",`float d=vor(p*7.+fbm(p*3.+t*.2),t); float l=pow(d,3.); return out4(mix(b,a,l), (.3+l*.7)*box(u));`);
add("lava","Lava","🌋",0,"Magma:ffb12a:8a1200,Ácido:d8ff3a:14520a",`float d=vor(p*5.+fbm(p*4.+t*.08),t*.3); float l=smoothstep(.35,.95,d); return out4(mix(b*.35,mix(b,a,l),smoothstep(.2,.7,d)), box(u));`);
add("gelo","Gelo","🧊",0,"Geada:e8faff:6bb8ff,Cristal:e0c8ff:6a4ad0",`float d=vor(p*8.,0.); float bd=smoothstep(.2,1.1,r+(fbm(p*9.)-.5)*.6); float br=pow(max(0.,sin(t+u.x*6.+u.y*4.)),20.); return out4(mix(b,a,d+br), (d*.7+.3)*bd+br*.25*oval(u));`);
add("portal","Portal","🌀",0,"Arcano:b04bff:35e0ff,Infernal:ff3b00:ffc23a",`float s=fbm(vec2(cos(g+r*5.-t*2.),sin(g+r*5.-t*2.))*2.+r*3.-t*.5); float m=smoothstep(1.,.75,r); float aro=line(r-.8,.03); return out4(mix(a,b,s)+aro*.4, (s*1.3*smoothstep(.0,.5,r)+aro)*m);`);
add("vortice","Vórtice sombrio","🕳️",0,"Vazio:0a0014:6a1fb0,Sangue:120000:a00f1a",`float s=fbm(vec2(cos(g-r*7.+t),sin(g-r*7.+t))*3.+r*2.+t*.4); return out4(mix(a,b,smoothstep(.45,.8,s)*r), smoothstep(1.,.2,r)*(.7+s*.6));`);
add("runas","Círculo rúnico","🔯",0,"Dourado:ffcf5a:fff3c4,Necro:4dff88:d4ffe0",`float l=line(r-.9,.012)+line(r-.72,.008)+line(r-.35,.008); float q=(g+t*.25)*3.82; vec2 cel=floor(vec2(q,0.)); vec2 f=vec2(fract(q),(r-.74)/.14); float gl=step(.5,h(floor(f*vec2(4.,5.))+cel*9.))*step(.15,f.x)*step(f.x,.85)*step(0.,f.y)*step(f.y,1.); float tri=line(r*cos(mod(g-t*.2,2.094)-1.047)-.36,.008)+line(r*cos(mod(g+t*.2,2.094)-1.047)-.36,.008); return out4(mix(a,b,.5+.5*sin(t*2.)), (l+gl*.9+tri)*smoothstep(1.,.95,r));`,S);
add("escudo","Escudo mágico","🛡️",0,"Proteção:3aa8ff:c8f0ff,Sagrado:ffc83a:fff6d0",`float d=vor(p*9.,t); float borda=smoothstep(.45,.92,r)*smoothstep(1.,.92,r); float onda=line(r-fract(t*.4),.02); return out4(mix(a,b,borda), (borda*(.6+d*.6)+onda*.5*d+.1)*step(r,1.));`,S);
add("cura","Aura de cura","💚",0,"Vida:4dff7a:e4ffd0,Divina:ffe27a:ffffff",`float s=pt(p,vec2(0,-.9),9.,.2,.4,t,.1); float aro=line(r-.75-.05*sin(t*2.),.04); return out4(mix(a,b,s), (s+aro*.6+.15)*oval(u)*1.4);`,S);
add("choque","Onda de choque","💥",0,"Impacto:ffffff:ffa23a,Sônico:9adfff:5a4bff",`float s=0.; for(int i=0;i<3;i++){ float f=fract(t*.6+float(i)/3.); s+=line(r-f+(n(dir*5.)-.5)*.08,.025)*(1.-f); } return out4(mix(a,b,r), s*step(r,1.));`,S);
add("raios","Raios","⚡",0,"Elétrico:6ab8ff:ffffff,Roxo:b25aff:ffe6ff",`float s=0.; for(int i=0;i<3;i++){ float z=float(i); float tk=floor(t*9.)+z*13.; float d=c.y-(fbm(vec2(c.x*4.+tk,tk))-.5)*1.3*(1.-c.x*c.x); s+=line(d,.02)*step(.35,h(vec2(tk,z))); } return out4(mix(a,b,clamp(s*.6,0.,1.)), s*box(u));`,S);
add("sol","Raios de sol","🌞",0,"Manhã:ffe6a8:ffb45a,Luar:b8d0ff:5a70c0",`float q=u.x+u.y*.45; float s=n(vec2(q*9.,t*.3))*n(vec2(q*23.,t*.5+4.)); float po=pt(p,vec2(.1,.08),18.,.1,.3,t,.3)*.6; return out4(mix(a,b,u.y), (s*1.8*(1.-u.y*.7)+po*s*3.)*box(u));`,S);
add("fumaca","Fumaça","💨",0,"Cinza:b4aea8:4a4644,Vermelha:d8483a:4a0c08",`vec2 q=vec2(c.x*(1.5+u.y),u.y*3.+t*.6); float f=fbm(q*2.+fbm(q*3.+t*.2)); float m=smoothstep(.9,.0,abs(c.x+(f-.5)*.8))*smoothstep(0.,.3,u.y)*smoothstep(1.,.7,u.y); return out4(mix(b,a,f), smoothstep(.3,.75,f)*m*1.5);`);
add("sombras","Sombras vivas","👁️",0,"Trevas:000000:1a0828,Corrupção:100000:4a0505",`float f=fbm(c*3.+vec2(t*.2,-t*.15)+fbm(c*5.-t*.3)); return out4(mix(a,b,f), smoothstep(.35,.85,f+(.7-r))*smoothstep(1.,.6,r));`);
add("sangue","Névoa de sangue","🩸",0,"Carmesim:a00a14:4a0006,Peste:6a7a10:2a3000",`float f=fbm(p*6.+fbm(p*4.+t*.15)); float pulso=.8+.2*pow(abs(sin(t*3.)),8.); return out4(mix(b,a,f), smoothstep(.2,1.2,r+f-.4)*pulso*box(u));`);
add("holofote","Holofote","🔦",0,"Branco:fff6e0:ffffff,Palco:ff4ac0:4ae0ff",`vec2 o=c-vec2(sin(t*.7),cos(t*.9))*.45; float s=smoothstep(.55,.25,length(o)); return out4(mix(a,b,.5+.5*sin(t)), s*.8);`,S);
post("submerso","Submerso","🐠","Azul:0a6a9a:9ae8ff,Lodo:2a5a20:b0e080",`vec2 q=xy+vec2(sin(xy.y*.05+t*2.),cos(xy.x*.04+t*1.6))*4.; float l=pow(vor(p*6.,t),3.); vec3 v=mix(ver(q),a,.3)+b*l*.35;`);
post("calor","Onda de calor","🥵","Deserto:ff9a3a:ffd9a0,Forja:ff3a10:ff8a40",`vec2 q=xy+vec2((n(vec2(u.x*14.,u.y*22.+t*4.))-.5)*9.,0.); vec3 v=mix(ver(q),a,.14)+b*.04;`);
post("glitch","Glitch","👾","Digital:00fff0:ff0080,Corrompido:30ff30:8000ff",`float l=floor(u.y*24.); float f=step(.86,h(vec2(l,floor(t*8.)))); vec2 q=xy+vec2(f*(h(vec2(l,t))-.5)*50.,0.); vec3 v=vec3(ver(q+vec2(5.,0.)).r,ver(q).g,ver(q-vec2(5.,0.)).b)+f*mix(a,b,h(vec2(l,3.)))*.25;`);
post("antigo","Filme antigo","🎞️","Sépia:ffe0ae:000000,Preto e branco:f0f0f0:000000",`float lum=dot(o,vec3(.3,.59,.11)); float risco=step(.996,n(vec2(u.x*180.,floor(t*12.))))+step(.985,h(floor(xy*.25)+floor(t*12.))); vec3 v=lum*a*(.9+.1*h(vec2(floor(t*14.),1.)))*(1.-.5*dot(c,c)*.6)+risco*.3;`);
post("noturna","Visão noturna","🌙","Verde:40ff60:000000,Térmica:ff7a20:200050",`float lum=dot(o,vec3(.3,.59,.11)); vec3 v=mix(b,a,clamp(lum*1.8,0.,1.))*(.9+.1*sin(xy.y*1.5))+(h(floor(xy*.5)+floor(t*20.))-.5)*.18;`);
add("cachoeira","Cachoeira","💧",0,"Cristalina:e8fbff:2a86c0,Tóxica:e0ff9a:3a7a10",`float f=fbm(vec2(u.x*22.,u.y*4.-t*3.)); float esp=smoothstep(.7,1.,u.y)*fbm(p*12.-t); float lado=smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x); return out4(mix(b,a,smoothstep(.45,.75,f)+esp), (f*1.1+esp)*lado);`);
function redo(id, body, blend) {
  FX[id].sksl = HEAD + LIB + MAIN + POLAR + body + "}";
  if (blend) FX[id].blend = blend;
}
redo("fogo",`vec2 q=vec2(c.x*2.2, u.y*3.+t*2.4);
 vec2 w=vec2(fbm(q*1.3+vec2(0.,t)), fbm(q*1.3+vec2(5.2,t*1.3)))-.5;
 float f=fbm(q+w*1.8); float y=1.-u.y;
 float x=c.x+w.x*.55*y;
 float corpo=1.-abs(x)*(1.25+y*1.4);
 float m=clamp((corpo+(f-.5)*1.5-y*.75)*1.5,0.,1.)*smoothstep(0.,.14,u.y)*smoothstep(1.,.86,u.y);
 vec3 col=mix(a*.35,a,smoothstep(.05,.4,m)); col=mix(col,b,smoothstep(.4,.75,m)); col=mix(col,vec3(1.,.97,.9),smoothstep(.78,1.,m));
 float fag=pt(p,vec2(.15,-1.6),11.,.09,.22,t,.45)*smoothstep(.8,.1,abs(c.x))*u.y*smoothstep(0.,.3,u.y);
 float halo=oval(vec2(u.x,u.y*1.2-.25))*(.16+.06*n(vec2(t*8.,2.)));
 return out4(col*smoothstep(0.,.3,m)+b*fag+a*halo, smoothstep(0.,.35,m)+fag+halo);`,"SCREEN");
redo("chuva",`float s=0.;
 for(int i=0;i<3;i++){ float z=float(i); vec2 q=vec2(p.x+p.y*(k*.45+.06),p.y)*vec2(55.+z*30.,4.+z*2.5);
  q.y-=t*(13.+z*4.); q.y+=h(vec2(floor(q.x),z))*17.; vec2 cel=floor(q), f=fract(q);
  s+=step(.72-k*.18,h(cel+z*31.))*smoothstep(.2,0.,abs(f.x-.5))*pow(f.y,3.)*smoothstep(1.,.9,f.y)*(.75-z*.18); }
 float gota=0.; for(int i=0;i<2;i++){ float z=float(i); vec2 q=p*(9.+z*5.)+z*4.3; vec2 cel=floor(q); float fase=fract(t*1.6+h(cel+2.));
  vec2 o=vec2(h(cel),h(cel+9.))*.5+.25; float d=length((fract(q)-o)*vec2(1.,1.5)); gota+=line(d-fase*.24,.012)*(1.-fase)*(1.-fase); }
 float raio=step(.9,k)*pow(n(vec2(t*.9,3.)),9.)*(.5+.5*step(.4,n(vec2(t*17.,9.))))*3.;
 return out4(mix(a,vec3(1.),clamp(raio,0.,.8)), (s*1.3+gota*.55+fbm(p*2.5+t*.3)*k*.22+raio*.35)*box(u));`);
redo("nevoa",`vec2 q=p*2.4; vec2 w=vec2(fbm(q+t*.09), fbm(q+vec2(4.1,1.7)-t*.07));
 float f=fbm(q+w*2.2+vec2(t*.12,0.)); float luz=fbm(q+w*2.2+vec2(t*.12,0.)-.12);
 vec3 col=a*(.82+clamp((f-luz)*2.4,-.18,.3));
 return out4(col, smoothstep(.28,.78,f)*.9*box(u));`);
redo("fumaca",`float alt=1.-u.y; vec2 q=vec2(c.x*2./(.55+alt*1.3), u.y*3.+t*.55);
 vec2 w=vec2(fbm(q*1.4+t*.15),fbm(q*1.4+7.))-.5; float f=fbm(q*1.5+w*2.);
 float m=smoothstep(1.,.15,abs(c.x+w.x*.8*alt)/(.28+alt*.65))*smoothstep(0.,.45,u.y)*smoothstep(1.,.82,u.y);
 return out4(mix(b,a,smoothstep(.3,.8,f))*(.85+w.y*.5), smoothstep(.25,.72,f)*m*1.4);`);
redo("agua",`vec2 w=vec2(fbm(p*3.+t*.18),fbm(p*3.-t*.15+5.))-.5;
 float d1=vor(p*6.+w*2.,t*1.1); float d2=vor(p*9.-w*2.+3.,t*.8);
 float luz=pow(d1,4.)*.8+pow(d2,5.)*.7; float fundo=fbm(p*2.+w);
 return out4(mix(b*(.7+fundo*.6),a,clamp(luz,0.,1.))+pow(luz,3.)*.35, (.48+luz*.5)*box(u));`);
redo("neve",`float s=0.; for(int i=0;i<4;i++){ float z=float(i); float dens=7.+z*5.;
  vec2 q=(p+z*2.3)*dens-vec2(.25,1.)*t*(2.2-z*.35); q.x+=sin(q.y*.7+t+z*2.)*.35;
  vec2 cel=floor(q), f=fract(q)-.5; vec2 o=(vec2(h(cel),h(cel+7.))-.5)*.5;
  s+=step(.45,h(cel+3.))*smoothstep(.17+z*.02,.01,length(f-o))*(1.-z*.18); }
 return out4(mix(a,b,u.y*.5), s*box(u));`);
redo("luz",`float l=.82+.18*fbm(vec2(t*6.,1.)); l*=1.-k*step(.66,n(vec2(t*3.,5.)))*step(.4,h(vec2(floor(t*18.),2.)));
 float d=length(c+(vec2(n(vec2(t*5.,7.)),n(vec2(t*5.,11.)))-.5)*.05);
 float g2=(1./(1.+d*d*9.)-.1)*1.11*step(d,1.); float nucleo=exp(-d*d*40.);
 return out4(mix(a,vec3(1.,.96,.88),nucleo*.8), clamp(g2+nucleo*.5,0.,1.)*l);`,"SCREEN");
redo("raios",`float s=0., clarao=0.;
 for(int i=0;i<2;i++){ float z=float(i); float tk=floor(t*7.)+z*13.; float on=step(.4,h(vec2(tk,z)));
  float d=c.y-(fbm(vec2(c.x*3.+tk,tk*.7))-.5)*1.6*(1.-c.x*c.x);
  float gal=d-(fbm(vec2(c.x*9.+tk,5.))-.5)*.7*smoothstep(-.3,.6,c.x);
  s+=on*(line(d,.012)*2.+line(d,.09)*.45+line(gal,.006)*step(-.3,c.x)); clarao+=on*.08; }
 float fim=smoothstep(1.,.6,abs(c.x));
 return out4(mix(a,b,clamp(s-.5,0.,1.)), (s*fim+clarao*oval(u))*box(u));`,"SCREEN");
redo("portal",`float giro=g+1.8/(r+.25)-t*1.3; vec2 q=vec2(cos(giro),sin(giro))*1.8+r*3.5-t*.35;
 float f=fbm(q+fbm(q*2.)); float disco=smoothstep(.86,.72,r); float aro=line(r-.8-(fbm(dir*4.+t)-.5)*.09,.025);
 float fio=pow(smoothstep(.45,.85,f),2.);
 vec3 col=mix(a*.12,a,smoothstep(.3,.65,f))*smoothstep(0.,.55,r)+b*(fio+aro*1.3);
 return out4(col, (disco+aro)*smoothstep(1.,.92,r));`);
const FOLHA = `
vec2 fl(vec2 p, float dens, vec2 vel, float t, float petala){
 vec2 res=vec2(0.);
 for(int i=0;i<2;i++){ float z=float(i); vec2 q=(p+z*4.7)*dens*(1.+z*.5)-vel*t*(1.-z*.25);
  q.x+=sin(q.y*.9+t+z*2.)*.6; vec2 cel=floor(q), d=fract(q)-.5; float s=h(cel+3.);
  d-=(vec2(h(cel),h(cel+7.))-.5)*.3; float ang=t*(.6+s*1.6)*(s>.2?1.:-1.)+s*40.;
  d=vec2(d.x*cos(ang)-d.y*sin(ang), d.x*sin(ang)+d.y*cos(ang));
  d.y/=.3+.7*abs(sin(t*1.7+s*23.));
  float forma=mix(length(vec2(d.x,abs(d.y)+.17))-.32, length(vec2(d.x,d.y*(1.5+d.x*2.2)))-.23, petala);
  float al=step(.66,h(cel+11.))*smoothstep(.025,-.015,forma)*(1.-z*.3);
  float luz=.7+d.y*1.8+s*.35-smoothstep(.025,0.,abs(d.y))*.3*(1.-petala);
  if(al>res.x) res=vec2(al,luz); }
 return res; }
`;
function solta(id, petala) {
  FX[id].sksl = HEAD + LIB + FOLHA + MAIN + `
 vec2 f=fl(p, ${petala ? "7." : "5.5"}, vec2(.55,.8), t, ${petala ? "1." : "0."});
 return out4(mix(a,b,n(p*5.))*f.y, f.x*box(u));}`;
}
solta("folhas", false); solta("petalas", true);
redo("lava",`vec2 w=vec2(fbm(p*3.+t*.07),fbm(p*3.+8.-t*.05))-.5; vec2 q=p*4.5+w*2.4;
 float d=vor(q,t*.25); float rocha=fbm(p*14.+w*3.); float fenda=smoothstep(.45,.9,d+(rocha-.5)*.35);
 float pulso=.82+.18*sin(t*1.5+fbm(p*2.)*9.);
 vec3 col=mix(vec3(.05,.025,.02)+b*rocha*.3, b, smoothstep(.25,.6,d));
 col=mix(col,a*pulso,fenda); col=mix(col,vec3(1.,.95,.7),smoothstep(.75,1.,fenda*d*pulso));
 return out4(col, box(u));`);
redo("aurora",`vec3 col=vec3(0.); float soma=0.;
 for(int i=0;i<3;i++){ float z=float(i); float base=.45+z*.17+(fbm(vec2(u.x*2.5+z*5.,t*.12))-.5)*.55;
  float d=base-u.y; float cortina=d>0.?exp(-d*7.):exp(d*45.);
  float raios=.35+fbm(vec2(u.x*38.+z*9.+fbm(vec2(u.x*5.,t*.2))*5.,t*.6));
  float v=cortina*raios*(.75-z*.15); col+=mix(a,b,clamp(d*2.6,0.,1.))*v; soma+=v; }
 return out4(col/max(soma,.001), soma*box(u));`,"SCREEN");
redo("gelo",`vec2 w=vec2(fbm(p*6.),fbm(p*6.+4.))-.5; float m=min(min(u.x,1.-u.x),min(u.y,1.-u.y));
 float cresce=smoothstep(.34,0.,m+(fbm(p*5.)-.5)*.3);
 float d1=vor(p*9.+w*2.,0.), d2=vor(p*22.+w*3.,0.);
 float cristal=pow(1.-abs(fbm(p*16.+w*4.)*2.-1.),6.);
 float br=pt(p,vec2(0),16.,.09,.25,t,0.)*pow(abs(sin(t*2.+n(p*13.)*20.)),6.);
 vec3 col=mix(b,a,clamp(d1*.5+d2*.25+cristal*.7,0.,1.));
 return out4(col+br, (cresce*(.45+d1*.3+cristal*.5)+br*cresce)*smoothstep(0.,.03,m));`);
redo("bolhas",`float al=0., brilho=0.;
 for(int i=0;i<3;i++){ float z=float(i); vec2 q=(p+z*3.1)*(6.+z*3.)+vec2(0.,t*(.9-z*.15));
  q.x+=sin(q.y*1.4+t+z)*.18; vec2 cel=floor(q), d=fract(q)-.5; d-=(vec2(h(cel),h(cel+7.))-.5)*.3;
  float raio=.12+h(cel+5.)*.18; float l=length(d)/raio; float on=step(.55,h(cel+3.))*(1.-z*.25);
  al+=on*(pow(clamp(l,0.,1.),4.)*.8+.08)*smoothstep(1.08,.95,l);
  brilho+=on*(smoothstep(.3,.05,length(d/raio-vec2(-.4,-.4)))+smoothstep(.2,.05,length(d/raio-vec2(.45,.45)))*.4); }
 return out4(mix(a,b,clamp(brilho,0.,1.)), (al+brilho)*box(u));`);

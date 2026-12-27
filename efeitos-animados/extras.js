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

import OBR, { buildEffect, buildShape, buildLabel } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { HEAD } from "./effects.js";
import { LISTA, NIVEIS, ARMAS, ARMAS_OP } from "./magias.js";
import { DANO } from "./dano.js";
import { applyHPMessage, HP_KEY as HP, HP_COLORS } from "./hp-security.js";
import { ataque } from "./armas.js";
const DND = new Set([...NIVEIS, ...ARMAS].flatMap(n => n[1]));
// assinatura própria de cada nome: muda o desenho do ruído, o giro e o tom
const semente = txt => ([...txt].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7)) / 9973;
let sem = 0;
const ID = "efeitos-animados", FERRAMENTA = ID + "/mira", MODO = ID + "/mirar";
const url = f => new URL(f, import.meta.url).href;
const COR = { f:[[1,.25,.02],[1,.85,.35]], g:[[.25,.65,1],[.9,1,1]], r:[[.25,.45,1],[.95,.97,1]], a:[[.4,.8,.05],[.9,1,.4]],
 v:[[.2,.55,.15],[.7,.9,.3]], n:[[.25,0,.35],[.4,1,.55]], s:[[1,.7,.15],[1,1,.85]], o:[[.45,.2,1],[.8,.9,1]], p:[[1,.15,.65],[1,.8,1]],
 t:[[.3,.55,.8],[.95,1,1]], c:[[.1,.8,.35],[1,1,.7]], z:[[.15,.6,.1],[.8,1,.4]], w:[[.55,.68,.9],[1,1,1]], d:[[.5,.38,.24],[1,.9,.68]], y:[[1,.55,.1],[1,.95,.65]], q:[[.6,0,.03],[1,.25,.2]], k:[[.08,.07,.1],[.65,.6,.75]], j:[[.85,.58,.05],[1,.95,.6]], e:[[.55,.1,1],[.3,1,.95]], h:[[.7,.75,.8],[1,1,1]], m:[[.55,.62,.75],[1,1,1]] };
// k: 0 explosão, 1 projétil, 2 raio, 3 cone, 4 aura, 5 área.  speed = progresso 0..1
const SKSL = HEAD + `uniform float semente; half4 main(float2 xy){ vec2 u=xy/size, c=u*2.-1.; float q=speed, t=mod(time,600.)+semente*47., r=length(c), g=atan(c.y,c.x)+((k<5.5||k>12.5)?semente*6.28:0.);
 vec2 d=c/max(r,.001); float f=fbm(d*(2.+semente*2.)+vec2(r*3.-q*4.,t)); float al=0.; vec3 col=a;
 if(k<.5){ float R=1.-pow(1.-q,3.); vec2 w=vec2(fbm(c*3.+t),fbm(c*3.+7.-t))-.5;
   float bola=smoothstep(R*.95,R*.25,length(c+w*.7))*(1.-smoothstep(.25,.75,q));
   float det=fbm(c*5.+w*3.-d*q*3.); float calor=clamp(bola*(det*2.2-.25),0.,1.);
   float fumo=smoothstep(R,R*.4,length(c+w*.9))*smoothstep(.2,.55,q)*(1.-smoothstep(.6,1.,q))*det;
   float anel=exp(-abs(r-R*.93)*30.)*pow(1.-q,2.); float clarao=exp(-r*r*7.)*pow(max(0.,1.-q*3.5),2.);
   float setor=floor((g+3.1416)*14.); float v=.45+h(vec2(setor,1.))*.55;
   float fag=step(.55,h(vec2(setor,2.)))*exp(-abs(r-R*v)*28.)*smoothstep(.5,.1,abs(fract((g+3.1416)*14.)-.5))*(1.-q);
   col=mix(vec3(.09,.07,.07),a,smoothstep(.02,.3,calor)); col=mix(col,b,smoothstep(.3,.7,calor));
   col=mix(col,vec3(1.,.98,.92),clamp(smoothstep(.75,1.,calor)+clarao,0.,1.)); col=mix(col,b,clamp(anel+fag*2.,0.,1.));
   al=(smoothstep(.0,.25,calor)+fumo*.8+anel*.8+clarao+fag*1.5)*smoothstep(1.,.86,r); }
 else if(k<1.5){ float L=size.x/size.y; vec2 p=vec2((u.x-1.)*L*2.+1.,c.y);
   float cauda=clamp(-p.x/(L*2.-1.),0.,1.); float ch=fbm(vec2(p.x*2.2+t*11.,p.y*3.));
   float larg=(1.-cauda)*.65; float rastro=step(p.x,0.)*smoothstep(larg,0.,abs(p.y+(ch-.5)*.7*cauda))*(1.-cauda)*(.4+ch);
   float cab=smoothstep(.85,.1,length(p)+(ch-.5)*.5); float nuc=exp(-dot(p,p)*11.);
   float fag=step(.86,h(floor(vec2(p.x*7.+t*30.,p.y*9.))))*step(p.x,0.)*(1.-cauda)*step(abs(p.y),.6);
   al=cab*.9+nuc+rastro+fag; col=mix(a,b,clamp(cab*ch+rastro*.4+fag,0.,1.)); col=mix(col,vec3(1.),nuc*.85); }
 else if(k<2.5){ float x=u.x*size.x/size.y; float env=sin(u.x*3.1416); float tk=floor(t*14.);
   float y=c.y-(fbm(vec2(x*1.8,tk))-.5)*1.5*env; float y2=y-(fbm(vec2(x*5.,tk+9.))-.5)*.9*env;
   float vis=step(u.x,q*4.)*(1.-smoothstep(.7,1.,q)); float nuc=exp(-abs(y)*20.);
   float pontas=exp(-length(vec2((u.x-.96)*size.x/size.y*2.,c.y))*3.);
   al=(nuc+exp(-abs(y)*4.)*.5+exp(-abs(y2)*22.)*.6*env+pontas)*vis*smoothstep(1.,.7,abs(c.y))*smoothstep(1.,.97,u.x); col=mix(a,vec3(1.),clamp(nuc+pontas*.5,0.,1.)); col=mix(col,b,exp(-abs(y2)*22.)*.7); }
 else if(k<3.5){ float x=max(u.x,.001); vec2 n2=vec2(u.x*4.-t*5.,c.y*2.5/(x+.25));
   float jato=fbm(n2+fbm(n2*2.-t*3.)*1.4); float frente=q*1.8;
   float corpo=smoothstep(1.,.35,abs(c.y)/x+(jato-.5)*1.1)*smoothstep(frente,frente-.35,u.x)*smoothstep(1.,.65,u.x+(jato-.5)*.3);
   al=corpo*(jato*1.9-.15)*(1.-smoothstep(.65,1.,q)); col=mix(a*.5,a,smoothstep(.25,.5,jato)); col=mix(col,b,smoothstep(.5,.7,jato)); col=mix(col,vec3(1.),smoothstep(.6,1.,jato*(1.3-u.x))); }
 else if(k<4.5){ float some=smoothstep(0.,.18,q)*(1.-smoothstep(.72,1.,q)); float giro=g+q*3.;
   float aros=exp(-abs(r-.82)*45.)+exp(-abs(r-.62)*60.);
   float marcas=step(.5,h(vec2(floor(giro*7.),floor(r*16.))))*step(.64,r)*step(r,.8)*step(.2,fract(giro*7.));
   float estrela=exp(-abs(r*cos(mod(g-q*3.,1.0472)-.5236)-.5)*55.)*step(r,.62);
   vec2 w=vec2(u.x*16.,u.y*9.+q*14.); float fag=step(.82,h(floor(w)))*smoothstep(.4,0.,length(fract(w)-.5))*smoothstep(1.,.3,r);
   float pilar=smoothstep(.45,0.,abs(c.x))*smoothstep(1.,.2,r)*(.5+fbm(vec2(c.x*9.,u.y*3.+t*4.)));
   al=(aros+marcas*.8+estrela+fag*1.6+pilar*.6)*some; col=mix(a,b,clamp(fag+aros*.5+pilar*.3,0.,1.)); }
 else if(k<5.5){ vec2 w=vec2(fbm(c*2.5+t*.12),fbm(c*2.5+5.-t*.1))-.5; float v=fbm(c*3.+w*2.5); float luz=fbm(c*3.+w*2.5-.14);
   al=smoothstep(1.,.5,r+(v-.5)*.7)*smoothstep(.15,.7,v)*1.3*smoothstep(0.,.1,q)*smoothstep(1.,.85,q);
   col=mix(a,b,smoothstep(.45,.8,v))*(.85+clamp((v-luz)*2.5,-.25,.35)); }
 else if(k<6.5){ float s=(g+1.9)/3.8; float cab=q*1.7; float vis=smoothstep(cab,cab-.04,s)*smoothstep(cab-.75,cab,s)*step(0.,s)*step(s,1.);
   float e=.24*sin(clamp(s,0.,1.)*3.1416); float lam=smoothstep(.72-e,.72,r)*smoothstep(.76,.72,r); float fio=exp(-abs(r-.735)*70.);
   al=(lam*(.65+.35*n(vec2(r*45.,s*3.)))+fio)*vis*(1.-smoothstep(.7,1.,q)); col=mix(a,b,clamp(fio+smoothstep(.6,.72,r)*.6,0.,1.)); }
 else if(k<7.5){ float R=1.-pow(1.-q,3.); float anel=exp(-abs(r-R*.75)*24.)*(1.-q);
   float raias=exp(-abs(sin(g*4.+fbm(d*3.)*5.))*14.)*smoothstep(R*.9,0.,r)*(1.-smoothstep(.6,1.,q));
   float po=fbm(c*5.-d*q*2.5)*smoothstep(R,R*.2,r)*(1.-q); float cl=exp(-r*r*18.)*max(0.,1.-q*4.);
   al=anel+raias+po*1.3+cl*1.5; col=mix(a,b,clamp(anel+cl,0.,1.)); col=mix(col,a*.25,clamp(raias-cl,0.,1.)); }
 else if(k<8.5){ float x=u.x/max(min(1.,q*3.),.01); float fim=1.-smoothstep(.45,1.,q);
   float lam=smoothstep(.16*x*(1.05-x)*4.,0.,abs(c.y))*step(x,1.); float lados=exp(-abs(abs(c.y)-.4)*30.)*smoothstep(.2,.7,x)*step(x,.85);
   vec2 p=vec2((u.x-min(1.,q*3.)*.96)*size.x/size.y*2.,c.y); float brilho=(exp(-abs(p.x)*25.-abs(p.y)*4.)+exp(-abs(p.y)*25.-abs(p.x)*4.))*step(.25,q);
   al=(lam*x+lados*.5+brilho)*fim; col=mix(a,b,clamp(lam+brilho,0.,1.)); }
 else if(k<9.5){ float haste=step(abs(c.y),.09)*step(.45,u.x)*step(u.x,.9); float ponta=step(.87,u.x)*step(abs(c.y),(1.-u.x)*3.2);
   float pena=step(.45,u.x)*step(u.x,.58)*step(abs(c.y),.12+(.58-u.x)*2.8); float vento=exp(-abs(c.y)*9.)*smoothstep(0.,.5,u.x)*step(u.x,.5)*(.5+n(vec2(u.x*14.-t*20.,c.y*3.)));
   al=haste+ponta+pena*.85+vento*.6; col=vec3(.55,.34,.16); if(ponta>0.) col=b; else if(haste<.5) col=mix(a,b,.6); }
 else if(k<10.5){ vec2 p=vec2(c.x+.6,c.y); float lp=length(p); float bico=exp(-abs(p.y)*(7.+p.x*5.))*smoothstep(1.5,0.,p.x)*step(0.,p.x);
   float est=pow(abs(sin(atan(p.y,p.x)*5.+t*40.)),6.)*exp(-lp*4.); al=(bico+est+exp(-lp*lp*14.))*(1.-q); col=mix(a,b,clamp(bico+exp(-lp*6.),0.,1.)); }
 else if(k<11.5){ float nuc=exp(-abs(c.y)*7.); al=nuc*pow(u.x,2.5)*smoothstep(1.,.93,u.x); col=mix(a,vec3(1.,.98,.9),nuc*u.x); }
 else if(k>11.5){ al=pow(max(0.,1.-r*r),2.)*.55*(1.-q)*smoothstep(0.,.08,q); col=mix(a,b,.4); }
 if(k>12.5){ float some=smoothstep(0.,.25,q)*(1.-smoothstep(.75,1.,q)); float tr=fbm(d*5.+vec2(r*4.-t*2.,t));
   float rr=r+(tr-.5)*.09; float gg=g+t*.6; float aro=exp(-abs(rr-.8)*38.)+exp(-abs(rr-.68)*60.);
   float estr=0.; for(int i=0;i<2;i++){ float an=g-t*.4+float(i)*1.0472; estr+=exp(-abs(rr*cos(mod(an,2.0944)-1.0472)-.33)*48.)*step(rr,.68); }
   float glifo=step(.55,h(vec2(floor(gg*6.),floor(rr*22.))))*step(.69,rr)*step(rr,.79);
   float veias=pow(max(0.,1.-abs(fbm(d*3.+r*2.-t)-.5)*7.),2.)*smoothstep(1.,.6,r)*smoothstep(.75,.9,r);
   float olho=exp(-abs(length(vec2(c.x,c.y*2.2))-.22)*40.)+exp(-r*r*120.);
   al=(aro+estr+glifo+veias*.8+olho)*some; col=mix(a,b,clamp(estr*.6+olho+glifo*.5,0.,1.)); }
 if(k>13.5){ float raio_=abs(fract((g)*1.91)-.5); float fios=smoothstep(.04,0.,raio_*r);
   float aneis=smoothstep(.09,0.,abs(fract(r*6.+raio_*raio_*1.6)-.5)); float cresce=smoothstep(r-.1,r,q*6.);
   al=max(fios,aneis*.8)*cresce*smoothstep(1.,.85,r)*smoothstep(1.,.9,q); col=vec3(.93,.95,1.); }
 if(k>14.5){ float fim=1.-smoothstep(.55,1.,q), R=1.-pow(1.-q,4.); float ag=atan(c.y,c.x)+semente*6.28;
   if(k<15.5){ float s=ag*2.2282; float i=floor(s), x=abs(fract(s)-.5)*2.; float comp=R*(.5+.45*h(vec2(i,semente*9.)));
     float lado=(1.-r/max(comp,.01))*.9-x; float corpo=smoothstep(0.,.08,lado)*step(r,comp); float fio=exp(-abs(lado)*22.)*step(r,comp);
     float br=exp(-abs(r-comp*.7)*30.)*step(x,.15)*abs(sin(t*6.+i));
     al=(corpo*.6+fio*.8+br)*fim; col=mix(a,b,clamp(x*.5+fio+br,0.,1.)); }
   else if(k<16.5){ vec2 m=vec2(c.x*9.+sin(c.y*5.+t*3.)*.6,c.y*9.+q*9.); vec2 cel=floor(m), f=fract(m)-.5;
     float br=step(.72,h(cel))*smoothstep(.3,.03,length(f))*(.5+.5*sin(t*12.+h(cel)*20.));
     float chao=fbm(c*5.+semente*9.)*smoothstep(R*.8,0.,r);
     al=(br*1.6*smoothstep(1.,.3,r)+chao*.7)*fim*smoothstep(0.,.15,q); col=mix(a,b,clamp(br+chao*chao,0.,1.)); }
   else if(k<17.5){ float tk=floor(t*16.); float n1=fbm(d*3.+vec2(r*5.,tk)); float arco=exp(-abs(n1-.5)*45.)*smoothstep(R,R*.3,r);
     float raio2=exp(-abs(sin(ag*3.+fbm(vec2(r*9.,tk))*5.))*18.)*step(r,R*.95);
     al=(arco+raio2)*fim*(.6+.4*h(vec2(tk,2.))); col=mix(a,b,clamp(arco+raio2*.5,0.,1.)); }
   else if(k<18.5){ float torce=ag*5.+sin(r*9.-t*4.)*1.3+fbm(d*2.+r*3.)*3.; float braco=smoothstep(.55,1.,cos(torce)+(1.-r/max(R,.01))*.5);
     float alma=fbm(c*4.+vec2(0.,t*.9));
     al=(braco*step(r,R)*.9+smoothstep(.5,.8,alma)*smoothstep(.9,.2,r)*.6)*fim; col=mix(a,b,smoothstep(.55,.85,alma)); }
   else { float feixe=pow(abs(sin(ag*6.+t*.8)),10.)*smoothstep(R,0.,r)+pow(abs(sin(ag*4.-t*.5)),24.)*smoothstep(1.,.2,r);
     float cruz=exp(-abs(c.x)*16.-abs(c.y)*2.5)+exp(-abs(c.y)*16.-abs(c.x)*2.5); float anel=exp(-abs(r-R*.7)*30.);
     al=(feixe*.8+cruz+anel*.7)*fim*smoothstep(0.,.1,q); col=mix(a,b,clamp(cruz+anel,0.,1.)); } }
 return out4(col,al); }`;
const v3 = ([x,y,z]) => ({ x, y, z });
const espera = ms => new Promise(r => setTimeout(r, ms));
async function anima(k, el, pos, w, h, ms, rot = 0, mover) {
  const [a0, b] = COR[el], a = a0.map((v, i) => v + (b[i] - v) * sem * .3);
  const e = buildEffect().effectType("STANDALONE").width(w).height(h).position(pos).rotation(rot)
    .layer("ATTACHMENT").blendMode(k === 2 || k === 4 || (k >= 10 && k <= 12) || (k >= 15 && k !== 18) ? "SCREEN" : "SRC_OVER").locked(true).disableHit(true).sksl(SKSL)
    .uniforms([{name:"a",value:v3(a)},{name:"b",value:v3(b)},{name:"k",value:k},{name:"power",value:1},{name:"speed",value:0},{name:"semente",value:sem}]).build();
  await OBR.scene.local.addItems([e]);
  const ini = Date.now(); let q = 0;
  while (q < 1) {
    q = Math.min(1, (Date.now() - ini) / ms);
    await OBR.scene.local.updateItems([e.id], l => l.forEach(i => { i.uniforms[4].value = q; if (mover) i.position = mover(q); }));
    await espera(30);
  }
  await OBR.scene.local.deleteItems([e.id]);
}
const quadrado = (p, r) => ({ x: p.x - r, y: p.y - r });
const simples = (k, el, p, r, ms) => anima(k, el, quadrado(p, r), r * 2, r * 2, ms);
// explosões ganham uma luz que ilumina o chão em volta
// cada elemento deixa sua marca: gelo, brasas, eletricidade, tentáculos ou luz
const MARCA = { g:15, f:16, y:16, a:16, r:17, e:17, o:17, n:18, k:18, q:18, v:18, p:18, s:19, c:19, j:19, h:19 };
const circulo = (k, el, p, r, ms) => k === 0 ? Promise.all([simples(12, el, p, r * 1.8, ms), simples(0, el, p, r, ms),
  MARCA[el] ? simples(MARCA[el], el, p, r * 1.15, ms + 700) : null]) : simples(k, el, p, r, ms);
const linha = (k, el, o, ang, comp, larg, ms) => anima(k, el,
  { x: o.x + Math.sin(ang) * larg / 2, y: o.y - Math.cos(ang) * larg / 2 }, comp, larg, ms, ang * 180 / Math.PI);
// retângulo centrado em p e girado na direção do ataque
const gira = (k, el, p, ang, w, h, ms) => anima(k, el, { x: p.x - Math.cos(ang) * w / 2 + Math.sin(ang) * h / 2,
  y: p.y - Math.sin(ang) * w / 2 - Math.cos(ang) * h / 2 }, w, h, ms, ang * 180 / Math.PI);
async function titulo(s, o, dpi) {
  const cor = "#" + COR[s.el][1].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
  const l = buildLabel().plainText(s.nome).position({ x: o.x, y: o.y - dpi * .75 }).fontSize(22).fontWeight(700)
    .fillColor(cor).backgroundColor("#110d1c").backgroundOpacity(.88).pointerHeight(0).layer("NOTE").disableHit(true).locked(true).build();
  await OBR.scene.local.addItems([l]); await espera(2400); await OBR.scene.local.deleteItems([l.id]);
}
async function toca({ i, o, d }) {
  const s = LISTA[i], dpi = await OBR.scene.grid.getDpi(), px = m => m / 1.5 * dpi;
  sem = semente(s.nome);
  titulo(s, o, dpi).catch(console.error);
  const ang = Math.atan2(d.y - o.y, d.x - o.x), raio = Math.max(px(s.raio), dpi * .75);
  if ("PBCEZ".includes(s.tipo) || (s.tipo === "H" && Math.hypot(d.x - o.x, d.y - o.y) > dpi / 2))
    await ("qkjeh".includes(s.el) ? circulo(13, s.el, o, dpi * 1.4, 1100) : circulo(4, s.el, o, dpi * .95, 650));
  const cs = Math.cos(ang), sn = Math.sin(ang);
  // Use os sprites apenas para itens que pertencem às listas de armas; se o
  // nome ainda não tiver sprite ou a carga falhar, preserva a animação antiga.
  const arma = [...ARMAS, ...ARMAS_OP].some(grupo => grupo[1].includes(s));
  if (arma) {
    try { if (await ataque(s, o, d, ang, dpi, { circulo, gira, linha })) return; }
    catch (error) { console.error(`Falha na animação da arma “${s.nome}”; usando efeito padrão.`, error); }
  }
  const voa = async (de, ate, curva, ms, r, fim) => {
    const em = q => quadrado({ x: de.x + (ate.x - de.x) * q - Math.sin(ang) * curva * Math.sin(q * Math.PI),
      y: de.y + (ate.y - de.y) * q + Math.cos(ang) * curva * Math.sin(q * Math.PI) }, r);
    await anima(1, s.el, em(0), r * 2, r * 2, ms, 0, em); await circulo(0, s.el, ate, fim, 600);
  };
  if (s.nome === "Mísseis Mágicos") await Promise.all([-1.6, .7, 1.8].map(async (c, n) => { await espera(n * 130); await voa(o, d, c * dpi, 700, dpi * .28, dpi * .7); }));
  else if (s.nome === "Chuva de Meteoros") await Promise.all(Array.from({ length: 8 }, async (_, n) => {
    await espera(n * 220); const p = { x: d.x + (Math.random() - .5) * raio * 1.8, y: d.y + (Math.random() - .5) * raio * 1.8 };
    await voa({ x: p.x - dpi * 4, y: p.y - dpi * 7 }, p, 0, 650, dpi * .9, dpi * 2); }));
  else if (s.nome === "Raio Ardente") for (const c of [-.5, 0, .5]) await voa(o, d, c * dpi, 320, dpi * .4, dpi * .8);
  else if (s.nome === "Teia") await circulo(14, s.el, d, raio * 1.15, 9000);
  else if (s.nome === "Corrente de Relâmpagos") { await linha(2, s.el, o, ang, Math.hypot(d.x - o.x, d.y - o.y), dpi * 1.5, 600);
    await Promise.all([0, 2.1, 4.2].map(x => linha(2, s.el, d, x, dpi * 3, dpi, 700))); }
  else if (["Tempestade de Gelo", "Nevasca"].includes(s.nome)) await Promise.all([circulo(5, s.el, d, raio, 4000), ...Array.from({ length: 10 }, async (_, n) => {
    await espera(n * 180); const p = { x: d.x + (Math.random() - .5) * raio * 1.6, y: d.y + (Math.random() - .5) * raio * 1.6 };
    await voa({ x: p.x - dpi, y: p.y - dpi * 4 }, p, 0, 450, dpi * .3, dpi * .7); })]);
  else if (s.tipo === "G") await gira(6, s.el, { x: d.x - cs * dpi * .45, y: d.y - sn * dpi * .45 }, ang, dpi * 2.1, dpi * 2.1, 550);
  else if (s.tipo === "F") await gira(8, s.el, { x: d.x - cs * dpi * .4, y: d.y - sn * dpi * .4 }, ang, dpi * 1.7, dpi * .8, 500);
  else if (s.tipo === "I") await circulo(7, s.el, d, dpi, 800);
  else if (s.tipo === "R" || s.tipo === "K") {
    const dist = Math.hypot(d.x - o.x, d.y - o.y), balas = s.raio >= 1 ? Math.floor(s.raio) : 1, L = dpi * 1.5, H = dpi * .14;
    await Promise.all(Array.from({ length: balas }, async (_, n) => {
      if (s.tipo === "R") await espera(n * 90);
      const an = ang + (s.tipo === "K" ? (n / (balas - 1) - .5) * .35 : (Math.random() - .5) * .03);
      const c = Math.cos(an), z = Math.sin(an), boca = { x: o.x + c * dpi * .6, y: o.y + z * dpi * .6 };
      const fim = { x: o.x + c * dist, y: o.y + z * dist };
      const em = q => ({ x: boca.x + (fim.x - boca.x) * q - c * L + z * H / 2, y: boca.y + (fim.y - boca.y) * q - z * L - c * H / 2 });
      await Promise.all([gira(10, s.el, boca, an, dpi, dpi, 140), simples(12, s.el, boca, dpi * 1.3, 180),
        anima(11, s.el, em(0), L, H, 90 + dist / dpi * 15, an * 180 / Math.PI, em)]);
      await circulo(7, "y", fim, dpi * .45, 300);
    }));
  }
  else if (s.tipo === "D") {
    const L = dpi * 1.3, H = dpi * .3, dist = Math.hypot(d.x - o.x, d.y - o.y);
    const em = q => { const x = o.x + (d.x - o.x) * q, y = o.y + (d.y - o.y) * q;
      return { x: x - cs * L + sn * H / 2, y: y - sn * L - cs * H / 2 }; };
    await anima(9, s.el, em(0), L, H, 150 + dist / dpi * 40, ang * 180 / Math.PI, em);
    await circulo(7, s.el, d, dpi * .65, 500);
  }
  else if (s.tipo === "T") { await circulo(0, s.el, o, dpi * 1.1, 700); await circulo(4, s.el, d, dpi * 1.1, 1100); }
  else if (s.tipo === "P" || s.tipo === "X") {
    const r = dpi * .6, L = r * 7, dist = Math.hypot(d.x - o.x, d.y - o.y), cs = Math.cos(ang), sn = Math.sin(ang);
    const em = q => { const x = o.x + (d.x - o.x) * q, y = o.y + (d.y - o.y) * q;
      return { x: x - cs * (L - r) + sn * r, y: y - sn * (L - r) - cs * r }; };
    await anima(1, s.el, em(0), L, r * 2, 250 + dist / dpi * 60, ang * 180 / Math.PI, em);
    await Promise.all([circulo(5, s.el, d, raio * .9, 3200), circulo(0, s.el, d, raio * 1.15, 1700)]);
  }
  else if (s.tipo === "B") {
    const comp = s.m >= 30 && s.el === "r" ? px(s.m) : Math.hypot(d.x - o.x, d.y - o.y);
    await Promise.all([linha(2, s.el, o, ang, comp, dpi * 1.5, 900), espera(230).then(() => circulo(0, s.el, d, dpi * .9, 700))]);
  }
  else if (s.tipo === "C") await linha(3, s.el, o, ang, px(s.m), px(s.m) * 1.1, 1400);
  else if (s.tipo === "S") await circulo(0, s.el, o, raio * 1.15, 1300);
  else if (s.tipo === "H") await Promise.all([circulo(4, s.el, d, raio, 1600), simples(12, s.el, d, raio * 1.6, 1600)]);
  else if (s.tipo === "Z") await circulo(5, s.el, d, raio * 1.15, 12000);
  else await Promise.all([circulo(5, s.el, d, raio * .9, 2600), circulo(0, s.el, d, raio * 1.15, 1300)]);
}
let atual = null, guia = null;
const limpa = async () => { atual = null; if (guia) { const g = guia; guia = null; await OBR.scene.local.deleteItems([g]); } };
const centro = async id => (await OBR.scene.items.getItemBounds([id])).center;
async function pedeDano(s, token, o, d, dpi) {
  const dados = DANO[(DND.has(s) ? "dnd|" : "op|") + s.nome] || (!DND.has(s) && "PEBC".includes(s.tipo) ? "0" : ""); if (!dados) return;
  const tokens = await OBR.scene.items.getItems(i => i.metadata[HP]);
  const alcance = s.m / 1.5 * dpi, raio = Math.max(s.tipo === "R" || s.tipo === "D" ? 0 : s.raio / 1.5 * dpi, dpi * .75);
  const ang = Math.atan2(d.y - o.y, d.x - o.x), alvos = [];
  for (const t of tokens) {
    const p = await centro(t.id), dx = p.x - o.x, dy = p.y - o.y;
    let dentro;
    if (s.tipo === "C") dentro = t.id !== token && Math.hypot(dx, dy) <= alcance + dpi / 2 && Math.cos(Math.atan2(dy, dx) - ang) > .85;
    else if (s.tipo === "B") { const x = dx * Math.cos(ang) + dy * Math.sin(ang);
      dentro = t.id !== token && x > 0 && x <= Math.hypot(d.x - o.x, d.y - o.y) + dpi / 2 && Math.abs(dy * Math.cos(ang) - dx * Math.sin(ang)) < dpi * .75; }
    else if (s.tipo === "S") dentro = t.id !== token && Math.hypot(dx, dy) <= raio + dpi / 2;
    else dentro = Math.hypot(p.x - d.x, p.y - d.y) <= raio;
    if (dentro) alvos.push(t.id);
  }
  await espera(1200);
  const q = encodeURIComponent(JSON.stringify({ nome: s.nome, dados, alvos, el: s.el }));
  await OBR.popover.open({ id: ID + "/dano", url: url("dano.html") + "?p=" + q, width: 290, height: 420, disableClickAway: true });
}
// Mensagens de HP só são aceitas se o remetente da conexão for GM, segundo o SDK.
async function aplica(event) {
  await applyHPMessage(OBR, event, HP_COLORS, HP);
}
async function lanca(destino) {
  const { i, token } = atual, s = LISTA[i], o = await centro(token), dpi = await OBR.scene.grid.getDpi();
  let d = destino || o;
  if (s.tipo === "T") d = await OBR.scene.grid.snapPosition(d, 1, false, true);
  const metros = Math.round(Math.max(Math.abs(d.x - o.x), Math.abs(d.y - o.y)) / dpi) * 1.5;
  if (!["C","S"].includes(s.tipo) && metros > s.m) return OBR.notification.show(`Fora de alcance: ${metros} m (máximo ${s.m} m).`);
  await limpa();
  await OBR.tool.activateTool("rodeo.owlbear.tool/move");
  OBR.notification.show(`${await OBR.player.getName()} usou ${s.nome}!`);
  await OBR.broadcast.sendMessage(ID + "/toca", { i, o, d }, { destination: "ALL" });
  pedeDano(s, token, o, d, dpi).catch(console.error);
  if (s.tipo === "T") {
    await espera(550);
    try { await OBR.scene.items.updateItems([token], l => l.forEach(t => { t.position = { x: t.position.x + d.x - o.x, y: t.position.y + d.y - o.y }; })); }
    catch { OBR.notification.show("Você não tem permissão para mover esse token."); }
  }
}
OBR.onReady(async () => {
  OBR.broadcast.onMessage(ID + "/hp", e => aplica(e).catch(console.error));
  OBR.broadcast.onMessage(ID + "/toca", e => toca(e.data).catch(console.error));
  OBR.broadcast.onMessage(ID + "/escolha", async e => {
    await limpa(); atual = e.data; const s = LISTA[atual.i];
    if (s.tipo === "S") return lanca();
    if (s.m < 500 && s.tipo !== "C") {
      const dpi = await OBR.scene.grid.getDpi(), lado = (s.m / 1.5 + .5) * dpi * 2;
      const c = buildShape().shapeType("RECTANGLE").width(lado).height(lado).position(quadrado(await centro(atual.token), lado / 2))
        .fillColor("#8b6cff").fillOpacity(.08).strokeColor("#b9a5ff").strokeWidth(3).layer("DRAWING").disableHit(true).locked(true).build();
      guia = c.id; await OBR.scene.local.addItems([c]);
    }
    await OBR.tool.activateTool(FERRAMENTA); await OBR.tool.activateMode(FERRAMENTA, MODO);
    OBR.notification.show(`Toque no mapa para mirar: ${s.nome}`);
  });
  const icone = url("icon.svg");
  await OBR.tool.create({ id: FERRAMENTA, icons: [{ icon: icone, label: "Mirar magia" }], defaultMode: MODO });
  await OBR.tool.createMode({ id: MODO, icons: [{ icon: icone, label: "Mirar", filter: { activeTools: [FERRAMENTA] } }],
    onToolClick: (_, e) => { if (atual) lanca(e.pointerPosition).catch(console.error); } });
  OBR.tool.onToolChange(t => { if (t !== FERRAMENTA && guia) limpa(); });
  await OBR.contextMenu.create({ id: ID + "/usar", icons: [{ icon: icone, label: "Magias e armas",
      filter: { every: [{ key: "layer", value: "CHARACTER" }], max: 1 } }],
    onClick: ctx => OBR.popover.open({ id: ID + "/magias", url: url("magias.html") + "?token=" + ctx.items[0].id, width: 300, height: 450 }) });
});

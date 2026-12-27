import OBR, { buildEffect, buildShape } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
import { HEAD } from "./effects.js";
import { LISTA } from "./magias.js";
const ID = "efeitos-animados", FERRAMENTA = ID + "/mira", MODO = ID + "/mirar";
const url = f => new URL(f, import.meta.url).href;
const COR = { f:[[1,.25,.02],[1,.85,.35]], g:[[.25,.65,1],[.9,1,1]], r:[[.25,.45,1],[.95,.97,1]], a:[[.4,.8,.05],[.9,1,.4]],
 v:[[.2,.55,.15],[.7,.9,.3]], n:[[.25,0,.35],[.4,1,.55]], s:[[1,.7,.15],[1,1,.85]], o:[[.45,.2,1],[.8,.9,1]], p:[[1,.15,.65],[1,.8,1]],
 t:[[.3,.55,.8],[.95,1,1]], c:[[.1,.8,.35],[1,1,.7]], z:[[.15,.6,.1],[.8,1,.4]], m:[[.55,.62,.75],[1,1,1]] };
// k: 0 explosão, 1 projétil, 2 raio, 3 cone, 4 aura, 5 área.  speed = progresso 0..1
const SKSL = HEAD + `half4 main(float2 xy){ vec2 u=xy/size, c=u*2.-1.; float q=speed, t=mod(time,600.), r=length(c), g=atan(c.y,c.x);
 vec2 d=c/max(r,.001); float f=fbm(d*2.5+vec2(r*3.-q*4.,t)); float al=0.; vec3 col=a;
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
 else { vec2 w=vec2(fbm(c*2.5+t*.12),fbm(c*2.5+5.-t*.1))-.5; float v=fbm(c*3.+w*2.5); float luz=fbm(c*3.+w*2.5-.14);
   al=smoothstep(1.,.5,r+(v-.5)*.7)*smoothstep(.15,.7,v)*1.3*smoothstep(0.,.1,q)*smoothstep(1.,.85,q);
   col=mix(a,b,smoothstep(.45,.8,v))*(.85+clamp((v-luz)*2.5,-.25,.35)); }
 return out4(col,al); }`;
const v3 = ([x,y,z]) => ({ x, y, z });
const espera = ms => new Promise(r => setTimeout(r, ms));
async function anima(k, el, pos, w, h, ms, rot = 0, mover) {
  const [a, b] = COR[el];
  const e = buildEffect().effectType("STANDALONE").width(w).height(h).position(pos).rotation(rot)
    .layer("ATTACHMENT").locked(true).disableHit(true).sksl(SKSL)
    .uniforms([{name:"a",value:v3(a)},{name:"b",value:v3(b)},{name:"k",value:k},{name:"power",value:1},{name:"speed",value:0}]).build();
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
const circulo = (k, el, p, r, ms) => anima(k, el, quadrado(p, r), r * 2, r * 2, ms);
const linha = (k, el, o, ang, comp, larg, ms) => anima(k, el,
  { x: o.x + Math.sin(ang) * larg / 2, y: o.y - Math.cos(ang) * larg / 2 }, comp, larg, ms, ang * 180 / Math.PI);
async function toca({ i, o, d }) {
  const s = LISTA[i], dpi = await OBR.scene.grid.getDpi(), px = m => m / 1.5 * dpi;
  const ang = Math.atan2(d.y - o.y, d.x - o.x), raio = Math.max(px(s.raio), dpi * .75);
  if ("PBCEZ".includes(s.tipo) || (s.tipo === "H" && Math.hypot(d.x - o.x, d.y - o.y) > dpi / 2))
    await circulo(4, s.el, o, dpi * .95, 650);
  if (s.tipo === "T") { await circulo(0, s.el, o, dpi * 1.1, 700); await circulo(4, s.el, d, dpi * 1.1, 1100); }
  else if (s.tipo === "P") {
    const r = dpi * .6, L = r * 7, dist = Math.hypot(d.x - o.x, d.y - o.y), cs = Math.cos(ang), sn = Math.sin(ang);
    const em = q => { const x = o.x + (d.x - o.x) * q, y = o.y + (d.y - o.y) * q;
      return { x: x - cs * (L - r) + sn * r, y: y - sn * (L - r) - cs * r }; };
    await anima(1, s.el, em(0), L, r * 2, 250 + dist / dpi * 60, ang * 180 / Math.PI, em);
    await Promise.all([circulo(5, s.el, d, raio * .9, 3200), circulo(0, s.el, d, raio * 1.15, 1700)]);
  }
  else if (s.tipo === "B") await linha(2, s.el, o, ang, s.m >= 30 && s.el === "r" ? px(s.m) : Math.hypot(d.x - o.x, d.y - o.y), dpi * 1.5, 900);
  else if (s.tipo === "C") await linha(3, s.el, o, ang, px(s.m), px(s.m) * 1.1, 1400);
  else if (s.tipo === "S") await circulo(0, s.el, o, raio * 1.15, 1300);
  else if (s.tipo === "H") await circulo(4, s.el, d, raio, 1600);
  else if (s.tipo === "Z") await circulo(5, s.el, d, raio * 1.15, 12000);
  else await Promise.all([circulo(5, s.el, d, raio * .9, 2600), circulo(0, s.el, d, raio * 1.15, 1300)]);
}
let atual = null, guia = null;
const limpa = async () => { atual = null; if (guia) { const g = guia; guia = null; await OBR.scene.local.deleteItems([g]); } };
const centro = async id => (await OBR.scene.items.getItemBounds([id])).center;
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
  if (s.tipo === "T") {
    await espera(550);
    try { await OBR.scene.items.updateItems([token], l => l.forEach(t => { t.position = { x: t.position.x + d.x - o.x, y: t.position.y + d.y - o.y }; })); }
    catch { OBR.notification.show("Você não tem permissão para mover esse token."); }
  }
}
OBR.onReady(async () => {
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
  await OBR.contextMenu.create({ id: ID + "/usar", icons: [{ icon: icone, label: "Usar magia",
      filter: { every: [{ key: "layer", value: "CHARACTER" }], max: 1 } }],
    onClick: ctx => OBR.popover.open({ id: ID + "/magias", url: url("magias.html") + "?token=" + ctx.items[0].id, width: 300, height: 450 }) });
});

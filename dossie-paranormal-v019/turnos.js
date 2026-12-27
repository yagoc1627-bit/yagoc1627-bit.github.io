// regra de passar e voltar turnos, usada pela aba Cena e pela barra do topo
export function passar(c,d){if(!c.lista.length)return c;c.vez+=d;
 if(c.vez>=c.lista.length){c.vez=0;c.rodada++;for(const p of c.lista)p.efeitos=p.efeitos.map(e=>({...e,r:e.r-1})).filter(e=>e.r>0)}
 if(c.vez<0){if(c.rodada>1){c.rodada--;c.vez=c.lista.length-1}else c.vez=0}
 return c}

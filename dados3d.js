// Dados 3D em CSS
const PONTOS={1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const GIRO={1:[0,0],6:[0,180],3:[0,-90],4:[0,90],5:[-90,0],2:[90,0]};
function lancar(r,min,p=$('#dados3d')){p.textContent='';r.forEach((v,i)=>{const cena=document.createElement('div');cena.className='cena'+(v>=min?' ok':'');const d=document.createElement('div');d.className='cubo';
for(let n=1;n<=6;n++){const face=document.createElement('div');face.className='face f'+n;for(let k=0;k<9;k++){const s=document.createElement('i');if(PONTOS[n].includes(k))s.className='p';face.append(s)}d.append(face)}
const [x,y]=GIRO[v],fim=`rotateX(${x}deg) rotateY(${y}deg)`;d.style.transform=fim;cena.append(d);p.append(cena);
d.animate([{transform:`rotateX(${x-720}deg) rotateY(${y-1080}deg) rotateZ(360deg)`},{transform:fim}],{duration:1100+i*120,easing:'cubic-bezier(.2,.7,.3,1)'})});
navigator.vibrate?.(60);p.scrollIntoView({block:'center',behavior:'smooth'})}

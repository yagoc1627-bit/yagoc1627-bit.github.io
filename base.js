// COLE AQUI a configuração do seu projeto Firebase
const firebaseConfig = {apiKey:"AIzaSyAWeLM4-iV0UNbW1ww4aTcjbqi9d4gR1jA", authDomain:"brutal-rpg-21f5e.firebaseapp.com", projectId:"brutal-rpg-21f5e", storageBucket:"brutal-rpg-21f5e.firebasestorage.app", messagingSenderId:"916553021289", appId:"1:916553021289:web:49c6da62e5bbb95b15aff8"};

const $=s=>document.querySelector(s),f=$('#f'),g=$('#g'),msg=t=>$('#msg').textContent=t;
const fail=e=>msg('Erro: '+e.message);
addEventListener('unhandledrejection',e=>fail(e.reason));
const foto=(p,src)=>{if(!src?.startsWith('data:image/'))return;const i=new Image();i.src=src;i.className='foto';i.alt='Retrato';p.prepend(i)};
const ver=(id,src)=>src?$('#'+id).src=src:$('#'+id).removeAttribute('src');
document.querySelectorAll('[data-p]').forEach(inp=>inp.onchange=async()=>{const file=inp.files[0];if(!file)return;try{const b=await createImageBitmap(file),k=Math.min(1,(+inp.dataset.max||400)/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.75);inp.form.foto.value=u;ver(inp.dataset.p,u);if(inp.form===f)salvar()}catch{msg('Não consegui abrir essa imagem.')}});
document.querySelectorAll('input[type=number]').forEach(n=>{const d=document.createElement('div');d.className='passo';n.before(d);const b=(t,v)=>{const x=document.createElement('button');x.type='button';x.textContent=t;x.onclick=e=>{e.preventDefault();v>0?n.stepUp():n.stepDown();n.dispatchEvent(new Event('change',{bubbles:true}))};return x};d.append(n,b('−',-1),b('+',1))});
const show=v=>{msg('');document.body.dataset.tela=v;document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==v);document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));scrollTo(0,0)};
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>show(b.dataset.v));
const btn=(p,t,fn)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;p.append(b,' ')};
const card=(p,t)=>{const d=document.createElement('div');d.className='box';d.textContent=t+'\n';p.append(d);return d};
firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore();
let uid,me,fichas=[],atual,mesa,subs=[];

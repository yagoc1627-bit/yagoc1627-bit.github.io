$('#entrar').onclick=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(fail);
auth.onAuthStateChanged(u=>{if(!u)return;uid=u.uid;me=db.doc('users/'+uid);$('#nav').hidden=false;show('home');
me.collection('fichas').onSnapshot(q=>{fichas=q.docs.map(d=>({id:d.id,d:d.data()}));lista()},fail);
me.collection('mesas').onSnapshot(q=>{$('#lm').textContent='';q.forEach(d=>btn(card($('#lm'),d.data().nome),'Abrir',()=>abrirMesa(d.id)))},fail);
const c=new URLSearchParams(location.search).get('mesa');if(c)abrirMesa(c)})

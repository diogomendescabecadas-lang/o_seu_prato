const RST={pendente:'pendente',ativo:'ativo',suspenso:'suspenso'};
async function loadAll(first){
  try{
    DISP=await OSP.get('/api/admin/disputas',S.key).catch(()=>[]);
    APOIO=await OSP.get('/api/admin/apoio',S.key).catch(()=>[]);
    ADSL=await OSP.get('/api/admin/publicidade',S.key).catch(()=>[]);
    ALR=await OSP.get('/api/admin/alertas',S.key).catch(()=>ALR);
    AGT=await OSP.get('/api/admin/equipa',S.key).catch(()=>[]);
    SELL=await OSP.get('/api/admin/vendedores',S.key).catch(()=>[]);
    OFER=await OSP.get('/api/admin/ofertas',S.key).catch(()=>[]);
    APPR=await OSP.get('/api/admin/avaliacoes-app',S.key).catch(()=>null);
    MODT=await OSP.get('/api/admin/modo-teste',S.key).catch(()=>({teste:false,ate:0}));
    if(SELL.length){try{const x=await OSP.get('/api/admin/vendedores/'+SELL[0].id,S.key);SELL[0].regras=x.regras}catch(e){}}
    RGL=await OSP.get('/api/admin/regras',S.key).catch(()=>RGL);
    await loadMenu();
    const [rs,cl,rv,sum,pre]=await Promise.all([OSP.get('/api/admin/restaurantes',S.key),OSP.get('/api/admin/clientes',S.key),OSP.get('/api/admin/reservas',S.key),OSP.get('/api/admin/resumo',S.key),OSP.get('/api/admin/preregistos',S.key)]);
    S.sum=sum;PRE=pre;ACC=await OSP.get('/api/admin/acessos',S.key).catch(()=>[]);
    RS=rs.map(r=>({id:r.id,seller:r.vendedor||'',name:r.name,city:r.city||'—',cuisine:r.cuisine||'—',contact:r.contact,st:RST[r.status],rate:r.ratePct,gmv:r.grossCents/100,res:r.bookings,rating:0,
      held:r.heldCents/100,risk:r.risk,noShows:r.noShows,noShowRate:r.noShowRatePct,lost:r.disputesLost,paid:r.owedCents<=0,bank:r.bankStatus,test:!!r.testMode,last4:r.bankLast4,why:r.statusNote,comm:r.commissionCents/100,due:r.owedCents/100,paidOut:r.paidOutCents/100,every:r.payoutEvery,unpaid:r.unpaidOrders,fee:r.payoutFeeCents/100}));
    CL=cl.map(c=>({id:c.id,name:c.name,mail:c.email,city:'—',res:c.bookings,spent:c.spentCents/100,pts:c.points,noshow:c.noShows,since:String(c.since).slice(0,7),consent:c.consentAt,st:c.blocked?'bloqueado':'ativo'}));
    RES=rv.map(b=>{const pay=['pendente_pagamento'].includes(b.status)?'pendente':b.status==='expirada'?'falhado':b.refundedCents>0?'reembolsado':'pago';
      return {c:b.code,id:b.id,cl:b.customerName||'—',r:b.restaurantId,when:b.date.slice(8)+'/'+b.date.slice(5,7)+' · '+b.time,n:b.party,tot:b.totalCents/100,
        st:({chegou:'confirmada',sentada:'confirmada',nao_veio:'naoveio',pendente_pagamento:'pendente',expirada:'pendente'})[b.status]||b.status,m:MET[b.method]||b.method,ps:pay}});
    S.loading=false;S.err='';
  }catch(e){
    S.loading=false;
    if(e.status===401){S.key='';OSP.store.set('osp_akey','');S.err='Sessão terminada. Entre outra vez.'}else if(first)S.err=e.message;else toast(e.message);
  }
  const ae=document.activeElement;
  if(first||!(ae&&['INPUT','TEXTAREA','SELECT'].includes(ae.tagName)))render();
}
async function realAction(a,v,t){
  const run=async(p,b,msg)=>{try{const r=await OSP.post(p,b,S.key);S.ask=null;if(msg)toast(msg);return r}catch(e){toast(e.message)}finally{await loadAll()}};
  switch(a){
    case 'login':{const k=($('#ak').value||'').trim();if(!k){S.err='Introduza a chave.';render();return true}
      try{const r=await OSP.post('/api/admin/2fa/pedir',{},k);
        if(r.doisPassos){S.pend=k;S.err='';render();return true}
        S.key=k;OSP.store.set('osp_akey',k);S.loading=true;S.err='';render();loadAll(true)}
      catch(e){S.err=e.status===401?'Chave inválida.':e.message;render()}return true}
    case 'login2':{const c=($('#ac').value||'').trim();if(!/^\d{6}$/.test(c)){S.err='O código tem 6 dígitos.';render();return true}
      try{const r=await OSP.post('/api/admin/2fa/validar',{codigo:c},S.pend);S.pend=null;S.key=r.token;OSP.store.set('osp_akey',r.token);S.loading=true;S.err='';render();loadAll(true)}
      catch(e){S.err=e.message;render()}return true}
    case 'login0':S.pend=null;S.err='';render();return true;
    case 'setask':S.st={id:v};render();return true;
    case 'setno':S.st=null;render();return true;
    case 'vopen':S.vf={id:Number(v),err:'',data:null};render();return true;
    case 'vclose':S.vf=null;render();return true;
    case 'vgo':{const code=($('#dc')||{}).value||'';if(!code){S.vf.err='Introduza o código.';render();return true}
      try{const d=await OSP.post('/api/admin/clientes/'+v+'/dados',{codigo:code},S.key);S.vf={id:Number(v),err:'',data:d}}catch(e){S.vf={id:Number(v),err:e.message,data:null}}
      render();loadAll();return true}
    case 'vropen':S.vr={id:v,err:'',data:null};render();return true;
    case 'vrclose':S.vr=null;render();return true;
    case 'vrgo':{const code=($('#dr')||{}).value||'';if(!code){S.vr.err='Introduza o código.';render();return true}
      try{const d=await OSP.post('/api/admin/restaurantes/'+encodeURIComponent(v)+'/dados',{codigo:code},S.key);S.vr={id:v,err:'',data:d}}catch(e){S.vr={id:v,err:e.message,data:null}}
      render();loadAll();return true}
    case 'adadd':{const m=$('#ad-m'),t=($('#ad-t').value||'').trim();
      if(!t){m.textContent='Indique o título.';return true}if(!AD.img){m.textContent='Escolha uma imagem.';return true}
      try{await OSP.post('/api/admin/publicidade',{titulo:t,link:($('#ad-l').value||'').trim()||undefined,de:$('#ad-d').value||undefined,ate:$('#ad-a').value||undefined,imagem:AD.img},S.key);AD.img='';toast('Anúncio publicado')}catch(e){m.textContent=e.message;return true}
      await loadAll();render();return true}
    case 'adtoggle':{const [id,on]=v.split(':');run('/api/admin/publicidade/'+id+'/estado',{ativo:on==='1'},on==='1'?'Anúncio ativado':'Anúncio parado');return true}
    case 'addel':run('/api/admin/publicidade/'+v+'/apagar',{},'Anúncio apagado');return true;
    case 'vbopen':S.vb={id:v,err:'',data:null};render();return true;
    case 'vbclose':S.vb=null;render();return true;
    case 'vbgo':{const code=($('#db')||{}).value||'';if(!code){S.vb.err='Introduza o código.';render();return true}
      try{const d=await OSP.post('/api/admin/restaurantes/'+encodeURIComponent(v)+'/banco',{codigo:code},S.key);S.vb={id:v,err:'',data:d,code}}catch(e){S.vb={id:v,err:e.message,data:null}}
      render();return true}
    case 'vbset':{const [id,est]=v.split(':');try{await OSP.post('/api/admin/restaurantes/'+encodeURIComponent(id)+'/banco/estado',{codigo:S.vb.code,estado:est},S.key);toast(est==='validado'?'NIB validado':'NIB recusado');S.vb=null;await loadAll()}catch(e){S.vb.err=e.message;render()}return true}
    case 'alres':run('/api/admin/alertas/'+v+'/resolver',{},'Alerta marcado como visto');return true;
    case 'agadd':{const n=($('#ag-n').value||'').trim(),e=($('#ag-e').value||'').trim(),c=$('#ag-c').value||'';
      if(!n||!e||!c){S.agErr='Preencha o nome, o email e o código de segurança.';render();return true}
      try{const r=await OSP.post('/api/admin/equipa',{nome:n,email:e,codigo:c},S.key);S.agErr='';S.tmpPw={nome:n,pw:r.passwordTemporaria};await loadAll();render()}catch(x){S.agErr=x.message;render()}return true}
    case 'rgsave':{const e=$('#rg-v').value,c=($('#rg-c').value||'');if(!c){toast('Introduza o código de segurança.');return true}
      try{await OSP.post('/api/admin/regras',{limiteApoioEuros:Number(e),codigo:c},S.key);toast('Limite guardado');await loadAll();render()}catch(x){toast(x.message)}return true}
    case 'tmpok':S.tmpPw=null;render();return true;
    case 'agtoggle':{const [id,on]=v.split(':');run('/api/admin/equipa/'+id+'/estado',{ativo:on==='1'},on==='1'?'Acesso ativado':'Acesso desativado');return true}
    case 'agperfil':S.agp=Number(v);render();return true;
    case 'agperfilno':S.agp=null;render();return true;
    case 'agperfilgo':{const [id,on]=v.split(':');const c=($('#ag-pc')||{}).value||'';if(!c){toast('Introduza o código de segurança.');return true}
      try{await OSP.post('/api/admin/equipa/'+id+'/perfil',{codigo:c,podeDecidir:on==='1'},S.key);S.agp=null;toast(on==='1'?'Poder de decisão atribuído':'Poder de decisão retirado');await loadAll();render()}catch(x){toast(x.message)}return true}
    case 'agreset':S.agr=Number(v);render();return true;
    case 'agresetno':S.agr=null;render();return true;
    case 'agresetgo':{const c=($('#ag-rc')||{}).value||'';if(!c){toast('Introduza o código de segurança.');return true}
      try{const r=await OSP.post('/api/admin/equipa/'+v+'/reset',{codigo:c},S.key);const a=AGT.find(x=>x.id===Number(v));S.tmpPw={nome:a?a.name:'',pw:r.passwordTemporaria};S.agr=null;await loadAll();render()}catch(x){toast(x.message)}return true}
    case 'closekey':S.newKey=null;render();return true;
    case 'approve':{const r=await run('/api/admin/restaurantes/'+v+'/estado',{estado:'ativo'});if(r&&r.restaurantKey){S.newKey={name:R(v).name,key:r.restaurantKey};S.tab='rest';render()}return true}
    case 'reject':run('/api/admin/restaurantes/'+v+'/recusar',{},'Pedido recusado');return true;
    case 'suspend':run('/api/admin/restaurantes/'+v+'/estado',{estado:'suspenso'},'Restaurante suspenso');return true;
    case 'reactivate':run('/api/admin/restaurantes/'+v+'/estado',{estado:'ativo'},'Restaurante reativado');return true;
    case 'block':run('/api/admin/clientes/'+v+'/bloquear',{bloqueado:true},'Conta bloqueada');return true;
    case 'unblock':run('/api/admin/clientes/'+v+'/bloquear',{bloqueado:false},'Conta desbloqueada');return true;
    case 'refund':run('/api/admin/reservas/'+RES.find(x=>x.c===v).id+'/reembolsar',{},'Reserva cancelada e reembolsada');return true;
    case 'settle':{const code=($('#sc')||{}).value||'';if(!code){S.st={id:v,err:'Introduza o código de segurança.'};render();return true}
      try{await OSP.post('/api/admin/restaurantes/'+encodeURIComponent(v)+'/liquidar',{codigo:code},S.key);S.st=null;toast('Pagamento registado');await loadAll()}catch(e){S.st={id:v,err:e.message};render()}return true}
    case 'dispC':run('/api/admin/reservas/'+v+'/disputa',{decisao:'cliente'},'Valor devolvido ao cliente');return true;
    case 'dispR':run('/api/admin/reservas/'+v+'/disputa',{decisao:'restaurante'},'Falta confirmada: valor libertado ao restaurante');return true;
    case 'retry':toast('Ainda não disponível: o prestador de pagamentos real não está ligado');return true;
    case 'apoioEstado':{const [id,est]=String(v).split(':');run('/api/admin/apoio/'+id+'/estado',{estado:est},est==='resolvido'?'Pedido resolvido':'Pedido reaberto');return true}
    case 'apoioApagar':run('/api/admin/apoio/'+v+'/apagar',{},'Pedido apagado');return true;
    case 'menuRest':MN.rid=v;await loadMenu();render();return true;
    case 'menuPin':run('/api/admin/restaurantes/'+v+'/pin/repor',{},'PIN reposto: o restaurante já pode criar um novo');return true;
    case 'menuLock':run('/api/admin/restaurantes/'+MN.rid+'/pratos/'+v+'/trancar',{trancado:true},'Prato trancado');return true;
    case 'menuUnlock':run('/api/admin/restaurantes/'+MN.rid+'/pratos/'+v+'/trancar',{trancado:false},'Prato destrancado');return true;
    case 'menuSave':{const g=x=>document.getElementById('mn-'+x+'-'+v);const p=parseFloat(g('p').value);if(!(p>=0)){toast('Preço inválido');return true}
      try{await OSP.post('/api/admin/restaurantes/'+MN.rid+'/pratos/'+v,{name:g('n').value,description:g('d').value,priceCents:OSP.toCents(p)},S.key);
        await OSP.post('/api/admin/restaurantes/'+MN.rid+'/pratos/'+v+'/trancar',{trancado:true},S.key);toast('Guardado e trancado')}catch(e){toast(e.message)}
      await loadAll();return true}
    case 'mton':case 'mtoff':{try{MODT=await OSP.post('/api/admin/modo-teste',{ligar:a==='mton'},S.key);toast(a==='mton'?'Modo de testes ligado por 24 h':'Modo de testes desligado')}catch(e){toast(e.message)}render();return true}
    case 'vdopen':{try{S.vd={id:Number(v),data:await OSP.get('/api/admin/vendedores/'+v,S.key)}}catch(e){toast(e.message)}render();return true}
    case 'vdclose':S.vd=null;render();return true;
    case 'vdstate':{const [id,est]=v.split(':');const r=await run('/api/admin/vendedores/'+id+'/estado',{estado:est},est==='ativo'?'Vendedor ativo':'Vendedor bloqueado');if(r&&r.codigo)toast('Código do vendedor: '+r.codigo);render();return true}
    case 'vdpay':{const r=await run('/api/admin/vendedores/'+v+'/pagar',{},'Pagamento registado');render();return true}
    case 'vdiban':case 'vdreset':S.vdNeedCode={a,id:Number(v)};render();return true;
    case 'vdcodeno':S.vdNeedCode=null;render();return true;
    case 'vdcodego':{const c=($('#vd-c')||{}).value||'';if(!c){toast('Introduza o código de segurança.');return true}const n=S.vdNeedCode;
      try{const sv=SELL.find(x=>x.id===n.id);if(n.a==='vdiban'){const r=await OSP.post('/api/admin/vendedores/'+n.id+'/iban',{codigo:c},S.key);S.vdi={nome:sv?sv.nome:'',iban:r.iban,titular:r.titular}}
        else{const r=await OSP.post('/api/admin/vendedores/'+n.id+'/reset',{codigo:c},S.key);S.tmpSel={nome:sv?sv.nome:'',pw:r.passwordTemporaria}}
        S.vdNeedCode=null}catch(e){toast(e.message)}render();return true}
    case 'vdibanno':S.vdi=null;render();return true;
    case 'vdtmpok':S.tmpSel=null;render();return true;
    case 'vdassign':{const rid=($('#vd-r')||{}).value,k=($('#vd-k')||{}).value||'';if(!rid){toast('Escolha o restaurante.');return true}await run('/api/admin/restaurantes/'+encodeURIComponent(rid)+'/vendedor',{codigo:k},k.trim()?'Restaurante associado':'Vendedor removido');render();return true}
    case 'logout':OSP.post('/api/admin/2fa/sair',{},S.key).catch(()=>{});S.key='';OSP.store.set('osp_akey','');render();return true;
  }
  return false;
}
function render(){
  if(ON&&!S.key){$('#app').innerHTML=loginView();return}
  if(ON&&S.loading){$('#app').innerHTML='<main><div class="empty">A carregar…</div></main>';return}
  const body={geral,rest,cli,res,disp,pag,com,menus,apoio,pub,alertas,equipa,vend:vendedores,ofer:ofertasTab,rel}[S.tab]();
  $('#app').innerHTML=header()+alertBanner()+`<main>${body}</main>`;
  const q=$('#q');if(q)q.addEventListener('input',e=>{S.q=e.target.value;const t=S.q.trim().toLowerCase();$('#cl').innerHTML=cliList(CL.filter(c=>!t||(c.name+c.city).toLowerCase().includes(t)))});
}

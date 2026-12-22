/* Separador Publicidade: anúncios em rotação no fundo da área do cliente */
let ADSL=[];const AD={img:'',name:''};
function pub(){
  if(!ON)return '<div class="empty">A publicidade fica disponível quando o serviço estiver ligado.</div>';
  const rows=ADSL.map(a=>{const ctr=a.views?(a.clicks/a.views*100).toFixed(1).replace('.',','):'0';
    return `<div class="panel"><div class="row"><div style="min-width:0"><h3 style="font-size:17px">${esc(a.title)}</h3><div class="meta">${a.link?esc(a.link):'sem link'}<br>${a.dateFrom?'de '+esc(a.dateFrom):'sem data inicial'} ${a.dateTo?'até '+esc(a.dateTo):'sem data final'}</div></div><span class="pill ${a.active?'p-ok':'p-bad'}">${a.active?'Ativo':'Parado'}</span></div>
    <img src="${a.image}" alt="" style="width:100%;aspect-ratio:16/5;object-fit:cover;border-radius:10px;margin-top:10px">
    <div class="meta num" style="margin-top:8px">${a.views} visualizações · ${a.clicks} cliques · ${ctr}% de cliques</div>
    <div class="acts"><button class="btn" data-a="adtoggle" data-v="${a.id}:${a.active?0:1}">${a.active?'Parar':'Ativar'}</button>${confirmBtn('ad'+a.id,'Apagar','addel',a.id)}</div></div>`}).join('');
  return `<p class="meta" style="margin-top:0">Os anúncios ativos passam em rotação (7 segundos cada) num retângulo no fundo da área do cliente, sempre com a indicação "Publicidade". Formato recomendado: 1200 × 375 px (16:5). Aceita JPG, PNG, WebP ou GIF; a imagem é reduzida automaticamente.</p>
  <div class="panel"><h3>Novo anúncio</h3>
  <label class="lbl">Título (descrição da imagem)<input id="ad-t" maxlength="80"></label>
  <label class="lbl">Link ao tocar (opcional, https://)<input id="ad-l" type="url" placeholder="https://" maxlength="300"></label>
  <div class="two"><label class="lbl">Começa em<input id="ad-d" type="date"></label><label class="lbl">Termina em<input id="ad-a" type="date"></label></div>
  <label class="lbl">Imagem<input id="ad-f" type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label>
  <img id="ad-p" alt="" style="width:100%;aspect-ratio:16/5;object-fit:cover;border-radius:10px;margin-top:8px" ${AD.img?`src="${AD.img}"`:'hidden'}>
  <div class="meta" id="ad-m" style="color:var(--danger)"></div>
  <div class="acts"><button class="btn ok" data-a="adadd">Publicar anúncio</button></div></div>
  <h2 class="sec">Anúncios (${ADSL.length})</h2>${ADSL.length?`<div class="grid">${rows}</div>`:'<div class="empty">Ainda não há anúncios.</div>'}`;
}
document.addEventListener('change',e=>{
  if(!e.target||e.target.id!=='ad-f')return;
  const f=e.target.files[0],m=document.getElementById('ad-m');if(!f)return;m.textContent='';
  if(!/^image\/(jpeg|png|webp|gif)$/.test(f.type)){m.textContent='Formato não suportado. Use JPG, PNG, WebP ou GIF.';return}
  const im=new Image();im.onload=()=>{
    const w=Math.min(1200,im.width),h=Math.round(im.height*w/im.width),c=document.createElement('canvas');c.width=w;c.height=h;
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
    let q=.85,d=c.toDataURL('image/jpeg',q);while(d.length>480000&&q>.4){q-=.1;d=c.toDataURL('image/jpeg',q)}
    if(d.length>480000){m.textContent='A imagem continua demasiado pesada. Use uma mais simples.';return}
    AD.img=d;const p=document.getElementById('ad-p');p.src=d;p.hidden=false;URL.revokeObjectURL(im.src)};
  im.onerror=()=>{m.textContent='Não foi possível ler a imagem.'};im.src=URL.createObjectURL(f);
});

/* Separador Alertas: anomalias no percurso do dinheiro e tentativas suspeitas */
let ALR={open:0,items:[]};
const ALK={contas_desequilibradas:'Contas desequilibradas',comissao_abaixo_minimo:'Comissão abaixo do mínimo',movimento_negativo:'Movimento negativo',pagamento_excessivo:'Pagamento acima do devido',reembolsos_anormais:'Reembolsos anormais',nib_alterado:'NIB alterado',transferencia_nib_recente:'Transferência para NIB recente',transferencia_elevada:'Transferência elevada',webhook_invalido:'Webhook de pagamentos forjado',codigo_seguranca_errado:'Código de segurança errado','2fa_errado':'Código de entrada errado',banco_bloqueado:'Área bancária bloqueada',cliente_rajada:'Cliente com rajada de reservas',cliente_pagamentos_falhados:'Pagamentos falhados em série',cliente_cancelamentos:'Muitos cancelamentos',cliente_faltas_repetidas:'Faltas repetidas',conta_nova_valor_alto:'Conta nova com valor alto',reserva_valor_elevado:'Reserva de valor elevado',reservas_sobrepostas:'Reservas sobrepostas',contas_duplicadas:'Contas duplicadas',registos_em_massa:'Registos em massa',credenciais_suspeitas:'Tentativas de adivinhar passwords',apoio_bloqueado:'Conta de apoio bloqueada',apoio_valor_acima_limite:'Apoio: valor acima do limite',apoio_muitas_decisoes:'Apoio: muitas decisões financeiras'};
function alertBanner(){
  const c=ALR.items.filter(a=>!a.resolved&&a.severity==='critica').length;
  if(!ON||!ALR.open||S.tab==='alertas')return '';
  return `<div style="background:${c?'var(--danger)':'var(--gold,#b7791f)'};color:#fff;padding:10px 16px;text-align:center;font-weight:700"><button data-a="tab" data-v="alertas" style="color:#fff;text-decoration:underline;font-weight:700">${c?'ALERTA CRÍTICO: ':'Atenção: '}${ALR.open} alerta${ALR.open>1?'s':''} de segurança por ver</button></div>`;
}
function alertas(){
  if(!ON)return '<div class="empty">Os alertas aparecem aqui quando o serviço estiver ligado.</div>';
  const sev={critica:['Crítico','p-bad'],alta:['Alto','p-bad'],media:['Médio','']};
  return `<p class="meta" style="margin-top:0">O sistema verifica de 5 em 5 minutos o comportamento dos clientes (rajadas de reservas, pagamentos falhados em série, cancelamentos e faltas repetidas, contas duplicadas, contas novas com valores altos) e se as contas batem certo (dinheiro recebido = comissão + acerto), se a comissão nunca desce dos 8%, se algum restaurante recebeu mais do que devia, e vigia reembolsos em excesso, NIB alterados, tentativas de forjar pagamentos e códigos errados. Alertas altos e críticos também seguem por email.</p>
  ${ALR.items.length?`<div class="grid">${ALR.items.map(a=>{const [l,c]=sev[a.severity]||['',''];return `<div class="panel" style="${a.resolved?'opacity:.55':''}"><div class="row"><div style="min-width:0"><h3 style="font-size:16px">${esc(ALK[a.kind]||a.kind)}</h3><div class="meta">${esc(a.at)}</div></div><span class="pill ${c}">${l}</span></div>
  <div class="meta" style="margin-top:8px;color:var(--ink)">${esc(a.detail)}</div>
  ${a.customerId?`<div class="meta" style="margin-top:6px">Cliente: <b>${esc(a.customerName||'#'+a.customerId)}</b> ${a.customerBlocked?'<span class="pill p-bad">Bloqueado</span>':''}</div>`:''}
  ${a.resolved?`<div class="meta">Visto em ${esc(a.resolvedAt||'')}</div>`:`<div class="acts">${a.customerId&&!a.customerBlocked?confirmBtn('alb'+a.id,'Bloquear cliente','block',a.customerId):''}<button class="btn" data-a="alres" data-v="${a.id}">Marcar como visto</button></div>`}</div>`}).join('')}</div>`:'<div class="empty">Sem alertas. Tudo em ordem.</div>'}`;
}

/* Separador Equipa de apoio: contas para quem responde a clientes e restaurantes, sem acesso à administração */
let AGT=[];let RGL={limiteApoioCents:20000};
function equipa(){
  if(!ON)return '<div class="empty">A equipa de apoio fica disponível quando o serviço estiver ligado.</div>';
  const tmp=S.tmpPw?`<div class="panel" style="border-color:var(--terra)"><h3>Password temporária de ${esc(S.tmpPw.nome)}</h3><div class="num" style="font-size:22px;user-select:all;margin:8px 0">${esc(S.tmpPw.pw)}</div><div class="meta">Mostrada só agora. Entregue-a em mão ou por um canal seguro. A pessoa tem de a trocar no primeiro acesso.</div><div class="acts"><button class="btn" data-a="tmpok">Já a copiei</button></div></div>`:'';
  return `<p class="meta" style="margin-top:0">A equipa de apoio entra em <b>oseuprato.pt/equipa.html</b>, separada da administração. Vê pedidos, o histórico de reservas de clientes e restaurantes e responde por email. <b>Não vê</b> NIF, moradas de clientes, dados bancários nem valores a pagar a restaurantes, e não consegue bloquear contas. Só quem tiver o poder de decisão resolve litígios, reembolsa clientes ou regista faltas (30%), e apenas em reservas até 200 €, com motivo obrigatório e registo.</p>${tmp}
  <div class="panel"><h3>Limite de decisão da equipa</h3><div class="meta">Valor máximo por reserva que a equipa de apoio pode decidir (reembolsos, faltas, retenções). Acima disto só a administração. Atual: <b>${(RGL.limiteApoioCents/100).toFixed(0)} €</b> (permitido: 10 a 2000 €). A regra da falta do cliente (30%) é fixa, porque consta das condições de utilização.</div>
  <label class="lbl">Novo limite (€)<input id="rg-v" type="number" min="10" max="2000" step="10" value="${(RGL.limiteApoioCents/100).toFixed(0)}"></label>
  <label class="lbl">Código de segurança<input id="rg-c" type="password" autocomplete="off"></label>
  <div class="acts"><button class="btn ok" data-a="rgsave">Guardar limite</button></div></div>
  <div class="panel"><h3>Novo membro da equipa</h3>
  <label class="lbl">Nome<input id="ag-n" maxlength="80"></label><label class="lbl">Email<input id="ag-e" type="email" maxlength="150"></label>
  <label class="lbl">Código de segurança<input id="ag-c" type="password" autocomplete="off"></label>
  <div class="meta" id="ag-m" style="color:var(--danger)">${esc(S.agErr||'')}</div>
  <div class="acts"><button class="btn ok" data-a="agadd">Criar acesso</button></div></div>
  <h2 class="sec">Equipa (${AGT.length})</h2>${AGT.length?`<div class="grid">${AGT.map(a=>`<div class="panel"><div class="row"><div style="min-width:0"><h3 style="font-size:17px">${esc(a.name)}</h3><div class="meta">${esc(a.email)}<br>Último acesso: ${esc(a.lastLogin||'nunca')}${a.mustChange?' · ainda não mudou a password':''}</div></div><span class="pill ${a.active?'p-ok':'p-bad'}">${a.active?'Ativo':'Desativado'}</span></div>
  <div class="meta" style="margin-top:6px">${a.role==='resolucao'?'<b>Pode decidir litígios, reembolsos e faltas</b> (até ${(RGL.limiteApoioCents/100).toFixed(0)} € por reserva)':'Só responde e consulta; não decide dinheiro'}</div>
  <div class="acts"><button class="btn" data-a="agperfil" data-v="${a.id}">${a.role==='resolucao'?'Retirar poder de decisão':'Dar poder de decisão'}</button><button class="btn" data-a="agtoggle" data-v="${a.id}:${a.active?0:1}">${a.active?'Desativar':'Ativar'}</button><button class="btn" data-a="agreset" data-v="${a.id}">Nova password temporária</button></div>
  ${S.agp===a.id?`<label class="lbl" style="margin-top:8px">Código de segurança<input id="ag-pc" type="password" autocomplete="off"></label><div class="acts"><button class="btn ok" data-a="agperfilgo" data-v="${a.id}:${a.role==='resolucao'?0:1}">Confirmar</button><button class="btn" data-a="agperfilno">Cancelar</button></div>`:''}
  ${S.agr===a.id?`<label class="lbl" style="margin-top:8px">Código de segurança<input id="ag-rc" type="password" autocomplete="off"></label><div class="acts"><button class="btn ok" data-a="agresetgo" data-v="${a.id}">Confirmar</button><button class="btn" data-a="agresetno">Cancelar</button></div>`:''}</div>`).join('')}</div>`:'<div class="empty">Ainda não há ninguém na equipa.</div>'}`;
}

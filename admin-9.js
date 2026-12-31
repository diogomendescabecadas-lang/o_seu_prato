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
  return modoTestePanel()+`<p class="meta" style="margin-top:0">O sistema verifica de 5 em 5 minutos o comportamento dos clientes (rajadas de reservas, pagamentos falhados em série, cancelamentos e faltas repetidas, contas duplicadas, contas novas com valores altos) e se as contas batem certo (dinheiro recebido = comissão + acerto), se a comissão nunca desce dos 8%, se algum restaurante recebeu mais do que devia, e vigia reembolsos em excesso, NIB alterados, tentativas de forjar pagamentos e códigos errados. Alertas altos e críticos também seguem por email.</p>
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


/* Separador Vendedores: angariadores, vendas, comissões e pagamentos */
let SELL=[];let APPR=null;let MODT={teste:false,ate:0};
const SELST={pendente:'A aguardar aprovação',ativo:'Ativo',bloqueado:'Bloqueado'};
const fdate=d=>d?String(d).split('-').reverse().join('/'):'—';
function vendedores(){
  if(!ON)return '<div class="empty">Os vendedores ficam disponíveis quando o serviço estiver ligado.</div>';
  const rg=(SELL[0]&&SELL[0].regras)||null;
  const tmp=S.tmpSel?`<div class="panel" style="border-color:var(--terra)"><b>Password temporária de ${esc(S.tmpSel.nome)}</b><div style="font-size:20px;font-weight:800;margin:6px 0;user-select:all">${esc(S.tmpSel.pw)}</div><div class="meta">Entregue-a só ao vendedor. Não volta a ser mostrada.</div><div class="acts"><button class="btn" data-a="vdtmpok">Já copiei</button></div></div>`:'';
  const det=S.vd&&S.vd.data?vdDetail(S.vd.data):'';
  const iban=S.vdi?`<div class="panel" style="border-color:var(--terra)"><b>IBAN de ${esc(S.vdi.nome)}</b><div style="font-size:17px;font-weight:700;margin:6px 0;user-select:all">${esc(S.vdi.iban||'Ainda não indicou')}</div><div class="meta">Titular: ${esc(S.vdi.titular||'—')}</div><div class="acts"><button class="btn" data-a="vdibanno">Fechar</button></div></div>`:'';
  const rows=SELL.map(v=>`<div class="panel"><div class="row"><div style="min-width:0"><h3 style="font-size:17px">${esc(v.nome)} <span class="pill" style="background:var(--surface2)">${SELST[v.estado]||v.estado}</span></h3>
    <div class="meta">${esc(v.email)} · ${esc(v.telemovel||'')}<br>Código: <b>${esc(v.codigo||'—')}</b> · registado em ${esc(String(v.registadoEm||'').slice(0,10))} · IBAN: ${v.ibanFim?'…'+esc(v.ibanFim):'<b>não indicado</b>'}</div></div></div>
    <div class="tiles" style="margin-top:8px"><div class="panel"><div class="meta">Restaurantes</div><b>${v.restaurantes}</b></div><div class="panel"><div class="meta">Vendas</div><b>${v.vendas}</b></div><div class="panel"><div class="meta">Ganho total</div><b>${eur(v.ganhoCents/100)}</b></div><div class="panel"><div class="meta">Por pagar</div><b>${eur(v.pagarCents/100)}</b></div></div>
    <div class="meta">Próximo pagamento: <b>${fdate(v.proximoPagamento.data)}</b> · ${eur(v.proximoPagamento.valorCents/100)}${v.proximoPagamento.estimado?' (em curso)':''}${v.proximoPagamento.abaixoMinimo?' · abaixo do mínimo, acumula':''}</div>
    <div class="acts"><button class="btn" data-a="vdopen" data-v="${v.id}">Ver detalhe</button>
    ${v.estado!=='ativo'?`<button class="btn ok" data-a="vdstate" data-v="${v.id}:ativo">${v.estado==='pendente'?'Aprovar':'Reativar'}</button>`:`<button class="btn danger" data-a="vdstate" data-v="${v.id}:bloqueado">Bloquear</button>`}
    <button class="btn sec" data-a="vdpay" data-v="${v.id}">Marcar pago (${eur(v.pagarCents/100)})</button>
    <button class="btn sec" data-a="vdiban" data-v="${v.id}">Ver IBAN</button><button class="btn sec" data-a="vdreset" data-v="${v.id}">Nova password</button></div></div>`).join('');
  const code=(S.vdNeedCode)?`<div class="panel"><b>Código de segurança</b><label class="lbl">Introduza o código<input id="vd-c" type="password" autocomplete="off"></label><div class="acts"><button class="btn ok" data-a="vdcodego">Confirmar</button><button class="btn sec" data-a="vdcodeno">Cancelar</button></div></div>`:'';
  const opts=RS.filter(r=>!r.test).map(r=>`<option value="${esc(r.id)}">${esc(r.name)}${r.seller?' — vendedor: '+esc(r.seller):''}</option>`).join('');
  return `<p class="meta" style="margin-top:0">Os vendedores entram em <b>oseuprato.pt/vendedor.html</b>. Cada vendedor só vê os seus restaurantes, sem dados de clientes nem bancários dos restaurantes. A comissão é calculada pelo servidor a partir do livro de contas.</p>
  ${rg?`<div class="panel"><h3>Regras em vigor</h3><div class="meta">${rg.comissaoPct}% da margem líquida (comissão 8% menos taxa de cartão estimada ${String(rg.taxaCartaoPct).replace('.',',')}% + ${eur(rg.taxaCartaoFixaCents/100)}) · primeiras ${rg.vendasMax} vendas de cada restaurante · venda = ${eur(rg.vendaMinCents/100)} (pedidos menores somam) · bónus de ${eur(rg.bonusCents/100)} às ${rg.bonusVendas} vendas com ${rg.bonusClientes} clientes diferentes · pagamento a ${rg.diaPagamento} do mês seguinte, mínimo ${eur(rg.minimoPagamentoCents/100)}.</div></div>`:''}
  ${tmp}${iban}${code}${det}
  <h2 class="sec">Vendedores (${SELL.length})</h2>${SELL.length?rows:'<div class="empty">Ainda não há vendedores registados.</div>'}
  <div class="panel"><h3>Associar restaurante a um vendedor</h3><div class="meta">Normalmente o restaurante indica o código no registo. Aqui pode corrigir ou associar. Deixe o código vazio para remover. Fica registado nos alertas.</div>
  <label class="lbl">Restaurante<select id="vd-r">${opts}</select></label><label class="lbl">Código do vendedor<input id="vd-k" maxlength="10" autocomplete="off"></label>
  <div class="acts"><button class="btn ok" data-a="vdassign">Guardar</button></div></div>`;
}
function vdDetail(d){
  const m=d.meses.map(x=>`<tr><td>${esc(x.month)}</td><td>${x.vendas}</td><td>${eur(x.comissaoCents/100)}</td><td>${eur(x.bonusCents/100)}</td><td>${eur(x.totalCents/100)}</td><td>${fdate(x.dataPagamento)}</td><td>${x.estado==='pago'?'Pago':x.estado==='por_pagar'?'Por pagar':'Em curso'}</td></tr>`).join('');
  const r=d.restaurantes.map(x=>`<div class="panel"><b>${esc(x.nome)}</b> <span class="meta">${esc(x.cidade||'—')} · registado em ${esc(String(x.registadoEm||'—').slice(0,10))} · ${x.lugares?x.lugares+' lugares':'lugares por indicar'} · ${esc(x.estado)}${x.registoCompleto?'':' · registo incompleto'}</span>
    <div class="meta">Vendas: <b>${x.vendas}</b> · clientes diferentes: <b>${x.clientes}</b> · comissão: <b>${eur(x.comissaoCents/100)}</b> · ${x.bonusGanho?'bónus ganho ('+esc(x.bonusMes)+')':'faltam '+x.faltamVendas+' vendas e '+x.faltamClientes+' clientes para o bónus'}</div></div>`).join('');
  return `<div class="panel" style="border-color:var(--terra)"><div class="row"><h3 style="font-size:18px">${esc(d.vendedor.nome)} — detalhe</h3><button class="btn sec" data-a="vdclose">Fechar</button></div>
  <div class="meta">Ganho: ${eur(d.totais.ganhoCents/100)} (comissões ${eur(d.totais.comissaoCents/100)} + bónus ${eur(d.totais.bonusCents/100)}) · pago: ${eur(d.totais.pagoCents/100)} · por pagar: ${eur(d.pagarCents/100)}</div>
  ${r||'<div class="empty">Sem restaurantes.</div>'}
  <div class="tbl"><table><thead><tr><th>Mês</th><th>Vendas</th><th>Comissão</th><th>Bónus</th><th>Total</th><th>Pagamento</th><th>Estado</th></tr></thead><tbody>${m}</tbody></table></div></div>`;
}

function modoTestePanel(){
  const on=MODT.teste;const ate=on?new Date(MODT.ate).toLocaleString('pt-PT',{dateStyle:'short',timeStyle:'short'}):'';
  return `<div class="panel" style="${on?'border:2px solid var(--terra)':''}"><h3>Modo de testes ${on?'· <span style="color:var(--terra)">LIGADO até '+esc(ate)+'</span>':'· desligado'}</h3>
  <div class="meta">Enquanto está ligado (24 h, desliga sozinho): o cliente entra sem registo (conta de teste automática) e os restaurantes registados em modo rápido ficam logo ativos, com 6 pratos de exemplo, sem completar o formulário. Use só para testes: não deixe ligado com clientes reais.</div>
  <div class="acts">${on?'<button class="btn danger" data-a="mtoff">Desligar modo de testes</button>':'<button class="btn ok" data-a="mton">Ligar modo de testes (24 h)</button>'}</div></div>`;
}

/* Separador Ofertas: descontos que cada restaurante escolheu dar aos clientes (pagos pelo restaurante) */
let OFER=[];
function ofertasTab(){
  if(!ON)return '<div class="empty">As ofertas ficam disponíveis quando o serviço estiver ligado.</div>';
  const eu=c=>(c/100).toFixed(2).replace('.',',')+' €';
  const WD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const tot=OFER.reduce((a,o)=>({d:a.d+o.descontoCents,n:a.n+o.pedidosComOferta,f:a.f+o.faturacaoComOfertaCents,c:a.c+o.comissaoComOfertaCents}),{d:0,n:0,f:0,c:0});
  const rows=OFER.map(o=>`<div class="panel"><div class="row"><div style="min-width:0"><h3 style="font-size:17px">${esc(o.nome)}${o.emDestaque?' · <span style="color:var(--terra)">em destaque</span>':''}</h3><div class="meta">${esc(o.cidade||'')} · ${o.ofertasAtivas} oferta${o.ofertasAtivas===1?'':'s'} ativa${o.ofertasAtivas===1?'':'s'}</div></div></div>
  ${o.ofertas.map(p=>`<div class="meta">−${p.pct}% · ${p.dias.map(d=>WD[d]).join(', ')} · ${esc(p.de)}–${esc(p.ate)}${p.destaque?' · destaque':''}${p.ativa?'':' · pausada'}</div>`).join('')}
  <div class="meta num" style="margin-top:8px">${o.pedidosComOferta} de ${o.pedidosTotal} pedidos com oferta (média −${o.mediaPct}%) · desconto dado ${eu(o.descontoCents)} · faturação com oferta ${eu(o.faturacaoComOfertaCents)} · a sua comissão ${eu(o.comissaoComOfertaCents)}</div></div>`).join('');
  return `<p class="meta" style="margin-top:0">Ofertas opcionais dos restaurantes: desconto nos pratos (bebidas a preço normal), até 50%, pago pelo restaurante. A comissão calcula-se sobre o valor já com desconto.</p>
  <div class="panel"><div class="meta num">Total: ${tot.n} pedidos com oferta · descontos dados ${eu(tot.d)} · faturação ${eu(tot.f)} · comissão ${eu(tot.c)}</div></div>
  <h2 class="sec">Restaurantes com ofertas (${OFER.length})</h2>${OFER.length?`<div class="grid">${rows}</div>`:'<div class="empty">Nenhum restaurante criou ofertas ainda.</div>'}`;
}

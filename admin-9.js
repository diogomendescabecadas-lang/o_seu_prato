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

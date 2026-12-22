/* O Seu Prato: sino de cozinha (o "ting" do pronto). Gerado no próprio aparelho, sem ficheiros de áudio. */
(function(){
  var ctx=null,ok=false,subs=[];
  function mk(){if(ctx)return ctx;try{var C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C()}catch(e){}return ctx}
  function sync(){var r=!!ctx&&ctx.state==='running';if(r!==ok){ok=r;subs.forEach(function(f){try{f(ok)}catch(e){}})}}
  function unlock(){var c=mk();if(!c)return;if(c.state!=='running'){var p=c.resume();if(p&&p.then)p.then(sync,sync)}sync()}
  ['pointerdown','touchstart','keydown','click'].forEach(function(ev){document.addEventListener(ev,unlock,{passive:true})});
  /* uma pancada de sino de balcão: parciais inarmónicos com decaimento rápido */
  function strike(c,t,vol){
    var base=2350,parts=[[1,1],[2.76,.55],[5.4,.3],[8.93,.14]];
    parts.forEach(function(p){
      var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=base*p[0];
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol*p[1],t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+(p[0]>2?0.5:1.3));
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+1.4);
    });
  }
  /* ---- sons disponíveis (todos gerados no aparelho) ---- */
  var SONS=[['cozinha','Campainha de cozinha (predefinido)'],['sino','Sino suave'],['dingdong','Ding-dong'],['bip','Bip eletrónico'],['alarme','Alarme insistente'],['custom','O meu próprio som']];
  function tone(c,t,f,dur,vol,type){var o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+0.05)}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch(e){return null}}
  function curSound(){var v=ls('osp_som');return SONS.some(function(x){return x[0]===v})?v:'cozinha'}
  var customBuf=null,customFor=null;
  function playCustom(c){
    var d=ls('osp_som_custom');if(!d)return false;
    var go=function(){var src=c.createBufferSource();src.buffer=customBuf;var g=c.createGain();g.gain.value=1;src.connect(g);g.connect(c.destination);src.start()};
    if(customBuf&&customFor===d){go();return true}
    try{var bin=atob(d.split(',')[1]),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      c.decodeAudioData(u.buffer,function(b){customBuf=b;customFor=d;go()},function(){});}catch(e){return false}
    return true;
  }
  function playSound(c,id,n){
    var t=c.currentTime+0.02;n=n||3;
    if(id==='custom'&&playCustom(c))return;
    if(id==='sino'){tone(c,t,880,1.6,0.3);tone(c,t,1760,1.0,0.12);return}
    if(id==='dingdong'){tone(c,t,988,1.0,0.3);tone(c,t+0.5,740,1.4,0.3);return}
    if(id==='bip'){for(var i=0;i<n;i++)tone(c,t+i*0.22,1400,0.12,0.25,'square');return}
    if(id==='alarme'){for(var j=0;j<6;j++)tone(c,t+j*0.18,j%2?880:1175,0.16,0.3,'sawtooth');return}
    for(var k=0;k<n;k++)strike(c,t+k*0.26,0.32); // cozinha
  }
  window.OSPSino={
    sounds:SONS,
    getSound:curSound,
    setSound:function(id){ls('osp_som',id)},
    /* guarda um som do próprio utilizador (até 400 KB) neste aparelho */
    setCustom:function(file){return new Promise(function(res,rej){
      if(!file)return rej(new Error('Nenhum ficheiro escolhido.'));
      if(!/^audio\//.test(file.type))return rej(new Error('Escolha um ficheiro de áudio (mp3, wav, m4a…).'));
      if(file.size>400000)return rej(new Error('O ficheiro é grande demais (máximo 400 KB). Escolha um som curto.'));
      var fr=new FileReader();fr.onload=function(){var okk=ls('osp_som_custom',fr.result);if(okk===null)return rej(new Error('Este aparelho não permite guardar o som.'));customBuf=null;ls('osp_som','custom');res()};fr.onerror=function(){rej(new Error('Não foi possível ler o ficheiro.'))};fr.readAsDataURL(file)})},
    /* toca o som escolhido; devolve false se o navegador ainda não deixou tocar */
    ring:function(n){
      try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
      var c=mk();if(!c)return false;
      if(c.state!=='running'){c.resume();sync();return false}
      playSound(c,curSound(),n);return true;
    },
    preview:function(id){var c=mk();if(!c)return;var go=function(){playSound(c,id||curSound(),3)};if(c.state!=='running'){var p=c.resume();if(p&&p.then)p.then(go);sync()}else go()},
    ready:function(){return ok},
    unlock:unlock,
    onState:function(f){subs.push(f);f(ok)},
    /* pastilha fixa: vermelha "toque para ativar" quando o som está bloqueado, verde com "Testar" quando está ativo */
    chip:function(show){
      var el=document.getElementById('sinochip');
      if(!show){if(el)el.remove();return}
      if(!el){el=document.createElement('button');el.id='sinochip';el.type='button';
        el.style.cssText='position:fixed;left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:60;border-radius:999px;padding:8px 14px;font:600 13px system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25);border:0;cursor:pointer';
        el.addEventListener('click',function(){unlock();setTimeout(function(){if(ok)window.OSPSino.ring(2)},50)});
        document.body.appendChild(el)}
      el.style.background=ok?'#2f6b3a':'#b3261e';el.style.color='#fff';
      el.textContent=ok?'🔔 Som ativo · Testar':'🔔 Som desligado · toque para ativar';
    }
  };

  /* ---- avisos push (telemóvel fechado) ---- */
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function u8(b64){var p='='.repeat((4-b64.length%4)%4),b=(b64+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(b),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
  var P={
    supported:function(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window},
    iosNeedsInstall:function(){var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);var standalone=window.navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);return ios&&!standalone},
    current:function(){return navigator.serviceWorker.getRegistration().then(function(r){return r&&r.pushManager.getSubscription()}).catch(function(){return null})},
    enable:function(kind,token){
      return Notification.requestPermission().then(function(perm){
        if(perm!=='granted')throw new Error('As notificações estão bloqueadas. Permita-as nas definições do navegador ou do telemóvel.');
        return OSP.get('/api/push/chave')}).then(function(k){
        if(!k||!k.publicKey)throw new Error('Os avisos no telemóvel ainda não estão ativos no servidor.');
        return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(old){return old||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k.publicKey)})})})}).then(function(sub){
        return OSP.post('/api/push/'+kind,{subscription:sub.toJSON()},token)})},
    disable:function(kind,token){return P.current().then(function(sub){if(!sub)return;var ep=sub.endpoint;return OSP.post('/api/push/'+kind+'/remover',{endpoint:ep},token).catch(function(){}).then(function(){return sub.unsubscribe()})})}
  };
  window.OSPSino.push=P;
  /* ---- painel «Alertas sonoros» (preenche-se sozinho onde houver <div id="sinopanel" data-kind="cliente|restaurante">) ---- */
  var busy='',msg='';
  function paint(el){
    var kind=el.getAttribute('data-kind');
    var tok=(window.OSPSino.auth&&window.OSPSino.auth())||null;
    var cur=curSound();
    var sel='<select data-sino="som" style="width:100%;padding:10px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:inherit;font:inherit">'+SONS.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===cur?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>';
    var custom=cur==='custom'?'<div class="meta" style="margin-top:8px">'+(ls('osp_som_custom')?'Som próprio guardado neste aparelho. ':'Ainda não escolheu nenhum. ')+'Escolha um ficheiro de áudio curto (até 400 KB):</div><input type="file" accept="audio/*" data-sino="ficheiro" style="margin-top:6px;max-width:100%">':'';
    var html='<h3 style="margin:0 0 6px">🔔 Alertas sonoros</h3><label class="meta" style="display:block;margin-bottom:6px">Som do alerta (com a app aberta)</label>'+sel+custom+
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn sec" data-sino="ouvir">▶ Ouvir</button></div>';
    html+='<div id="sinopush" style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px"></div>';
    if(msg)html+='<div class="meta" style="margin-top:8px;color:var(--terra)">'+esc(msg)+'</div>';
    el.innerHTML=html;
    var box=el.querySelector('#sinopush');
    if(!P.supported()){box.innerHTML='<div class="meta">Este navegador não permite avisos com a app fechada.</div>';return}
    if(P.iosNeedsInstall()){box.innerHTML='<div class="meta"><b>iPhone:</b> para receber avisos com a app fechada, abra o site no Safari, toque em Partilhar › <b>Adicionar ao ecrã principal</b> e abra a app a partir desse ícone. Depois volte aqui.</div>';return}
    P.current().then(function(sub){
      var on=!!sub&&Notification.permission==='granted';
      box.innerHTML='<div class="meta" style="margin-bottom:8px">'+(on?'✅ <b>Avisos ativos neste aparelho</b>: recebe o alerta mesmo com o telemóvel bloqueado ou a app fechada.':'Receba o alerta mesmo com o telemóvel bloqueado ou a app fechada.')+'</div>'+
        '<button type="button" class="btn '+(on?'sec':'ok')+'" data-sino="'+(on?'desativar':'ativar')+'"'+(busy?' disabled':'')+'>'+(on?'Desativar avisos neste aparelho':'Ativar avisos no telemóvel')+'</button>'+
        '<div class="meta" style="margin-top:8px">Com a app fechada, o toque é o <b>som de notificação do telemóvel</b> (o som escolhido acima só toca com a app aberta). Para mudar o toque, use as definições de notificações do telemóvel para este site/app.</div>';
    });
  }
  function fill(){var el=document.getElementById('sinopanel');if(el&&!el.__p){el.__p=1;paint(el)}}
  new MutationObserver(fill).observe(document.documentElement,{childList:true,subtree:true});
  function repaint(){var el=document.getElementById('sinopanel');if(el)paint(el)}
  document.addEventListener('change',function(e){
    var t=e.target;if(!t||!t.getAttribute)return;var a=t.getAttribute('data-sino');
    if(a==='som'){window.OSPSino.setSound(t.value);msg='';repaint();if(t.value!=='custom')window.OSPSino.preview(t.value)}
    if(a==='ficheiro'){window.OSPSino.setCustom(t.files&&t.files[0]).then(function(){msg='Som guardado.';repaint();window.OSPSino.preview('custom')},function(x){msg=x.message;repaint()})}
  });
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-sino]');if(!t)return;var a=t.getAttribute('data-sino');
    var el=document.getElementById('sinopanel'),kind=el&&el.getAttribute('data-kind'),tok=window.OSPSino.auth&&window.OSPSino.auth();
    if(a==='ouvir')window.OSPSino.preview();
    if(a==='ativar'){busy='1';msg='';P.enable(kind,tok).then(function(){msg='Avisos ativados.'},function(x){msg=x.message||'Não foi possível ativar.'}).then(function(){busy='';repaint()})}
    if(a==='desativar'){busy='1';P.disable(kind,tok).then(function(){msg='Avisos desativados.';busy='';repaint()})}
  });
  setInterval(sync,2000);
})();

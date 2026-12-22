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
  window.OSPSino={
    /* toca "ting-ting-ting"; devolve false se o navegador ainda não deixou tocar */
    ring:function(n){
      try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
      var c=mk();if(!c)return false;
      if(c.state!=='running'){c.resume();sync();return false}
      var t=c.currentTime+0.02;n=n||3;for(var i=0;i<n;i++)strike(c,t+i*0.26,0.32);
      return true;
    },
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
  setInterval(sync,2000);
})();

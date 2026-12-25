/* O Seu Prato: seletor de idioma. O português é sempre o idioma de abertura.
   A tradução usa o Google Tradutor, mas só é carregada DEPOIS de o utilizador escolher uma língua:
   enquanto ficar em português, nada é enviado à Google. */
(function(){
  var LANGS=[['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['it','Italiano'],['nl','Nederlands'],['zh-CN','中文（简体）'],['zh-TW','中文（繁體）'],['ja','日本語'],['ko','한국어'],['ar','العربية'],['ru','Русский'],['uk','Українська'],['pl','Polski'],['ro','Română'],['sv','Svenska'],['da','Dansk'],['no','Norsk'],['fi','Suomi'],['el','Ελληνικά'],['tr','Türkçe'],['hi','हिन्दी'],['bn','বাংলা'],['ur','اردو'],['he','עברית'],['th','ไทย'],['vi','Tiếng Việt'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['cs','Čeština'],['sk','Slovenčina'],['hu','Magyar'],['bg','Български'],['hr','Hrvatski'],['sr','Српски'],['sl','Slovenščina'],['lt','Lietuvių'],['lv','Latviešu'],['et','Eesti'],['ca','Català'],['gl','Galego'],['eu','Euskara'],['ga','Gaeilge'],['is','Íslenska'],['sq','Shqip'],['mk','Македонски'],['fa','فارسی'],['sw','Kiswahili'],['af','Afrikaans'],['tl','Filipino'],['ta','தமிழ்'],['te','తెలుగు'],['mr','मराठी'],['gu','ગુજરાતી'],['pa','ਪੰਜਾਬੀ'],['ne','नेपाली'],['km','ខ្មែរ'],['ka','ქართული'],['hy','Հայերեն'],['az','Azərbaycanca'],['kk','Қазақша'],['uz','Oʻzbekcha'],['mn','Монгол'],['cy','Cymraeg'],['mt','Malti']];
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}
  function setCookie(v){var base='googtrans='+(v||'')+';path=/;';if(!v)base+='expires=Thu, 01 Jan 1970 00:00:00 GMT;';document.cookie=base;var h=location.hostname.split('.');if(h.length>1){document.cookie=base+'domain=.'+h.slice(-2).join('.')+';'}}
  var cur=ss('osp_lang')||'pt',loaded=false;
  if(cur==='pt')setCookie('');else setCookie('/pt/'+cur);
  var css=document.createElement('style');
  css.textContent='#goog-gt-tt,.goog-te-banner-frame,.skiptranslate iframe,body>.skiptranslate{display:none!important}body{top:0!important}.goog-text-highlight{background:none!important;box-shadow:none!important}'+
    '#idm-b{position:fixed;left:12px;bottom:calc(124px + env(safe-area-inset-bottom,0px));z-index:61;width:42px;height:42px;border-radius:50%;border:0;background:#fff;color:#222;font-size:21px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.28)}'+
    '#idm-p{position:fixed;left:12px;bottom:calc(172px + env(safe-area-inset-bottom,0px));z-index:61;width:min(300px,calc(100vw - 24px));background:#fff;color:#222;border-radius:14px;padding:14px;box-shadow:0 6px 24px rgba(0,0,0,.3);font:14px/1.4 system-ui,sans-serif}'+
    '#idm-p select{width:100%;padding:10px;border-radius:10px;border:1.5px solid #ccc;font:inherit;margin-top:6px}#idm-p small{display:block;margin-top:8px;color:#666;font-size:12px}';
  function loadGoogle(cb){
    if(loaded){cb&&cb();return}loaded=true;
    var d=document.createElement('div');d.id='google_translate_element';d.style.display='none';document.body.appendChild(d);
    window.__ospGT=function(){new google.translate.TranslateElement({pageLanguage:'pt',autoDisplay:false},'google_translate_element');cb&&cb()};
    var s=document.createElement('script');s.src='https://translate.google.com/translate_a/element.js?cb=__ospGT';s.async=true;document.head.appendChild(s);
  }
  function applyLang(code,tries){
    var combo=document.querySelector('.goog-te-combo');
    if(!combo){if((tries||0)<40)setTimeout(function(){applyLang(code,(tries||0)+1)},250);return}
    combo.value=code;combo.dispatchEvent(new Event('change'));
  }
  function choose(code){
    if(code==='pt'){ss('osp_lang',null);setCookie('');location.reload();return}
    ss('osp_lang',code);setCookie('/pt/'+code);
    loadGoogle(function(){applyLang(code)});
    var p=document.getElementById('idm-p');if(p)p.remove();
  }
  function ui(){
    document.head.appendChild(css);
    var b=document.createElement('button');b.id='idm-b';b.type='button';b.setAttribute('aria-label','Idioma / Language');b.title='Idioma / Language';b.textContent='🌐';b.setAttribute('translate','no');
    b.onclick=function(){
      var p=document.getElementById('idm-p');if(p){p.remove();return}
      p=document.createElement('div');p.id='idm-p';p.setAttribute('translate','no');
      p.innerHTML='<b>Idioma / Language</b><select aria-label="Idioma"><option value="pt">Português (original)</option>'+LANGS.map(function(l){return '<option value="'+l[0]+'"'+(l[0]===cur?' selected':'')+'>'+l[1]+'</option>'}).join('')+'</select><small>Tradução automática pela Google. Só ao escolher uma língua é que o texto visível da página é enviado à Google para ser traduzido. Nomes de clientes não são traduzidos.</small>';
      p.querySelector('select').onchange=function(){cur=this.value;choose(this.value)};
      document.body.appendChild(p);
    };
    document.body.appendChild(b);
    if(cur!=='pt')loadGoogle(function(){applyLang(cur)});
  }
  if(document.body)ui();else document.addEventListener('DOMContentLoaded',ui);
})();

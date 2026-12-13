/* O Seu Prato · pedido de fatura: validação do NIF e PDF "resumo do pedido" (sem valor fiscal).
   Sem dependências. A fatura oficial é emitida pelo restaurante no seu programa de faturação certificado. */
(function(){
  function nifOk(n){
    n=String(n||'').replace(/[\s.-]/g,'').replace(/^PT/i,'');
    if(!/^\d{9}$/.test(n)||n[0]==='0'||n[0]==='4')return false;
    var s=0;for(var i=0;i<8;i++)s+=(+n[i])*(9-i);
    var c=11-(s%11);return(+n[8])===(c>=10?0:c);
  }
  var W1252={8364:0x80};
  function enc(t){ // texto -> bytes WinAnsi (Latin-1 + €), escapado para PDF
    var o='';t=String(t==null?'':t);
    for(var i=0;i<t.length;i++){
      var c=t.charCodeAt(i),b=W1252[c]!==undefined?W1252[c]:(c<256?c:63);
      if(b===40||b===41||b===92)o+='\\'+String.fromCharCode(b);else if(b<32)o+=' ';else o+=String.fromCharCode(b);
    }
    return o;
  }
  function eur(c){return (c/100).toFixed(2).replace('.',',')+' €'}
  function wrap(t,max){
    var w=String(t||'').split(/\s+/),l=[],cur='';
    w.forEach(function(x){if((cur+' '+x).trim().length>max){if(cur)l.push(cur);cur=x}else cur=(cur+' '+x).trim()});
    if(cur)l.push(cur);return l.length?l:[''];
  }
  /* d = {restaurante, codigo, quando, tipo, linhas:[{nome,qtd,precoCents}], totalCents, cliente:{nome,morada,nif}, pedidaEm} */
  function pdf(d){
    var pages=[],ops=[],y=0;
    function np(){ops=[];pages.push(ops);y=800}
    function txt(x,size,t,bold){ops.push('BT /'+(bold?'F2':'F1')+' '+size+' Tf '+x+' '+y+' Td ('+enc(t)+') Tj ET')}
    function line(h){y-=h}
    function rule(){ops.push('0.75 0.7 0.65 RG 50 '+(y+4)+' m 545 '+(y+4)+' l S')}
    np();
    ops.push('0.75 0.31 0.18 rg 50 '+(y-6)+' 495 34 re f 1 1 1 rg');
    ops.push('BT /F2 16 Tf 62 '+(y+5)+' Td ('+enc('O Seu Prato')+') Tj ET 0 g');
    line(52);
    txt(50,15,'Pedido de fatura · resumo da encomenda',true);line(20);
    txt(50,9.5,'Documento sem valor fiscal. A fatura oficial é emitida pelo restaurante e fica disponível na sua área.');line(26);
    function kv(k,v){wrap(v,70).forEach(function(l,i){txt(50,10,i?'':k,true);txt(150,10,l);line(14)})}
    txt(50,11,'Encomenda',true);line(16);rule();line(6);
    kv('Restaurante',d.restaurante);kv('Reserva',d.codigo);kv('Data e hora',d.quando);kv('Tipo',d.tipo==='takeaway'?'Take away':'Mesa');line(10);
    txt(50,11,'Dados para a fatura',true);line(16);rule();line(6);
    kv('Nome',d.cliente.nome);kv('Morada',d.cliente.morada);kv('N.º de contribuinte',d.cliente.nif);line(10);
    txt(50,11,'Pratos',true);line(16);rule();line(6);
    (d.linhas||[]).forEach(function(l){
      if(y<110){np();txt(50,11,'Pratos (continuação)',true);line(20)}
      var n=l.qtd+' × '+l.nome;
      txt(50,10,n.length>70?n.slice(0,67)+'...':n);
      if(l.precoCents!=null)txt(470,10,eur(l.precoCents*l.qtd));line(14);
    });
    line(4);rule();line(8);
    if(y<110){np()}
    txt(50,12,'Total pago',true);txt(470,12,eur(d.totalCents),true);line(34);
    txt(50,8.5,'Pedido de fatura registado em '+(d.pedidaEm||'')+'. Os dados acima são partilhados apenas com o restaurante, para emitir a fatura.');
    // montar o PDF (tudo em bytes de 1 caractere, os deslocamentos ficam exatos)
    var objs=[],n=pages.length;
    objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
    var kids=[];for(var i=0;i<n;i++)kids.push((5+i*2)+' 0 R');
    objs[2]='<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+n+' >>';
    objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    pages.forEach(function(p,i){
      var c=p.join('\n');
      objs[5+i*2]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(6+i*2)+' 0 R >>';
      objs[6+i*2]='<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream';
    });
    var out='%PDF-1.4\n',off=[];
    for(var k=1;k<objs.length;k++){off[k]=out.length;out+=k+' 0 obj\n'+objs[k]+'\nendobj\n'}
    var xr=out.length;out+='xref\n0 '+objs.length+'\n0000000000 65535 f \n';
    for(var k2=1;k2<objs.length;k2++)out+=('0000000000'+off[k2]).slice(-10)+' 00000 n \n';
    out+='trailer\n<< /Size '+objs.length+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF';
    var u=new Uint8Array(out.length);for(var j=0;j<out.length;j++)u[j]=out.charCodeAt(j)&255;
    return u;
  }
  function save(bytes,nome){
    var b=new Blob([bytes],{type:'application/pdf'}),u=URL.createObjectURL(b),a=document.createElement('a');
    a.href=u;a.download=nome;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(u);a.remove()},4000);
  }
  function b64bytes(s){var r=atob(s),u=new Uint8Array(r.length);for(var i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u}
  function b64of(buf){var u=new Uint8Array(buf),s='',k=0x8000;for(var i=0;i<u.length;i+=k)s+=String.fromCharCode.apply(null,u.subarray(i,i+k));return btoa(s)}
  window.OSPFatura={nifOk:nifOk,pdf:pdf,save:save,b64bytes:b64bytes,b64of:b64of};
})();

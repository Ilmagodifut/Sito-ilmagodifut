(function(){
  var DATI='/assets/album-fc27.json?v=719752d8', LAV='/assets/album-fc27-conto.js?v=719752d8';
  var $=function(i){return document.getElementById(i)}, tutti=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var f=function(n){return String(n).replace(/\B(?=(\d{3})+$)/g,'.')};
  var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  var lav=null, giro=0, pf='console', pronti=false, conti={}, chiesti={}, errore=false, aperto=null, ultimo=0;
  var stato=$('statoPrezzi'), fila0=window.ALBUM_TOP||[];

  function avvia(){
    if(lav) return; if(!window.Worker){errore=true;return}
    lav=new Worker(LAV); lav.onmessage=arrivo; lav.onerror=function(){errore=true;scriviStato();if(aperto)disegna()};
    chiediPrezzi();
  }
  function chiediPrezzi(){ giro++; ultimo=Date.now(); lav.postMessage({tipo:'prezzi',pf:pf,giro:giro,dati:new URL(DATI,location.href).href}); }
  function conta(ids,subito){
    if(!pronti) return; ids=ids.filter(function(i){return !conti[i]&&(subito||!chiesti[i])}); if(!ids.length) return;
    ids.forEach(function(i){chiesti[i]=1}); lav.postMessage({tipo:'conta',ids:ids,subito:!!subito,pf:pf,giro:giro});
  }
  var quando='';
  function arrivo(e){
    var m=e.data; if(m.giro!==giro) return;
    if(m.tipo==='errore'){ if(!pronti) errore=true; scriviStato(); if(aperto)disegna(); return }
    if(m.tipo==='pronti'){
      pronti=true; errore=false; conti={}; chiesti={}; var d=m.quando?new Date(m.quando):new Date();
      quando=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}); scriviStato();
      if(aperto) conta([aperto.id],true); inVista(); return;
    }
    if(m.tipo==='conto'){ conti[m.id]=m.g; riga(m.id); if(aperto&&aperto.id===m.id) disegna(); classifica(); }
  }
  function scriviStato(){
    stato.textContent=errore?'Non riesco a leggere i prezzi adesso: vedi quelli del 13 dicembre 2026.':pronti?'Prezzi '+(pf==='pc'?'PC':'console')+' delle '+quando+', si aggiornano da soli.':'Leggo i prezzi del momento…';
  }
  /* per ogni grado: gettoni presi in tutto fin li' */
  function somme(g){var t=0;return g.map(function(x){t+=x.t;return t})}
  function alto(g){for(var i=g.length-1;i>=0;i--)if(g[i].costo!=null)return i;return -1}
  function meglio(g){var s=somme(g),b=-1,v=1/0;g.forEach(function(x,i){if(x.costo!=null&&s[i]>0&&x.costo/s[i]<v){v=x.costo/s[i];b=i}});return b}
  function riga(id){
    var g=conti[id], i=alto(g), s=somme(g);
    tutti('.lega tr[data-id="'+id+'"]').forEach(function(r){
      r.cells[1].textContent=i<0?'—':f(g[0].costo); r.cells[2].textContent=i<0?'—':g[i].l+' · '+f(g[i].costo); r.cells[3].textContent=i<0?'—':s[i];
    });
  }
  var tb=$('topAlbum');
  function classifica(){
    if(!fila0.every(function(x){return conti[x[0]]})) return;
    var l=fila0.map(function(x){var g=conti[x[0]],b=meglio(g);return b<0?null:{id:x[0],n:x[1],l:g[b].l,c:g[b].costo,t:somme(g)[b]}}).filter(Boolean)
      .sort(function(a,b){return a.c/a.t-b.c/b.t}).slice(0,20), firma=JSON.stringify(l);
    if(tb.dataset.firma===firma) return; tb.dataset.firma=firma;
    var ap=aperto&&tb.contains(aperto.riga)?aperto.id:null; if(ap) chiudi();
    tb.textContent='';
    l.forEach(function(x){var r=el('tr');r.dataset.id=x.id;var a=el('td'),b=el('button','sq',x.n);b.type='button';b.setAttribute('aria-expanded','false');a.appendChild(b);r.appendChild(a);
      [x.l,f(x.c),x.t].forEach(function(v){r.appendChild(el('td','',v))});tb.appendChild(r)});
    if(ap){var r=tb.querySelector('tr[data-id="'+ap+'"]');if(r)apri(r)}
  }
  function chiudi(){ if(!aperto)return; aperto.pan.remove(); aperto.riga.querySelector('.sq').setAttribute('aria-expanded','false'); aperto.riga.classList.remove('su'); aperto=null }
  function apri(r){
    var stessa=aperto&&aperto.riga===r; chiudi(); if(stessa) return;
    var p=el('tr','pan'), c=el('td'); c.colSpan=4; p.appendChild(c); r.parentNode.insertBefore(p,r.nextSibling);
    r.classList.add('su'); r.querySelector('.sq').setAttribute('aria-expanded','true');
    aperto={id:r.dataset.id,riga:r,pan:p,dove:c,grado:null}; avvia(); conta([aperto.id],true); disegna();
  }
  function disegna(){
    var c=aperto.dove, g=conti[aperto.id]; c.textContent='';
    if(!g){ c.appendChild(el('p','att',errore?'Non riesco a leggere i prezzi adesso. Riprova fra qualche minuto.':'Cerco le carte più economiche…')); return }
    var s=somme(g), m=meglio(g), a=alto(g);
    if(a<0){ c.appendChild(el('p','att','Questo album non si completa dal mercato: le carte in vendita non bastano.')); return }
    var i=aperto.grado!=null&&g[aperto.grado].costo!=null?aperto.grado:(m>=0?m:a);
    var t=el('div','gradi'); t.setAttribute('role','group'); t.setAttribute('aria-label','Scegli il grado');
    g.forEach(function(x,j){
      var b=el('button','grado'+(j===i?' sel':'')); b.type='button'; b.setAttribute('aria-pressed',j===i); b.disabled=x.costo==null;
      b.appendChild(el('b','',x.l)); b.appendChild(el('span','',x.costo==null?'—':f(x.costo))); b.appendChild(el('small','',x.t?x.t+' gettoni':x.p));
      b.addEventListener('click',function(){aperto.grado=j;disegna()}); t.appendChild(b);
    });
    c.appendChild(t);
    var x=g[i], r=el('p','rias'); r.appendChild(el('strong','',x.carte.length+' carte, '+f(x.costo)+' crediti'));
    r.appendChild(document.createTextNode(s[i]?' per '+s[i]+' gettoni in tutto, contando i gradi sotto.':' per completare l\'album. A questo grado non ci sono gettoni.')); c.appendChild(r);
    var l=el('ul','carte'); x.carte.forEach(function(k){
      var li=el('li'); li.appendChild(el('b','',k[1])); var n=el('span','',k[0]); if(k[2]||k[4]) n.appendChild(el('small','',[k[2],k[4]?'olografica':''].filter(Boolean).join(' · '))); li.appendChild(n); li.appendChild(el('em','',f(k[3]))); l.appendChild(li);
    }); c.appendChild(l);
    var nome=aperto.riga.querySelector('.sq').textContent.replace(/ \(.*/,''), q=el('div','fine'), im=el('img'), tx=el('div','dice'), z=el('a','btn-primary','Prova FUTMAGO gratis');
    im.src='/assets/images/mago-futmago.webp?v=2'; im.alt=''; im.width=68; im.height=96; z.href='/futmago#installa';
    tx.appendChild(el('strong','','Vuoi completare '+nome+' con un tocco?'));
    tx.appendChild(el('p','','FUTMAGO compra queste carte al posto tuo, dentro la Web App, e salta quelle che hai già.'));
    var az=el('div','az'); az.appendChild(z); az.appendChild(el('small','','Un album al giorno è gratis, anche senza account'));
    q.appendChild(im); q.appendChild(tx); q.appendChild(az); c.appendChild(q);
  }
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('tr[data-id]'); if(b) apri(b)});
  /* si fa il conto solo di cio' che si guarda */
  var vis={};
  function inVista(){
    if(vis.convenienti) conta(fila0.map(function(x){return x[0]}));
    if(vis.lista) tutti('.lega').forEach(function(l){if(l.open&&!l.hidden&&!$('cercaAlbum').value) conta(tutti('tr[data-id]',l).map(function(r){return r.dataset.id}))});
  }
  var io=new IntersectionObserver(function(v){v.forEach(function(x){vis[x.target.id]=x.isIntersecting});if(vis.convenienti||vis.lista){avvia();inVista()}},{rootMargin:'100px'});
  io.observe($('convenienti')); io.observe($('lista'));
  tutti('.lega').forEach(function(l){l.addEventListener('toggle',inVista)});
  tutti('[data-pf]').forEach(function(b){b.addEventListener('click',function(){
    if(pf===b.dataset.pf) return; pf=b.dataset.pf; tutti('[data-pf]').forEach(function(x){x.setAttribute('aria-pressed',x===b)}); pronti=false; conti={}; chiesti={}; errore=false; scriviStato(); if(aperto)disegna(); if(lav)chiediPrezzi(); else avvia();
  })});
  setInterval(function(){if(lav&&!document.hidden&&Date.now()-ultimo>300000)chiediPrezzi()},30000);
  document.addEventListener('visibilitychange',function(){if(lav&&!document.hidden&&Date.now()-ultimo>300000)chiediPrezzi()});

  var ce=$('cercaAlbum'), pul=function(t){return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}, leghe=tutti('.lega'), prima=[], prec='';
  ce.addEventListener('input',function(){
    var q=pul(ce.value.trim()), tot=0; if(aperto&&$('lista').contains(aperto.riga)) chiudi();
    if(q&&!prec) prima=leghe.map(function(l){return l.open});
    leghe.forEach(function(l,i){
      var n=0; tutti('tr[data-id]',l).forEach(function(r){var s=!q||pul(r.cells[0].textContent).indexOf(q)>=0; r.hidden=!s; if(s)n++});
      l.hidden=!n; l.open=q?n>0:(prec?prima[i]:l.open); tot+=n;
    });
    prec=q; $('nessunAlbum').hidden=tot>0;
    if(q&&tot<=12){avvia();conta(tutti('.lega:not([hidden]) tr[data-id]:not([hidden])').map(function(r){return r.dataset.id}))}
  });
})();

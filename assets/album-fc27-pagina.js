(function(){
  var DATI='/assets/album-fc27.json?v=8b63f0f9', LAV='/assets/album-fc27-conto.js?v=8b63f0f9';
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
  function chiediPrezzi(){ giro++; ultimo=Date.now(); lav.postMessage({tipo:'prezzi',pf:pf,giro:giro,dati:new URL(DATI,location.href).href,rarita:Object.keys(TINTE).map(parseFloat)}); }
  function conta(ids,subito){
    if(!pronti) return; ids=ids.filter(function(i){return !conti[i]&&(subito||!chiesti[i])}); if(!ids.length) return;
    ids.forEach(function(i){chiesti[i]=1}); lav.postMessage({tipo:'conta',ids:ids,subito:!!subito,pf:pf,giro:giro});
  }
  var quando='';
  function arrivo(e){
    var m=e.data; if(m.tipo==='sfondi'){ RADICE=m.radice; SFONDI=m.sfondi||{}; return }
    if(m.giro!==giro) return;
    if(m.tipo==='errore'){ if(!pronti) errore=true; scriviStato(); if(aperto)disegna(); return }
    if(m.tipo==='pronti'){
      pronti=true; errore=false; conti={}; chiesti={}; var d=m.quando?new Date(m.quando):new Date();
      quando=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}); scriviStato();
      if(aperto) conta([aperto.id],true); inVista(); return;
    }
    if(m.tipo==='conto'){ conti[m.id]=m.g; riga(m.id); if(aperto&&aperto.id===m.id) disegna(); classifica(); }
  }
  function scriviStato(){
    stato.textContent=errore?'Non riesco a leggere i prezzi adesso: vedi quelli del 27 dicembre 2026.':pronti?'Prezzi '+(pf==='pc'?'PC':'console')+' delle '+quando+', si aggiornano da soli.':'Leggo i prezzi del momento…';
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
  /* La carta: sfondo della rarita' nostro, volto bandiera lega e stemma dal sito pubblico di EA, senza dire da dove si arriva. */
  var EA='https://www.ea.com/ea-sports-fc/ultimate-team/web-app/content/27A3C9F1-6B2E-4D7A-8C1F-2E9B5A4D6C7E/2027/fut/items/images/mobile/', TINTE={"0_1":"#3e281c","0_2":"#1e252a","0_3":"#2d2410","3_1":"#d98b68","3_2":"#e0e0e0","3_3":"#f6db7b","8_0":"#fffaf3","19_0":"#f7e39c","22_0":"#fff3cf","31_0":"#ffffff","33_0":"#ffd781","42_0":"#ffffff","43_0":"#ffffff","46_0":"#ffffff","50_0":"#ffffff","51_0":"#fcfcf7","54_0":"#d3f7ff","57_0":"#e1ff85","58_0":"#f2f2f2","62_0":"#fcfcf7","71_0":"#ffffff","79_0":"#ffffff","86_0":"#ffffff","87_0":"#fff6dd","90_0":"#fcfcf7","103_0":"#ffe9ca","105_0":"#ffffff","114_0":"#ffffff","150_0":"#fffdd8","151_0":"#fff1d7","177_0":"#f3f3f3"}, vista='carte', RADICE='', SFONDI={};
  function foto(p,c,alt,w){var i=el('img',c);i.referrerPolicy='no-referrer';i.loading='lazy';i.decoding='async';i.alt=alt;i.width=i.height=w;i.onerror=function(){i.style.visibility='hidden'};i.src=EA+p+'.png';return i}
  function carta(k){
    var o=k[1], l=o<65?1:o<75?2:3, q=k[9]+'_0', n=null; if(!TINTE[q]) q=k[9]+'_'+l; if(!TINTE[q]){ n=SFONDI[k[9]]; q='0_'+l }
    var t=n?n[1]:TINTE[q]||'#fff', scuro=parseInt(t.slice(1,3),16)>128, d=el('div','fut'); d.title=k[0]; d.style.color=t; d.style.backgroundImage='url('+(n?RADICE+n[0]:'/assets/carte/'+q+'.webp')+')';
    if(k[4]){var h=el('div','olo'); h.style.animationDelay=(-Math.random()*5).toFixed(2)+'s'; d.appendChild(h)}
    d.appendChild(foto('portraits/'+(k[5]&0xffffff),'volto','',160));
    var v=el('div','val'); v.appendChild(el('b','',o)); v.appendChild(el('i','',k[2])); d.appendChild(v); d.appendChild(el('span','nom',k[10]||k[0]));
    var b=el('div','ico'), m=scuro?'dark/':'light/'; b.appendChild(foto('flags/light/'+k[6],'ban','',40)); b.appendChild(foto('leagues/'+m+k[7],'','',40)); b.appendChild(foto('clubs/'+m+k[8],'','',40)); d.appendChild(b); return d;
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
    var vm=el('div','pf vista'); vm.setAttribute('role','group'); vm.setAttribute('aria-label','Come vedere i giocatori');
    [['carte','Carte'],['elenco','Elenco']].forEach(function(o){var b=el('button','',o[1]);b.type='button';b.setAttribute('aria-pressed',vista===o[0]);b.addEventListener('click',function(){vista=o[0];disegna()});vm.appendChild(b)}); c.appendChild(vm);
    var l=el('ul',vista==='carte'?'rosa':'carte'); x.carte.forEach(function(k){
      var li=el('li'); if(vista==='carte'){ li.appendChild(carta(k)); var pz=el('em','',f(k[3])); li.appendChild(pz); if(k[4]) li.appendChild(el('small','tolo','Olografica')); l.appendChild(li); return }
      li.appendChild(el('b','',k[1])); var n=el('span','',k[0]); if(k[2]||k[4]) n.appendChild(el('small','',[k[2],k[4]?'olografica':''].filter(Boolean).join(' · '))); li.appendChild(n); li.appendChild(el('em','',f(k[3]))); l.appendChild(li);
    }); c.appendChild(l);
    var nome=aperto.riga.querySelector('.sq').textContent.replace(/ \(.*/,''), q=el('div','fine'), im=el('img'), tx=el('div','dice'), z=el('a','btn-primary','Prova FUTMAGO gratis');
    im.src='/assets/images/mago-futmago.webp?v=2'; im.alt=''; im.width=68; im.height=96; z.href='/futmago#installa';
    tx.appendChild(el('strong','','Vuoi completare '+nome+' con un tocco?'));
    tx.appendChild(el('p','','FUTMAGO compra queste carte al posto tuo, dentro la Web App, e salta quelle che hai già.'));
    var az=el('div','az'); az.appendChild(z);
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

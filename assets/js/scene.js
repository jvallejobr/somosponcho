(function(){
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(quieto||!('IntersectionObserver' in window))return;

  // Agenda: cada casilla pasa de consulta (1) a respuesta (2) y cita (3).
  var agenda=document.getElementById('agenda'),pasos=document.querySelectorAll('.pasos li');
  var celdas=[].slice.call(agenda.querySelectorAll('i[class]'));
  celdas.forEach(function(c,i){c.orden=((i*29)%celdas.length)/celdas.length;});
  agenda.classList.add('vivo');
  var pedido=false;
  function pintar(){
    pedido=false;
    var eje=innerHeight*(innerWidth>860?.75:.85);
    var av=[].map.call(pasos,function(p){
      var r=p.getBoundingClientRect();
      return Math.max(0,Math.min(1,(eje-r.top)/(r.height*.55)));
    });
    celdas.forEach(function(c){
      var s=0;
      av.forEach(function(a){if(a>c.orden)s++;});
      if(c.dataset.s!==String(s))c.dataset.s=s;
    });
  }
  function pedir(){if(!pedido){pedido=true;requestAnimationFrame(pintar);}}
  addEventListener('scroll',pedir,{passive:true});
  addEventListener('resize',pedir);
  pintar();

  // Chat de ejemplo: se reproduce una vez al verse; el botón lo repite.
  var chat=document.getElementById('chat'),boton=document.getElementById('repetir'),relojes=[];
  function correr(){
    relojes.forEach(clearTimeout);relojes=[];
    [].forEach.call(chat.children,function(li,i){
      li.classList.remove('ver');
      relojes.push(setTimeout(function(){li.classList.add('ver');},350+i*1100));
    });
  }
  chat.classList.add('vivo');
  boton.hidden=false;
  boton.addEventListener('click',correr);
  new IntersectionObserver(function(e,o){
    if(e[0].isIntersecting){o.disconnect();correr();}
  },{threshold:.3}).observe(chat);
})();

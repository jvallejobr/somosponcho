(function(){
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(quieto)return;

  // Agenda: cada casilla pasa de consulta (1) a respuesta (2) y cita (3).
  var agenda=document.getElementById('agenda'),pasos=document.querySelectorAll('.pasos li');
  var celdas=[].slice.call(agenda.querySelectorAll('i[class]'));
  celdas.forEach(function(c,i){c.orden=((i*29)%celdas.length)/celdas.length;});
  agenda.classList.add('vivo');
  // Chat: cada mensaje aparece al bajar y se va al subir.
  var chat=document.getElementById('chat'),mensajes=[].slice.call(chat.children);
  chat.classList.add('vivo');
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
    var base=chat.getBoundingClientRect().top-chat.offsetTop,linea=innerHeight*.8;
    mensajes.forEach(function(li){li.classList.toggle('ver',base+li.offsetTop<linea);});
  }
  function pedir(){if(!pedido){pedido=true;requestAnimationFrame(pintar);}}
  addEventListener('scroll',pedir,{passive:true});
  addEventListener('resize',pedir);
  pintar();

  // Preguntas: se abren y cierran con altura animada; abrir una cierra la otra.
  var lista=[].slice.call(document.querySelectorAll('.faq details'));
  function mover(d,abrir){
    var desde=d.offsetHeight,p=d.querySelector('p');
    if(d.anim)d.anim.cancel();
    d.classList.toggle('cierra',!abrir);
    if(abrir)d.open=true;
    var borde=d.offsetHeight-d.clientHeight;
    var hasta=abrir?d.scrollHeight+borde:d.querySelector('summary').offsetHeight+borde;
    d.anim=d.animate({height:[desde+'px',hasta+'px']},{duration:abrir?480:320,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
    if(abrir)p.animate({opacity:[0,1],transform:['translateY(-14px)','none']},{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});
    else p.animate({opacity:[1,0]},{duration:200,fill:'none'});
    d.anim.onfinish=function(){
      if(!abrir){d.open=false;d.classList.remove('cierra');}
      d.anim.cancel();d.anim=null;
    };
  }
  lista.forEach(function(d){
    d.querySelector('summary').addEventListener('click',function(e){
      e.preventDefault();
      var abrir=!d.open||d.classList.contains('cierra');
      if(abrir)lista.forEach(function(o){if(o!==d&&o.open&&!o.classList.contains('cierra'))mover(o,false);});
      mover(d,abrir);
    });
  });
})();

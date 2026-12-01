// Franja tejida: avanza sin fin. Bajar la lleva a la derecha, subir a la
// izquierda, y el scroll la acelera. Con movimiento reducido queda quieta.
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  var cintas=[],ultimo=scrollY,dir=1,vel=0,x=0,antes=0,activo=false,DERIVA=26; // px por segundo
  function cuadro(t){
    var dt=Math.min(.05,(t-antes)/1000||0);antes=t;
    var y=scrollY,d=y-ultimo;ultimo=y;
    if(Math.abs(d)>1)dir=d>0?1:-1;
    x+=d*.5;
    vel+=(dir*DERIVA-vel)*Math.min(1,dt*3); // cambia de sentido con suavidad
    x+=vel*dt;
    var alguna=false;
    cintas.forEach(function(c){
      if(!c.visible)return;
      alguna=true;
      var m=((x%c.paso)+c.paso)%c.paso;
      c.hilo.style.transform='translate3d('+(m-c.paso).toFixed(2)+'px,0,0)';
    });
    if(alguna)requestAnimationFrame(cuadro);else activo=false;
  }
  function arrancar(){if(!activo){activo=true;antes=performance.now();ultimo=scrollY;requestAnimationFrame(cuadro);}}
  function medir(c){c.paso=c.el.clientHeight*320/168;c.hilo.style.width=Math.ceil(c.el.clientWidth+c.paso)+'px';}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){cintas.forEach(function(c){if(c.el===e.target)c.visible=e.isIntersecting;});});
    if(cintas.some(function(c){return c.visible;}))arrancar();
  });
  [].forEach.call(document.querySelectorAll('.tejido'),function(el){
    var hilo=document.createElement('div');hilo.className='hilo';
    el.appendChild(hilo);el.classList.add('corre');
    var c={el:el,hilo:hilo,visible:false};
    medir(c);cintas.push(c);io.observe(el);
  });
  addEventListener('resize',function(){cintas.forEach(medir);});
})();

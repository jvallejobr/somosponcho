// Franja tejida: avanza sin fin. Bajar la lleva a la derecha, subir a la
// izquierda, y el scroll la acelera. Con movimiento reducido queda quieta.
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  var cintas=[],ultimo=scrollY,dir=1,vel=0,acel=0,ritmo=0,x=0,antes=0,activo=false,DERIVA=26; // px por segundo
  // Todo se amortigua: el empuje del scroll y el cambio de sentido llegan de a poco, nunca de golpe,
  // y la velocidad se asienta como un resorte, con un rebote chico.
  function cuadro(t){
    var dt=Math.min(.05,(t-antes)/1000||0);antes=t;
    var y=scrollY,d=y-ultimo;ultimo=y;
    if(Math.abs(d)>1)dir=d>0?1:-1;
    var instante=dt?Math.max(-1500,Math.min(1500,d/dt)):0;
    ritmo+=(instante-ritmo)*(1-Math.exp(-dt*5));      // velocidad del scroll, suavizada
    var meta=dir*DERIVA+ritmo*.35;
    acel+=(6*(meta-vel)-2.6*acel)*dt;                  // resorte: la sigue con inercia y un leve rebote
    vel+=acel*dt;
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

  // Portada: la franja asoma al pie de la pantalla (45% de su alto) hasta llegar a su lugar.
  // La transición entre "al pie" y "en su lugar" sigue una curva suave, sin frenazo.
  var banda=document.querySelector('.hero>.tejido');
  if(banda){
    // El lugar que le toca sigue una curva suave (0 lejos, recta cerca, parábola en el medio).
    // En la curva, la franja siente la inercia del giro y rebota un poco; fija o suelta, no se mueve.
    var dB=0,eB=0,vB=0,tB=0,yB=scrollY,velB=0,vivaB=false,SUAVE=150;
    var lugar=function(){
      var t0=banda.getBoundingClientRect().top-dB,asoma=banda.offsetHeight*.45;
      var g=t0-(innerHeight-asoma);
      return {m:-(g<=-SUAVE?0:g>=SUAVE?g:(g+SUAVE)*(g+SUAVE)/(4*SUAVE)),curva:Math.abs(g)<SUAVE?-1/(2*SUAVE):0};
    };
    var paso=function(t){
      var dt=Math.min(.032,(t-tB)/1000||0);tB=t;
      var y=scrollY,d=y-yB;yB=y;
      velB+=((dt?d/dt:0)-velB)*Math.min(1,dt*16);
      var l=lugar();
      vB+=(-70*eB-6.5*vB-.3*l.curva*Math.min(velB*velB,1.44e6))*dt;
      eB+=vB*dt;
      dB=l.m+eB;
      banda.style.transform='translate3d(0,'+dB.toFixed(1)+'px,0)';
      if(d===0&&Math.abs(velB)<5&&Math.abs(eB)<.05&&Math.abs(vB)<.5){eB=0;vB=0;vivaB=false;return;}
      requestAnimationFrame(paso);
    };
    var moverB=function(){if(!vivaB){vivaB=true;tB=performance.now();yB=scrollY;requestAnimationFrame(paso);}};
    addEventListener('scroll',moverB,{passive:true});
    addEventListener('resize',moverB);
    dB=lugar().m;banda.style.transform='translate3d(0,'+dB.toFixed(1)+'px,0)';
  }
})();

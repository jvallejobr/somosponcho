(function(){
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(quieto)return;

  // Cuenta de la portada: ruedas tipo cuentakilómetros, siempre con las mismas cifras (001, 00300).
  // Cada cifra gira de una sola vez a la siguiente, con frenado suave; al llegar a 100 espera 2 s y vuelve a empezar.
  var calc=document.querySelector('.calc');
  if(calc){
    var cifras=[].slice.call(calc.querySelectorAll('[data-x]')).map(function(b){
      var ceros=+(b.dataset.ceros||0),ruedas=[],odo=document.createElement('span');
      odo.className='odo';
      [100,10,1].forEach(function(l){
        var r=document.createElement('span'),tira=document.createElement('span'),a=document.createElement('i'),z=document.createElement('i');
        r.className='rueda';a.textContent=z.textContent='0';
        tira.appendChild(a);tira.appendChild(z);r.appendChild(tira);odo.appendChild(r);
        ruedas.push({lugar:l,tira:tira,a:a,b:z});
      });
      for(var c=0;c<ceros;c++){var cero=document.createElement('span');cero.textContent='0';odo.appendChild(cero);}
      b.textContent='';b.appendChild(odo);
      return {x:+b.dataset.x,ruedas:ruedas};
    });
    function suave(e){return 1-Math.pow(1-e,4);}
    // Todas las ruedas con el ancho de la cifra más ancha, para que nada se mueva de lugar.
    function medir(){
      var m=document.createElement('span'),ancho=0;
      m.style.cssText='position:absolute;visibility:hidden;white-space:nowrap';
      calc.appendChild(m);
      for(var d=0;d<10;d++){m.textContent=d;ancho=Math.max(ancho,m.getBoundingClientRect().width);}
      calc.removeChild(m);
      var fs=parseFloat(getComputedStyle(calc).fontSize);
      calc.style.setProperty('--cifra',(ancho/fs)+'em');
    }
    medir();
    if(document.fonts)document.fonts.ready.then(medir);
    function girar(k,antes,e){
      cifras.forEach(function(c){
        c.ruedas.forEach(function(r){
          var d0=String(Math.floor(antes*c.x/r.lugar)%10),d1=String(Math.floor(k*c.x/r.lugar)%10);
          if(r.a.textContent!==d0)r.a.textContent=d0;
          if(r.b.textContent!==d1)r.b.textContent=d1;
          r.tira.style.transform='translateY('+(d0===d1?0:-e*1.05)+'em)';
        });
      });
    }
    var PASO=1250,GIRO=900,PAUSA=2000,vuelta=100*PASO;
    // La primera vuelta arranca en 090 para que el resultado se vea enseguida; después sigue de 000 a 100.
    var INICIO=90;
    girar(INICIO,INICIO,0);
    var corre=false,t0=null,arranque=0;
    function paso(t){
      if(!corre)return;
      if(t<arranque){requestAnimationFrame(paso);return;}
      var tt=(t-t0)%(vuelta+PAUSA);
      if(tt>=vuelta)girar(100,100,0);
      else{var n=Math.floor(tt/PASO);girar(n+1,n,suave(Math.min(1,(tt-n*PASO)/GIRO)));}
      requestAnimationFrame(paso);
    }
    function seguir(si){
      if(si&&!corre){corre=true;if(t0===null){arranque=performance.now()+400;t0=arranque-INICIO*PASO;}requestAnimationFrame(paso);}
      if(!si)corre=false;
    }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){seguir(es[0].isIntersecting);},{threshold:.6}).observe(calc);
    }else seguir(true);
  }

  // Agenda: cada casilla pasa de consulta (1) a respuesta (2) y cita (3).
  var agenda=document.getElementById('agenda'),pasos=document.querySelectorAll('.pasos li');
  var celdas=[].slice.call(agenda.querySelectorAll('i[class]')),suma=document.getElementById('suma');
  celdas.forEach(function(c,i){c.orden=((i*29)%celdas.length)/celdas.length;});
  agenda.classList.add('vivo');
  // La agenda se fija mientras pasan los pasos y se suelta al final, con curvas suaves en las dos puntas
  // (en vez del sticky del navegador, que frena en seco).
  var lienzo=agenda.closest('.lienzo'),escena=lienzo.parentElement,dL=0,eL=0,vL=0,tL=0,yL=scrollY,velL=0,vivaL=false,SUAVE=130;
  lienzo.classList.add('mueve');
  function q(g){return g<=-SUAVE?0:g>=SUAVE?g:(g+SUAVE)*(g+SUAVE)/(4*SUAVE);} // rampa con puntas suaves
  function q2(g){return Math.abs(g)<SUAVE?1/(2*SUAVE):0;}
  function metaL(){
    var t0=lienzo.getBoundingClientRect().top-dL,alto=lienzo.offsetHeight;
    var fijo=innerWidth<=860?innerHeight*.14:Math.max(0,(innerHeight-alto)/2);
    var v=fijo-t0,M=Math.max(0,escena.getBoundingClientRect().bottom-(t0+alto));
    return {m:q(v)-q(v-M),curva:q2(v)-q2(v-M)};
  }
  // Al fijarse y al soltarse siente la inercia del giro y rebota un poquito; mientras está fija no se mueve.
  function resorteL(t){
    var dt=Math.min(.032,(t-tL)/1000||0);tL=t;
    var y=scrollY,d=y-yL;yL=y;
    velL+=((dt?d/dt:0)-velL)*Math.min(1,dt*16);
    var l=metaL();
    vL+=(-70*eL-6.5*vL-.3*l.curva*Math.min(velL*velL,1.44e6))*dt;
    eL+=vL*dt;
    dL=l.m+eL;
    lienzo.style.transform='translate3d(0,'+dL.toFixed(1)+'px,0)';
    if(d===0&&Math.abs(velL)<5&&Math.abs(eL)<.05&&Math.abs(vL)<.5){eL=0;vL=0;vivaL=false;return;}
    requestAnimationFrame(resorteL);
  }
  function ubicar(){if(!vivaL){vivaL=true;tL=performance.now();yL=scrollY;requestAnimationFrame(resorteL);}}
  // El contador llega a su número con inercia, no de a saltos.
  var mostrado=0,objetivo=0,contando=false,tc=0;
  function contar(t){
    var dt=Math.min(.05,(t-tc)/1000||0);tc=t;
    mostrado+=(objetivo-mostrado)*(1-Math.exp(-dt*5));
    if(Math.abs(objetivo-mostrado)<.4)mostrado=objetivo;
    var txt=String(Math.round(mostrado));
    if(suma.textContent!==txt)suma.textContent=txt;
    if(mostrado!==objetivo)requestAnimationFrame(contar);else contando=false;
  }
  // Chat: cada mensaje aparece al bajar y se va al subir.
  var chat=document.getElementById('chat'),mensajes=[].slice.call(chat.children);
  chat.classList.add('vivo');
  var pedido=false;
  function pintar(){
    pedido=false;
    var eje=innerHeight*.75;
    var av=[].map.call(pasos,function(p){
      var r=p.getBoundingClientRect();
      return Math.max(0,Math.min(1,(eje-r.top)/(r.height*.55)));
    });
    var total=0;
    celdas.forEach(function(c){
      var s=0;
      av.forEach(function(a){if(a>c.orden)s++;});
      total+=s;
      if(c.dataset.s!==String(s))c.dataset.s=s;
    });
    objetivo=Math.round(100*total/(3*celdas.length));
    if(!contando&&mostrado!==objetivo){contando=true;tc=performance.now();requestAnimationFrame(contar);}
    ubicar();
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

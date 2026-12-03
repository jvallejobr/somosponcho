// Formulario con dos salidas: si la clínica califica, va a la agenda; si no, recibe la guía.
// Por ahora el único filtro es la inversión: califica quien puede poner 500 USD por mes o más en anuncios.
// Las otras respuestas se guardan en el CRM para preparar la llamada.
(function(){
  var form=document.getElementById('form');
  if(!form)return;
  var NOMBRES={ticket:'tratamiento más rentable',inversion:'inversión en anuncios',capacidad:'pacientes por semana',sedes:'sedes',decision:'quién decide',nombre:'nombre',clinica:'clínica',especialidad:'especialidad',ciudad:'ciudad',whatsapp:'WhatsApp',email:'email'};
  var CALIFICA={
    inversion:['500 a 1.500','más de 1.500']
  };
  var error=document.getElementById('error'),faltan=document.getElementById('faltan');

  form.addEventListener('change',function(){if(!error.hidden)revisar();});
  function revisar(){
    var datos=new FormData(form),falta=[];
    Object.keys(NOMBRES).forEach(function(k){
      var v=(datos.get(k)||'').toString().trim();
      var campo=form.elements[k];
      var malo=!v||(k==='email'&&!/^\S+@\S+\.\S+$/.test(v))||(k==='whatsapp'&&v.replace(/\D/g,'').length<8);
      if(malo)falta.push(NOMBRES[k]);
      if(campo&&campo.setAttribute&&!campo.length)campo.setAttribute('aria-invalid',malo?'true':'false');
    });
    error.hidden=!falta.length;
    faltan.textContent=falta.join(', ');
    return falta.length?null:datos;
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var datos=revisar();
    if(!datos){error.scrollIntoView({block:'center',behavior:'smooth'});return;}
    var califica=Object.keys(CALIFICA).every(function(k){return CALIFICA[k].indexOf(datos.get(k))>-1;});
    datos.append('resultado',califica?'califica':'guía');
    datos.append('pagina',location.href);
    if(window.PONCHO_FORM){
      // Envía a la planilla (Google Apps Script). no-cors: no hace falta leer la respuesta.
      try{fetch(window.PONCHO_FORM,{method:'POST',mode:'no-cors',body:new URLSearchParams(datos)});}catch(err){}
    }
    form.hidden=true;
    var intro=document.querySelector('.aplicar-intro');if(intro)intro.hidden=true;
    var salida=document.getElementById(califica?'si':'no');
    if(califica){
      document.getElementById('aviso-decide').hidden=datos.get('decision')!=='otra persona';
      // Abre la agenda (Cal.com) con nombre, email y datos de la clínica ya completos.
      var agendar=document.getElementById('agendar');
      try{
        var url=new URL(agendar.href);
        url.searchParams.set('name',datos.get('nombre'));
        url.searchParams.set('email',datos.get('email'));
        url.searchParams.set('notes',datos.get('clinica')+' ('+datos.get('especialidad')+', '+datos.get('ciudad')+'). WhatsApp: '+datos.get('whatsapp'));
        agendar.href=url.toString();
      }catch(err){}
    }
    salida.hidden=false;
    salida.focus({preventScroll:true});
    window.scrollTo({top:salida.getBoundingClientRect().top+scrollY-120,behavior:'smooth'});
  });
})();

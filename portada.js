'use strict';
const variedades = [
  {nombre:'Original', tipo:'Semicurado', tono:'#fab64c', barra:'#2c4131',
   texto:'Anacardos ecológicos, sal y fermentos. Un bocado suave que se deshace en la boca.',
   foto:'Una pieza de Original abierta sobre una tabla de madera', slug:'semicurado-de-anacardos-original'},
  {nombre:'Ahumado', tipo:'Semicurado', tono:'#f79c69', barra:'#493126',
   texto:'El humo del horno de leña le da su aroma intenso y su corteza tostada.',
   foto:'Dos cortes de Ahumado con la corteza tostada', slug:'semicurado-de-anacardos-ahumado'},
  {nombre:'Pimentón', tipo:'Tierno', tono:'#ff8055', barra:'#532b25',
   texto:'Pimentón dulce por fuera y ahumado por dentro. Para untar en pan recién tostado.',
   foto:'Tierno de pimentón en una tabla con frutas y pan', slug:'tierno-de-anacardos-pimenton'},
  {nombre:'Provenzales', tipo:'Tierno', tono:'#c0cf77', barra:'#394a29',
   texto:'El frescor de las hierbas provenzales en cada corte. Suave y aromático.',
   foto:'Tierno con hierbas provenzales y unas rebanadas sobre una tabla', slug:'tierno-de-anacardos-provenzales'}
];
const uno = s => document.querySelector(s);
const todos = s => [...document.querySelectorAll(s)];
const raiz=document.documentElement;
const visor=uno('.visor'), intro=uno('.inicio'), panel=uno('#menu');
const botonMenu=uno('.abrir'), pausa=uno('#pausa'), ficha=uno('.informacion');
const fotos=todos('.producto'), barra=uno('.tiempo span'), enlace=uno('.enlace');
const reducir=matchMedia('(prefers-reduced-motion: reduce)');
const movil=matchMedia('(max-aspect-ratio:10/11),(max-width:680px) and (orientation:portrait)');
const plano=uno('.fotografia');
const texto=uno('#titular');
const curva='cubic-bezier(.72,0,.19,1)';
const suave='cubic-bezier(.18,.88,.25,1)';
const tope=n=>Math.max(0,Math.min(1,n));
let listo=false,indice=0,ocupado=false,detenido=reducir.matches;
let tiempo=0,ultimo=0,ciclo=0,flujo=null;
const intervalo=7800;
const animar=(el,frames,duracion,delay=0,easing=curva)=>el.animate(frames,{duration:duracion,delay,easing,fill:'backwards'});

// Las tres capas comparten las mismas coordenadas y recortan las letras junto al fondo.
for(const capa of todos('.plano'))capa.append(texto.content.cloneNode(true));
function ajustar(){
  const caja=uno('.titular');
  const largo=caja.clientWidth;
  const alto=Math.min(largo*.121,innerHeight*(movil.matches ? .127 : .184));
  const lineas=todos('.linea>div');
  for(const z of todos('.titular')) z.style.fontSize=alto+'px';
  const anchos=[lineas[0].offsetWidth,lineas[1].offsetWidth];
  lineas.forEach((fila,j)=>{
    const escala=largo*(j%2?1:.779)/(anchos[j%2]||1);
    fila.style.transform='scaleX('+escala+')';
  });
}
ajustar();
new ResizeObserver(ajustar).observe(visor);
document.fonts.ready.then(ajustar);
function rotular(n){
  const item=variedades[n];
  ficha.querySelector('.tipo').textContent=item.tipo+' de anacardos';
  ficha.querySelector('h2').textContent=item.nombre;
  ficha.querySelector('p').textContent=item.texto;
  enlace.href='https://quevana.es/producto/'+item.slug+'/';
  enlace.setAttribute('aria-label','Ver '+item.nombre+' en la tienda de Quevana');
  uno('#actual').textContent=String(n+1).padStart(2,'0');
  raiz.style.setProperty('--nombre',n===3?'4.32vw':'5.35vw');
  raiz.style.setProperty('--nom-m',n===3?'9.5vw':'11.8vw');
  plano.setAttribute('data-producto',item.nombre);
}
function pausaVisual(){
  pausa.setAttribute('aria-label',detenido?'Reproducir carrusel':'Pausar carrusel');
  raiz.classList.toggle('detenido',detenido);
}
function reloj(ahora){
  if(ultimo && !detenido && !ocupado && !panel.open && !document.hidden)
    tiempo+=Math.min(ahora-ultimo,120);
  ultimo=ahora;
  barra.style.transform='scaleX('+Math.min(1,tiempo/intervalo)+')';
  if(tiempo>=intervalo && !detenido && !panel.open && !ocupado)cambiar(1,false);
  if(!detenido && !document.hidden && !panel.open)ciclo=requestAnimationFrame(reloj);
}
function reanudar(){
  cancelAnimationFrame(ciclo);
  ultimo=0;
  if(listo)reloj(performance.now());
}
function terminar(){
  if(listo)return;
  listo=true;
  raiz.classList.remove('presentacion');
  intro.remove();
  uno('main').inert=false;
  pausaVisual();
  reanudar();
}
function desplegar(){
  if(reducir.matches || listo)return terminar();
  const izq=uno('.campo'), der=uno('.lateral');
  const finalA=getComputedStyle(izq).clipPath, finalB=getComputedStyle(der).clipPath;
  const cantidad=movil.matches?7:5;
  const puntos=cantidad===7
    ?['0% 0%','0% 0%','0% 28%','0% 42%','0% 64%','0% 60%','0% 100%','0% 100%']
    :['0% 0%','0% 0%','0% 34%','0% 100%','0% 100%'];
  const b0=cantidad===7
    ?['0% 0%','100% 0%','100% 100%','0% 100%','0% 60%','0% 54%','0% 28%']
    :['0% 0%','100% 0%','100% 100%','0% 100%','0% 34%'];
  const poligono=p=>'polygon('+p.join(',')+')';
  // La lámina ámbar deja pasar primero el fondo verde y después la fotografía.
  animar(izq,[{clipPath:poligono(puntos)},{clipPath:finalA}],890,0);
  animar(der,[{clipPath:poligono(b0)},{clipPath:finalB}],1220,44);
  animar(uno('.barra'),[{transform:'translateX(-150%)'},{transform:'none'}],630,275,suave);
  animar(fotos[0],[{transform:'scale(1.17)'},{transform:'scale(1.028)'}],1200,155,suave);
  todos('.linea').forEach((fila,j)=>{
    animar(fila,[{clipPath:'inset(48% 0 52% 0)'},{clipPath:'inset(0 0 0 0)'}],660,612+j%2*78,suave);
  });
  [uno('.cuenta'),uno('.controles'),uno('.sello'),uno('.ficha')].forEach((el,j)=>{
    animar(el,[{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],615,610+j*61,suave);
  });
  intro.style.display='none';
  setTimeout(terminar,1340);
}
function entrada(){
  rotular(0);
  if(reducir.matches)return terminar();
  uno('main').inert=true;
  const carga=uno('.tinta'), cifra=uno('#porcentaje'), banda=uno('.avance');
  const inicio=performance.now();
  let disponibles=0;
  const recursos=[...fotos.map(img=>img.decode()),document.fonts.ready];
  recursos.forEach(p=>p.then(()=>disponibles++,()=>disponibles++));
  animar(banda,[{opacity:0},{opacity:1}],410,0,'ease-out');
  let avance=0;
  function pintar(ahora){
    if(listo)return;
    const t=ahora-inicio;
    const maximo=t>3700?1:.74+.26*disponibles/recursos.length;
    const progreso=tope((t-420)/1760);
    avance=Math.min(maximo,progreso*progreso*(3-2*progreso),avance+.048);
    const y=100*(1-avance),f=12*Math.sin(avance*Math.PI);
    const puntos=[0,24,58,75,100].map((x,i)=>{
      const h=y+f*Math.sin(avance*6.28+i*2.35);
      return x+'% '+h.toFixed(2)+'%';
    });
    carga.style.clipPath='polygon('+puntos.join(',')+',100% 100%,0% 100%)';
    cifra.textContent=Math.floor(avance*100)+'%';
    if(avance<1){flujo=requestAnimationFrame(pintar);return}
    const salida=animar(banda,[{clipPath:'inset(0 0)'},{clipPath:'inset(50% 0)'}],470,125);
    salida.onfinish=desplegar;
  }
  flujo=requestAnimationFrame(pintar);
}
function cambiar(sentido,manual=true){
  if(!listo || ocupado || panel.open)return;
  const ant=fotos[indice];
  indice=(indice+sentido+variedades.length)%variedades.length;
  const nuevo=fotos[indice], item=variedades[indice];
  tiempo=0;barra.style.transform='scaleX(0)';
  raiz.style.setProperty('--tono',item.tono);
  raiz.style.setProperty('--sombra',item.barra);
  function actualizar(){
    rotular(indice);
    if(manual)uno('#anuncio').textContent=item.nombre+', '+(indice+1)+' de '+fotos.length+'. '+item.foto+'.';
  }
  if(reducir.matches){
    ant.classList.remove('activo');nuevo.classList.add('activo');actualizar();return;
  }
  ocupado=true;
  const ini=sentido>0?'polygon(100% 0,100% 0,100% 100%,100% 100%)':'polygon(0 0,0 0,0 100%,0 100%)';
  const medio=sentido>0?'polygon(21% 0,100% 0,100% 100%,68% 100%)':'polygon(0 0,43% 0,88% 100%,0 100%)';
  nuevo.style.zIndex='2';nuevo.classList.add('activo');
  const paso=animar(nuevo,[{clipPath:ini,transform:'scale(1.17)'},{clipPath:medio,offset:.49},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',transform:'scale(1.036)'}],915);
  animar(ficha,[{opacity:1,translate:'none'},{opacity:0,translate:'0 -18px'}],205,0,'ease-in').onfinish=()=>{
    actualizar();
    animar(ficha,[{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'}],540,0,suave);
  };
  paso.onfinish=()=>{
    ant.classList.remove('activo');nuevo.style.zIndex='';
    ocupado=false;
  };
}
uno('#siguiente').onclick=()=>cambiar(1);
uno('#anterior').onclick=()=>cambiar(-1);
pausa.onclick=()=>{detenido=!detenido;pausaVisual();reanudar()};
document.addEventListener('visibilitychange',reanudar);
document.addEventListener('keydown',e=>{
  if(panel.open || e.altKey || e.ctrlKey || e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();cambiar(e.key==='ArrowRight'?1:-1)}
});
let origen;
visor.addEventListener('pointerdown',e=>{
  if(e.target.closest('a,button')||!e.isPrimary||e.button!==0)return;
  origen=[e.clientX,e.clientY];
  visor.setPointerCapture(e.pointerId);
});
visor.addEventListener('pointercancel',()=>origen=null);
visor.addEventListener('pointerup',e=>{
  if(!origen || !e.isPrimary)return;
  const dx=e.clientX-origen[0],dy=e.clientY-origen[1];origen=null;
  if(Math.abs(dx)>40 && Math.abs(dx)>1.25*Math.abs(dy))cambiar(dx<0?1:-1);
});
// Se mantiene la misma diapositiva durante la navegación.
const opcionesMenu=todos('#menu nav a');
const muestras=todos('#menu .menu-foto img');
const cerrar=uno('#menu .cabeza button');
const posicion=uno('#indice-menu');
function destacarOpcion(i){
  opcionesMenu.forEach((opcion,n)=>opcion.classList.toggle('actual',n===i));
  muestras.forEach((foto,n)=>foto.classList.toggle('actual',n===i));
  posicion.textContent=String(i+1).padStart(2,'0');
}
opcionesMenu.forEach((opcion,i)=>{
  opcion.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')destacarOpcion(i)});
  opcion.addEventListener('focus',()=>destacarOpcion(i));
});
botonMenu.onclick=()=>{
  if(panel.open)return;
  destacarOpcion(0);
  panel.showModal();
  botonMenu.setAttribute('aria-expanded','true');
  panel.scrollTop=0;
  reanudar();
};
function cerrarMenu(){
  if(!panel.open||panel.classList.contains('cerrando'))return;
  if(reducir.matches)return panel.close();
  // Una segunda pulsación durante la apertura invierte la cortina desde su posición actual.
  const entrada=panel.getAnimations().find(a=>a.animationName==='abrir-panel'&&a.playState==='running');
  if(entrada){
    if(entrada.playbackRate<0)return;
    entrada.reverse();
    entrada.finished.then(()=>{if(panel.open)panel.close()},()=>{if(panel.open)panel.close()});
    return;
  }
  panel.classList.add('cerrando');
  const salida=panel.getAnimations().find(a=>a.animationName==='cerrar-panel');
  if(!salida)return panel.close();
  const terminar=()=>{if(panel.open)panel.close()};
  salida.finished.then(terminar,terminar);
}
cerrar.onclick=cerrarMenu;
panel.oncancel=e=>{e.preventDefault();cerrarMenu()};
panel.onclose=()=>{
  panel.classList.remove('cerrando');
  botonMenu.setAttribute('aria-expanded','false');
  botonMenu.focus({preventScroll:true});
  reanudar();
};

reducir.addEventListener('change',()=>{
  if(reducir.matches){cancelAnimationFrame(flujo);terminar();detenido=true;pausaVisual();reanudar()}
});
entrada();

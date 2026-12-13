/* A Todo Vapor: juego de la Academia Real Romana FC. Ajustes rápidos aquí arriba. */
{
const CATEGORIAS = ["U4","U6","U8","U10","U12","U14","U16","U18","1ra"];
const META = n => n >= CATEGORIAS.length ? Infinity : 25 + n * 4; // balones por nivel; después de Primera no hay meta
const VELOCIDAD = n => 310 + n * 30 + Math.max(0, n - 5) * 20; // píxeles por segundo; U16, U18 y Primera aceleran más
const TRAMO_FINAL = .75;                 // desde aquí (75 % de los balones) El Tren acelera
const ACELERON = n => 1.15 + n * .01;    // cuánto acelera en ese tramo
const CADA = 25;                         // en el viaje sin fin, acelera cada tantos balones
const SIN_FIN = b => Math.min(1000, 640 + Math.floor(b / CADA) * 30); // velocidad del viaje sin fin
const VIDAS = 3;
const MENSAJES = [
  "Cada caída es parte del proceso. Levántate y vuelve a intentarlo.",
  "Con disciplina y práctica se llega lejos.",
  "En El Tren nadie viaja solo: somos familia.",
  "Respeto, esfuerzo y alegría. Así se juega en La Romana."
];
const C = {azul:"#1E305F",rojo:"#CF2028",dorado:"#C0A665",hondo:"#0F1A36",crema:"#F4F1EA"};
const CIELOS = [
  {cielo:["#283a78","#c4566a","#ffb766"],sol:"#ffe2a0",nube:"rgba(255,206,180,.75)",cerro:"#6b4672",mar:"#d98a6b",tinte:"rgba(120,40,70,.2)",pasto:["#2f8a4c","#287c43"],sy:.62},
  {cielo:["#070d24","#1b2c62","#4a5a97"],sol:"#f6f1dc",nube:"rgba(150,165,215,.28)",cerro:"#1d2a57",mar:"#2c4180",tinte:"rgba(10,18,60,.52)",pasto:["#1f6a43","#1a5d3a"],sy:.25,noche:1},
  {cielo:["#2f86d6","#86c5ee","#e2f4f7"],sol:"#fff6c8",nube:"rgba(255,255,255,.92)",cerro:"#5d9c8a",mar:"#2fa3b8",tinte:"rgba(255,255,255,0)",pasto:["#3fa355","#37954c"],sy:.2}
];
const DONAR = document.getElementById("donar").href;
const $ = id => document.getElementById(id);
const lienzo = $("lienzo"), g = lienzo.getContext("2d");
const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
const azar = (a,b) => a + Math.random()*(b-a);
const guarda = (k,v) => { try { localStorage.setItem(k,v); } catch {} };
const lee = k => { try { return localStorage.getItem(k); } catch { return null; } };

/* ---------- estado ---------- */
let VW=960, VH=540, SUELO=420, escala=1, vertical=false;
let estado="portada", quien="ella", nivel=0, balones=0, total=0, vidas=VIDAS, record=+lee("atv-record")||0;
let dist=0, vel=0, reloj=0, fase=0, golpe=0, temblor=0, sigObs=0, tTren=0, gastado=false;
let obst=[], bolas=[], polvo=[], vuelo=[];
let avisoFinal=0, avisoTexto="";
const sinFin=()=>nivel>=CATEGORIAS.length;
const final=()=>balones>=META(nivel)*TRAMO_FINAL;
const ritmo=()=>(sinFin()?SIN_FIN(balones):VELOCIDAD(nivel))*(vertical?.88:1)*(final()?ACELERON(nivel):1);
const j={y:0,vy:0,saltos:0,coyote:0,pide:0,dentro:false,x:200};
const tren={x:-900,giro:0};

/* ---------- imágenes ---------- */
const escudo=new Image(); escudo.src="img/escudo-real-romana.svg";
const logos=[];
for(let i=1;i<=5;i++){ const m=new Image(); m.onload=()=>{
  const c=document.createElement("canvas"); c.height=120; c.width=Math.round(120*m.width/m.height);
  const q=c.getContext("2d"); q.drawImage(m,0,0,c.width,c.height); q.globalCompositeOperation="source-in"; q.fillStyle="#fff"; q.fillRect(0,0,c.width,c.height);
  logos[i-1]=c; capas={}; }; m.src=`img/patrocinador-${i}.svg`; }
escudo.onload=()=>{capas={};};

/* ---------- utilidades de dibujo ---------- */
const caja=(q,x,y,w,h,r,c)=>{q.fillStyle=c;q.beginPath();q.roundRect(x,y,w,h,r);q.fill();};
const circ=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,7);q.fill();};
const poli=(q,c,...p)=>{q.fillStyle=c;q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath();q.fill();};
const semilla=s=>()=>(s=(s*16807)%2147483647)/2147483647;

function palma(q,x,y,h,c1="#6b4a35",c2="#2c7a4b"){
  q.strokeStyle=c1;q.lineWidth=h*.055;q.lineCap="round";q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+h*.02,y-h*.5,x+h*.12,y-h);q.stroke();
  const a=x+h*.12,b=y-h;
  for(const [dx,dy] of [[-.42,.1],[-.36,-.12],[-.14,-.24],[.16,-.23],[.37,-.1],[.42,.12],[-.22,.26],[.24,.27]]){
    q.fillStyle=c2;q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(a+dx*h*.6,b+dy*h-h*.16,a+dx*h,b+dy*h+h*.05);q.quadraticCurveTo(a+dx*h*.5,b+dy*h*.6-h*.02,a,b);q.fill();}
  circ(q,a-h*.02,b+h*.03,h*.028,"#7a5632");circ(q,a+h*.035,b+h*.035,h*.028,"#7a5632");
}
function casa(q,x,y,w,h,col,r,noche){
  caja(q,x,y-h,w,h,0,col);
  q.fillStyle="rgba(0,0,0,.07)";for(let k=y-h+9;k<y;k+=10)q.fillRect(x,k,w,1.5);
  poli(q,"#a8443f",x-12,y-h+2,x+w*.16,y-h-h*.4,x+w*.84,y-h-h*.4,x+w+12,y-h+2);
  q.strokeStyle="rgba(0,0,0,.14)";q.lineWidth=2;for(let k=.2;k<.82;k+=.1){q.beginPath();q.moveTo(x+w*k,y-h-h*.4);q.lineTo(x-8+(w+16)*((k-.16)/.68),y-h+2);q.stroke();}
  const luz=noche?"#ffd98a":"#345377";
  const n=w>150?3:2;
  for(let i=0;i<n;i++){const cx=x+w*(i+.5)/n;
    if(i===(n>2?1:0)){caja(q,cx-14,y-58,28,58,0,"#fff");caja(q,cx-10,y-54,20,54,0,C.azul);circ(q,cx+6,y-27,2,C.dorado);}
    else{caja(q,cx-15,y-h+18,30,36,0,"#fff");caja(q,cx-11,y-h+22,22,28,0,luz);caja(q,cx-25,y-h+18,10,36,0,"#2d6f78");caja(q,cx+15,y-h+18,10,36,0,"#2d6f78");}
  }
  if(r()>.45){q.fillStyle="#fff";q.fillRect(x-10,y-62,w+20,5);for(let k=0;k<4;k++)q.fillRect(x-8+(w+11)*k/3,y-62,5,62);}
}
function torre(q,x,y,noche){ // campanario de piedra
  caja(q,x,y-190,74,190,0,"#c9ab85");
  const r=semilla(77);for(let i=0;i<60;i++)caja(q,x+r()*62,y-r()*184,7+r()*9,5,2,r()>.5?"#b89770":"#d8bd99");
  poli(q,"#a8443f",x-8,y-188,x+37,y-232,x+82,y-188);
  q.fillStyle=noche?"#ffd98a":"#4a3b45";q.beginPath();q.arc(x+37,y-148,15,Math.PI,0);q.lineTo(x+52,y-122);q.lineTo(x+22,y-122);q.fill();
  circ(q,x+37,y-136,8,C.dorado);q.fillStyle="#6b4a35";q.beginPath();q.arc(x+37,y-34,15,Math.PI,0);q.lineTo(x+52,y);q.lineTo(x+22,y);q.fill();
  q.fillStyle="#fff";q.fillRect(x+35,y-254,4,24);q.fillRect(x+29,y-247,16,4);
}
function grada(q,x,y,noche){
  for(const k of [x-18,x+330]){q.fillStyle="#8e97a8";q.fillRect(k,y-250,7,250);caja(q,k-24,y-272,55,28,4,"#5b6579");
    for(let a=0;a<4;a++)for(let b=0;b<2;b++)circ(q,k-16+a*13,y-264+b*12,4.6,noche?"#fffbe0":"#dfe6ee");
    if(noche){const l=q.createRadialGradient(k+3,y-258,4,k+3,y-258,90);l.addColorStop(0,"rgba(255,250,215,.6)");l.addColorStop(1,"rgba(255,250,215,0)");q.fillStyle=l;q.fillRect(k-90,y-350,190,190);}}
  poli(q,"#d9dde4",x,y,x,y-40,x+30,y-120,x+290,y-120,x+320,y-40,x+320,y);
  const r=semilla(31),p=["#CF2028","#1E305F","#fff","#C0A665","#1E305F","#CF2028"],s=["#5f3b2a","#8c5a3c","#c98f67","#e2b48f"];
  for(let f=0;f<4;f++)for(let i=0;i<17;i++){const a=x+36+i*15.4+(f%2)*5,b=y-100+f*21;if(r()<.12)continue;caja(q,a-5.5,b+4,11,12,4,p[r()*6|0]);circ(q,a,b,5,s[r()*4|0]);}
  poli(q,C.azul,x-8,y-150,x+328,y-150,x+312,y-124,x+8,y-124);
  q.fillStyle="#fff";q.font="700 19px Jost,sans-serif";q.textAlign="center";q.fillText("La Estación",x+160,y-130);
}

/* ---------- capas de fondo guardadas ---------- */
let capas={};
function capa(nombre,w,h,dibuja){
  const k=nombre+"|"+nivel%3;
  if(!capas[k]){const c=document.createElement("canvas"),s=Math.min(escala,2);c.width=Math.ceil(w*s);c.height=Math.ceil(h*s);const q=c.getContext("2d");q.scale(s,s);dibuja(q,CIELOS[nivel%3]);capas[k]=c;}
  return capas[k];
}
function pinta(c,w,h,y,f){for(let x=-((dist*f)%w);x<VW;x+=w)g.drawImage(c,x,y,w+.6,h);}
function tinta(q,c,w,h){q.globalCompositeOperation="source-atop";q.fillStyle=c;q.fillRect(0,0,w,h);q.globalCompositeOperation="source-over";}

const lejos=(q,p)=>{
  q.fillStyle=p.mar;q.fillRect(0,96,1600,104);
  q.fillStyle="rgba(255,255,255,.28)";const r=semilla(9);for(let i=0;i<60;i++)q.fillRect(r()*1600,102+r()*70,18+r()*40,1.6);
  q.fillStyle=p.cerro;q.beginPath();q.moveTo(0,200);
  for(let x=0;x<=1600;x+=10)q.lineTo(x,118-46*Math.max(0,Math.sin(x/1600*Math.PI*4))-14*Math.max(0,Math.sin(x/1600*Math.PI*14)));
  q.lineTo(1600,200);q.fill();
  for(const x of [560,1180]){poli(q,"#fff",x,92,x+26,46,x+26,92);poli(q,C.rojo,x+30,92,x+30,58,x+46,92);poli(q,C.azul,x-8,95,x+54,95,x+44,104,x+2,104);}
};
const pueblo=(q,p)=>{
  const B=300,r=semilla(4242),n=p.noche;
  q.fillStyle=n?"#17402f":"#3c8a54";for(let x=-20;x<2000;x+=46)circ(q,x,B-14,34+r()*18,q.fillStyle);
  palma(q,60,B,190);casa(q,110,B,170,96,"#f0b24a",r,n);casa(q,310,B,120,120,"#4fb0b5",r,n);torre(q,470,B,n);palma(q,580,B,220);
  casa(q,640,B,180,90,"#ee7f6d",r,n);casa(q,850,B,120,112,"#f6e3bf",r,n);palma(q,1010,B,180);grada(q,1090,B,n);palma(q,1470,B,230);
  casa(q,1530,B,130,118,"#8fb7e0",r,n);casa(q,1690,B,180,94,"#f3c95f",r,n);palma(q,1920,B,170);
  if(n){tinta(q,"rgba(10,18,60,.45)",2000,300);}
  else tinta(q,p.tinte,2000,300);
};
const vallas=(q,p)=>{
  const W=2160,n=9,w=W/n;
  for(let i=0;i<n;i++){const x=i*w;caja(q,x+3,6,w-6,66,5,C.azul);q.fillStyle="rgba(255,255,255,.1)";q.fillRect(x+8,10,w-16,2);q.fillStyle="#8e97a8";q.fillRect(x+24,72,6,10);q.fillRect(x+w-30,72,6,10);
    const l=[0,1,"sueño",2,null,3,"marca",4,"t"][i];
    if(l==="sueño"){ // invita a apadrinar
      caja(q,x+3,6,w-6,66,5,C.rojo);q.fillStyle="#fff";q.beginPath();q.moveTo(x+37,57);q.bezierCurveTo(x+9,38,x+16,20,x+28,21);q.quadraticCurveTo(x+35,22,x+37,29);q.quadraticCurveTo(x+39,22,x+46,21);q.bezierCurveTo(x+58,20,x+65,38,x+37,57);q.fill();
      q.textAlign="left";q.font="800 26px Jost,sans-serif";q.fillText("Apadrina",x+70,36);q.fillText("un sueño",x+70,60);continue;}
    if(l==="marca"){ // espacio libre para un patrocinador
      caja(q,x+3,6,w-6,66,5,"#fff");q.strokeStyle=C.azul;q.lineWidth=2.5;q.setLineDash([9,6]);q.beginPath();q.roundRect(x+10,13,w-20,52,4);q.stroke();q.setLineDash([]);
      q.fillStyle=C.azul;q.textAlign="center";q.font="800 25px Jost,sans-serif";q.fillText("Tu marca",x+w/2,36);q.font="700 18px Jost,sans-serif";q.fillText("puede estar aquí",x+w/2,56);continue;}
    if(typeof l==="number"){const m=logos[l];if(m){const h=Math.min(54,170*m.height/m.width),a=h*m.width/m.height;q.drawImage(m,x+w/2-a/2,39-h/2,a,h);}}
    else if(l==="t"){q.fillStyle="#fff";q.font="italic 800 30px Jost,sans-serif";q.textAlign="center";q.fillText("¡A todo vapor!",x+w/2,49);}
    else{if(escudo.width)q.drawImage(escudo,x+20,12,54*escudo.width/escudo.height,54);q.fillStyle="#fff";q.font="700 20px Jost,sans-serif";q.textAlign="left";q.fillText("Real Romana FC",x+72,46);}
  }
  if(p.noche)tinta(q,"rgba(10,18,60,.22)",W,90);
};

function fondo(){
  const p=CIELOS[nivel%3],S=SUELO;
  const c=g.createLinearGradient(0,0,0,S-60);p.cielo.forEach((k,i)=>c.addColorStop(i/2,k));g.fillStyle=c;g.fillRect(0,0,VW,S);
  const sx=VW*.76,sy=(S-120)*p.sy+30,l=g.createRadialGradient(sx,sy,10,sx,sy,210);
  l.addColorStop(0,p.sol);l.addColorStop(.2,p.sol+"88");l.addColorStop(1,p.sol+"00");g.fillStyle=l;g.fillRect(sx-210,sy-210,420,420);if(!p.noche)circ(g,sx,sy,44,p.sol);
  else{g.fillStyle=p.sol;g.beginPath();g.arc(sx,sy,30,.6,5.2);g.quadraticCurveTo(sx-20,sy-2,sx+30*Math.cos(.6),sy+30*Math.sin(.6));g.fill();const r=semilla(12);for(let i=0;i<70;i++){g.globalAlpha=.4+.6*Math.abs(Math.sin(reloj+i));circ(g,r()*VW,r()*(S-210),r()*1.5+.5,"#fff");}g.globalAlpha=1;}
  for(let i=0;i<5;i++){const a=((i*330+60-dist*.04-reloj*5)%(VW+400)+VW+400)%(VW+400)-200,b=40+(i*83)%Math.max(90,S-330),k=.7+(i%3)*.25;
    g.fillStyle=p.nube;g.beginPath();g.ellipse(a,b,58*k,17*k,0,0,7);g.ellipse(a-24*k,b-11*k,26*k,20*k,0,0,7);g.ellipse(a+12*k,b-20*k,32*k,26*k,0,0,7);g.ellipse(a+40*k,b-6*k,22*k,15*k,0,0,7);g.fill();}
  pinta(capa("lejos",1600,200,lejos),1600,200,S-290,.1);
  pinta(capa("pueblo",2000,300,pueblo),2000,300,S-370+10,.35);
  g.fillStyle=p.noche?"#1b5138":"#4a9a5c";g.fillRect(0,S-64,VW,70);
  pinta(capa("vallas",2160,90,vallas),2160,90,S-104,.82);
  // vía del tren
  g.fillStyle="#8a7a6b";g.fillRect(0,S-24,VW,20);g.fillStyle="#5c4638";for(let x=-(dist%34);x<VW;x+=34)g.fillRect(x,S-20,18,9);
  g.fillStyle="#d4d9e2";g.fillRect(0,S-23,VW,4);g.fillStyle="#7d8594";g.fillRect(0,S-19,VW,2);
  // cancha
  for(let x=-(dist%240);x<VW+(VH-S)*.5;x+=120){const par=Math.round((x+dist)/120)%2;poli(g,p.pasto[par?1:0],x,S-5,x+121,S-5,x+121-(VH-S)*.5,VH,x-(VH-S)*.5,VH);}
  g.fillStyle="rgba(255,255,255,.9)";g.fillRect(0,S+26,VW,5);
}

/* ---------- personaje ---------- */
const PERS={ella:{piel:"#a9683f",som:"#8f5331",pelo:"#2b1a16"},el:{piel:"#7b4a2f",som:"#643a23",pelo:"#17110f"}};
function persona(q,x,y,quien,ph,pose,e=1){
  const p=PERS[quien];q.save();q.translate(x,y);q.scale(e,e);q.lineCap=q.lineJoin="round";
  const pierna=f=>{let a=Math.sin(f)*.95,k=.25+1.15*Math.max(0,Math.cos(f));if(pose==="salto"){a=f>2?-.55:1.15;k=f>2?.75:1.35;}if(pose==="quieto"){a=f>2?-.13:.13;k=.04;}
    const kx=Math.sin(a)*21,ky=Math.cos(a)*21,b=a-k;return{kx,ky,fx:kx+Math.sin(b)*22,fy:ky+Math.cos(b)*22,b};};
  const A=pierna(pose==="corre"?ph:0),B=pierna(pose==="corre"?ph+Math.PI:Math.PI);
  const baja=Math.max(A.fy,B.fy)+6,cad=-baja; // el pie más bajo toca el suelo
  const pata=(L,dx,osc)=>{
    q.strokeStyle=osc?p.som:p.piel;q.lineWidth=11;q.beginPath();q.moveTo(dx,cad);q.lineTo(dx+L.kx,cad+L.ky);q.stroke();
    q.strokeStyle=osc?"#a3161d":C.rojo;q.beginPath();q.moveTo(dx+L.kx,cad+L.ky);q.lineTo(dx+L.fx,cad+L.fy);q.stroke();
    q.strokeStyle=osc?"#14234a":C.azul;q.lineWidth=16;q.beginPath();q.moveTo(dx,cad-2);q.lineTo(dx+L.kx*.62,cad+L.ky*.62);q.stroke();
    q.save();q.translate(dx+L.fx,cad+L.fy);q.rotate(-L.b*.75);q.fillStyle=osc?"#cfd3db":"#fff";q.beginPath();q.roundRect(-7,-6,21,11,5.5);q.fill();q.fillStyle=C.dorado;q.fillRect(-6,3,18,2.6);q.restore();};
  const br=pose==="salto"?-2.2:pose==="quieto"?.2:Math.sin(ph+Math.PI)*.95,br2=pose==="salto"?1.9:pose==="quieto"?-.2:Math.sin(ph)*.95;
  const brazo=(a,osc,s)=>{const hx=s,hy=cad-32,ex=hx+Math.sin(a)*15,ey=hy+Math.cos(a)*15,d=a+(pose==="quieto"?.25:1.25),mx=ex+Math.sin(d)*15,my=ey+Math.cos(d)*15;
    q.strokeStyle=osc?p.som:p.piel;q.lineWidth=9;q.beginPath();q.moveTo(hx,hy);q.lineTo(ex,ey);q.lineTo(mx,my);q.stroke();circ(q,mx,my,5.6,osc?p.som:p.piel);
    q.strokeStyle=osc?"#a3161d":C.rojo;q.lineWidth=13;q.beginPath();q.moveTo(hx,hy);q.lineTo(hx+(ex-hx)*.7,hy+(ey-hy)*.7);q.stroke();};
  brazo(br2,true,5);pata(B,2,true);pata(A,-2,false);
  // torso
  q.fillStyle=C.azul;q.beginPath();q.roundRect(-15,cad-40,31,44,11);q.fill();
  q.save();q.clip();q.fillStyle=C.rojo;q.fillRect(-16,cad-41,34,13);q.fillStyle="#fff";q.fillRect(-16,cad-28,34,2.2);q.restore();
  if(escudo.width)q.drawImage(escudo,3,cad-24,11*escudo.width/escudo.height,11);
  // cabeza
  const hy=cad-62,bob=pose==="corre"?Math.sin(ph*2)*1.5:0;q.translate(2,bob);
  if(quien==="ella"){q.strokeStyle=p.pelo;q.lineWidth=13;const w=pose==="corre"?Math.sin(ph*2)*7:pose==="salto"?16:-4;q.beginPath();q.moveTo(-20,hy-14);q.quadraticCurveTo(-42,hy-18+w*.2,-45,hy+6-w);q.stroke();circ(q,-23,hy-14,6,C.rojo);circ(q,-2,hy-3,27,p.pelo);}
  else{const r=semilla(8);for(let i=0;i<17;i++){const a=Math.PI*.82+i/16*Math.PI*1.32;circ(q,-1+Math.cos(a)*21,hy-4+Math.sin(a)*21,7.4+r()*2,p.pelo);}circ(q,-2,hy-6,21,p.pelo);}
  circ(q,-13,hy+5,6,p.som);
  q.fillStyle=p.piel;q.beginPath();q.ellipse(4,hy+3,22,21,0,0,7);q.fill();
  if(quien==="ella"){q.fillStyle=p.pelo;q.beginPath();q.moveTo(-20,hy+2);q.quadraticCurveTo(-16,hy-24,6,hy-22);q.quadraticCurveTo(24,hy-19,26,hy-3);q.quadraticCurveTo(14,hy-13,2,hy-12);q.quadraticCurveTo(-12,hy-10,-20,hy+2);q.fill();q.strokeStyle=C.rojo;q.lineWidth=4;q.beginPath();q.arc(1,hy-1,25,Math.PI*1.12,Math.PI*1.72);q.stroke();}
  else{const r=semilla(3);for(let i=0;i<7;i++)circ(q,-13+i*5.8,hy-15+Math.abs(i-3)*1.1,5.2+r()*1.5,p.pelo);}
  const pest=(reloj%3.4)<.12,susto=golpe>.9;
  for(const ex of [5,18]){if(pest){q.strokeStyle="#1a1210";q.lineWidth=2.4;q.beginPath();q.moveTo(ex-4,hy+3);q.lineTo(ex+4,hy+3);q.stroke();}
    else{q.fillStyle="#fff";q.beginPath();q.ellipse(ex,hy+2,5,6.6,0,0,7);q.fill();circ(q,ex+1.4,hy+2.6,3.5,"#1a1210");circ(q,ex+2.6,hy+1,1.2,"#fff");}}
  q.strokeStyle=p.pelo;q.lineWidth=2.4;q.beginPath();q.moveTo(1,hy-7);q.lineTo(8,hy-8.5);q.moveTo(15,hy-8.5);q.lineTo(21,hy-7);q.stroke();
  q.fillStyle="rgba(207,60,50,.35)";q.beginPath();q.ellipse(-2,hy+11,4.6,3,0,0,7);q.fill();
  if(susto)circ(q,13,hy+14,3.6,"#5a1a1a");else{q.fillStyle="#fff";q.beginPath();q.moveTo(6,hy+11);q.quadraticCurveTo(13,hy+22,20,hy+10.5);q.closePath();q.fill();q.strokeStyle="#5a2a1c";q.lineWidth=1.8;q.stroke();}
  q.restore();
}

/* ---------- objetos ---------- */
function balon(q,x,y,r,oro,giro){
  q.save();q.translate(x,y);if(oro){const l=q.createRadialGradient(0,0,r*.6,0,0,r*2.1);l.addColorStop(0,"rgba(255,225,130,.75)");l.addColorStop(1,"rgba(255,225,130,0)");q.fillStyle=l;q.fillRect(-r*2.2,-r*2.2,r*4.4,r*4.4);}
  q.rotate(giro);circ(q,0,0,r,oro?"#ffd566":"#fff");q.save();q.beginPath();q.arc(0,0,r,0,7);q.clip();const k=oro?"#a87716":C.azul;
  const pent=(a,b,s,t)=>{q.fillStyle=k;q.beginPath();for(let i=0;i<5;i++)q.lineTo(a+Math.cos(t+i*1.2566)*s,b+Math.sin(t+i*1.2566)*s);q.fill();};
  pent(0,0,r*.38,-1.57);q.strokeStyle=k;q.lineWidth=r*.09;
  for(let i=0;i<5;i++){const a=-1.57+i*1.2566;q.beginPath();q.moveTo(Math.cos(a)*r*.38,Math.sin(a)*r*.38);q.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);q.stroke();pent(Math.cos(a)*r,Math.sin(a)*r,r*.36,a);}
  q.restore();q.strokeStyle=oro?"#8a5f0e":C.hondo;q.lineWidth=r*.11;q.beginPath();q.arc(0,0,r,0,7);q.stroke();q.restore();
}
const sombra=(x,w,a=.25)=>{g.fillStyle=`rgba(8,20,30,${a})`;g.beginPath();g.ellipse(x,SUELO+13,w,5.5,0,0,7);g.fill();};
function cono(x,y,h=52){const w=h*.42;caja(g,x-w,y-7,w*2,8,3,"#b8480f");poli(g,"#ff7a1f",x-w*.72,y-6,x-w*.16,y-h,x+w*.16,y-h,x+w*.72,y-6);
  poli(g,"#fff",x-w*.56,y-h*.36,x-w*.42,y-h*.56,x+w*.42,y-h*.56,x+w*.56,y-h*.36);poli(g,"rgba(120,40,0,.22)",x+w*.1,y-6,x+w*.04,y-h,x+w*.16,y-h,x+w*.72,y-6);}
const TIPOS={
  cono:{w:30,h:46,d:o=>{sombra(o.x,24);cono(o.x,SUELO+12);}},
  conos:{w:72,h:46,d:o=>{sombra(o.x,48);cono(o.x-25,SUELO+12);cono(o.x+25,SUELO+12);cono(o.x,SUELO+16,56);}},
  valla:{w:46,h:56,d:o=>{const y=SUELO+12;sombra(o.x,36);g.strokeStyle="#e8ebf0";g.lineWidth=6;g.lineCap="round";g.beginPath();g.moveTo(o.x-28,y);g.lineTo(o.x-20,y-58);g.moveTo(o.x+28,y);g.lineTo(o.x+20,y-58);g.stroke();
    caja(g,o.x-32,y-66,64,17,4,"#fff");for(let i=0;i<4;i++)poli(g,C.rojo,o.x-30+i*16,y-49.5,o.x-24+i*16,y-65.5,o.x-16+i*16,y-65.5,o.x-22+i*16,y-49.5);caja(g,o.x-25,y-33,50,6,3,"#e8ebf0");}},
  charco:{w:88,h:8,d:o=>{const y=SUELO+10;g.fillStyle="#5b4a38";g.beginPath();g.ellipse(o.x,y,62,11,0,0,7);g.fill();g.fillStyle="#6db4e6";g.beginPath();g.ellipse(o.x,y-.5,55,8,0,0,7);g.fill();g.fillStyle="rgba(255,255,255,.75)";g.beginPath();g.ellipse(o.x-18+Math.sin(reloj*2)*4,y-3,14,2,0,0,7);g.ellipse(o.x+20,y+1,8,1.4,0,0,7);g.fill();}}
};
function dibujaTren(x){ // x = centro del vagón; la locomotora va delante
  const y=SUELO-22;g.save();g.translate(x,y);
  const rueda=(a,r)=>{circ(g,a,-r,r,"#0b1226");circ(g,a,-r,r*.8,C.rojo);circ(g,a,-r,r*.6,"#0b1226");g.strokeStyle=C.rojo;g.lineWidth=3;for(let i=0;i<3;i++){const t=tren.giro/r*14+i*1.047;g.beginPath();g.moveTo(a+Math.cos(t)*r*.8,-r+Math.sin(t)*r*.8);g.lineTo(a-Math.cos(t)*r*.8,-r-Math.sin(t)*r*.8);g.stroke();}circ(g,a,-r,r*.22,C.dorado);};
  // vagón
  g.fillStyle="#0b1226";g.fillRect(-140,-34,470,12);
  caja(g,-135,-150,250,124,10,C.azul);caja(g,-145,-162,270,18,9,C.rojo);g.fillStyle=C.dorado;g.fillRect(-135,-62,250,4);g.fillRect(-135,-140,250,3);
  for(const a of [-118,-58,62]){caja(g,a,-130,44,54,6,"#ffe2a0");caja(g,a,-130,44,54,6,"rgba(255,255,255,.12)");}
  caja(g,0,-132,48,106,6,"#12204a");caja(g,4,-128,40,98,4,"#ffe9b8");
  if(j.dentro){g.save();g.beginPath();g.rect(4,-128,40,98);g.clip();persona(g,21,-31,quien,0,"quieto",.68);g.restore();}
  else for(const [a,k] of [[-96,"el"],[-36,"ella"]]){g.save();g.beginPath();g.rect(a-22,-130,44,54);g.clip();persona(g,a-3,-6,k,0,"quieto",.88);g.restore();}
  g.fillStyle="#fff";g.font="800 24px Jost,sans-serif";g.textAlign="center";g.fillText("El Tren",-72,-36);
  for(const a of [-105,-60,55,92])rueda(a,17);
  // locomotora
  g.translate(250,0);
  poli(g,C.dorado,158,-30,200,-2,150,-2);poli(g,"#8a7136",170,-22,200,-2,166,-2);
  caja(g,-88,-166,84,136,8,C.azul);caja(g,-98,-178,104,17,8,C.rojo);caja(g,-76,-148,56,48,6,"#ffe2a0");
  caja(g,-10,-120,160,78,14,C.hondo);g.fillStyle=C.dorado;for(const a of [20,66,112])g.fillRect(a,-120,6,78);
  caja(g,142,-124,14,86,7,C.rojo);circ(g,158,-82,13,C.dorado);circ(g,160,-82,9,"#fffbe0");
  poli(g,C.rojo,104,-116,98,-172,146,-172,138,-116);caja(g,92,-182,60,13,5,C.dorado);
  circ(g,46,-120,16,C.dorado);caja(g,78,-136,12,18,4,C.dorado);
  if(escudo.width)g.drawImage(escudo,-65,-92,34*escudo.width/escudo.height,42);
  g.fillStyle=C.rojo;g.fillRect(-92,-44,252,12);
  rueda(-52,26);rueda(14,26);rueda(72,20);rueda(120,20);
  const t=tren.giro/26*14;g.strokeStyle="#d4d9e2";g.lineWidth=6;g.beginPath();g.moveTo(-52+Math.cos(t)*13,-26+Math.sin(t)*13);g.lineTo(14+Math.cos(t)*13,-26+Math.sin(t)*13);g.lineTo(72+Math.cos(t)*9,-22+Math.sin(t)*9);g.stroke();
  g.restore();
}

/* ---------- sonido ---------- */
let au=null,sal=null,musica=null,mudo=lee("atv-mudo")==="1";
function enciende(){ try{ if(!au){au=new (window.AudioContext||window.webkitAudioContext)();sal=au.createGain();sal.gain.value=mudo?0:.5;sal.connect(au.destination);} au.resume(); if(!musica)musica=setInterval(compas,90);}catch{} }
function nota(f,t,d,tipo="triangle",v=.2,f2){ if(!au)return;const o=au.createOscillator(),k=au.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(k).connect(sal);o.start(t);o.stop(t+d+.02);}
function ruido(t,d,v){const n=au.sampleRate*d|0,b=au.createBuffer(1,n,au.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=au.createBufferSource(),f=au.createBiquadFilter(),k=au.createGain();s.buffer=b;f.type="highpass";f.frequency.value=5200;k.gain.value=v;s.connect(f).connect(k).connect(sal);s.start(t);}
const son={salto:()=>au&&nota(300,au.currentTime,.18,"square",.07,640),bola:()=>{if(au){const t=au.currentTime;nota(880,t,.1,"triangle",.22);nota(1318,t+.06,.16,"triangle",.2);}},
  golpe:()=>au&&nota(190,au.currentTime,.3,"sawtooth",.14,60),pito:()=>{if(au)for(const [a,d] of [[0,.28],[.38,.8]])for(const f of [466,587,698])nota(f,au.currentTime+a,d,"sawtooth",.06);}};
// melodía original: grados de la escala, 0 = silencio
const MEL=[5,0,6,8,0,8,6,5, 4,0,5,6,0,3,0,0, 5,0,6,8,0,10,9,8, 6,0,8,6,5,0,0,0],BAJO=[1,5,6,4],ESC=[0,2,4,5,7,9,11,12,14,16];
let paso=0,prox=0;
const hz=(s,b)=>b*Math.pow(2,s/12);
function compas(){ if(!au||estado!=="juego"&&estado!=="tren"){prox=0;return;} if(prox<au.currentTime)prox=au.currentTime+.05;
  while(prox<au.currentTime+.25){const n=MEL[paso%32],b=ESC[BAJO[(paso>>3)%4]-1];if(n)nota(hz(ESC[n-1],262),prox,.2,"square",.032);
    if(paso%4===0||paso%8===6)nota(hz(b,65.4),prox,.22,"triangle",.2);ruido(prox,.04,paso%2?.025:.05);if(paso%4===2)nota(hz(b+7,131),prox,.1,"triangle",.07);paso++;prox+=(.165-nivel*.004)*(final()?.86:1);}}
function pintaSonido(){$("sonido").setAttribute("aria-label",mudo?"Poner sonido":"Quitar sonido");document.querySelector("#sonido .on").style.display=mudo?"none":"";document.querySelector("#sonido .off").style.display=mudo?"":"none";}

/* ---------- reglas ---------- */
function marcador(){
  const libre=sinFin();$("cuenta").textContent=libre?total:`${Math.min(balones,META(nivel))}/${META(nivel)}`;document.querySelector("#barra i").style.width=(libre?balones%CADA/CADA*100:Math.min(100,balones/META(nivel)*100))+"%";$("cat").textContent=nombre(nivel);
  $("vidas").innerHTML=Array.from({length:VIDAS},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<vidas?"si":""}"><path d="M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.300 12 6.300 13 4.300 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21z"/></svg>`).join("");
}
const nombre=n=>n>=CATEGORIAS.length?"A todo vapor":n===CATEGORIAS.length-1?"Primera":CATEGORIAS[n];
function ver(e){estado=e;for(const id of ["portada","inicio","paso","fin","alto","top"])$(id).hidden=id!==e;$("marcador").hidden=e==="inicio"||e==="portada"||e==="top";$("pista").hidden=!(e==="juego"&&nivel===0&&!gastado);
  const f={inicio:"jugar",paso:"seguir",fin:"otra",alto:"continuar",top:"topX"}[e];if(f)$(f).focus({preventScroll:true});}
function empieza(n){nivel=n;balones=0;obst=[];bolas=[];polvo=[];vuelo=[];vel=0;golpe=0;tTren=0;avisoFinal=0;tren.x=-2000;sigObs=VW*.9;Object.assign(j,{y:0,vy:0,saltos:0,pide:0,dentro:false});marcador();ver("juego");}
function nueva(){total=0;vidas=VIDAS;enciende();son.pito();empieza(0);}
function salta(){ if(estado!=="juego")return; j.pide=.13; gastado=true; $("pista").hidden=true; }
function suma(b){const antes=final(),tramo=Math.floor(balones/CADA);balones+=b.oro?3:1;total+=b.oro?3:1;son.bola();vuelo.push({x:b.x,y:b.y,t:0,s:b.oro?"+3":"+1"});marcador();if(!antes&&final()&&balones<META(nivel)){avisoFinal=2;avisoTexto="¡A todo vapor!";son.pito();}
  if(sinFin()&&Math.floor(balones/CADA)>tramo){avisoFinal=2;avisoTexto="¡Más rápido!";son.pito();}
  if(balones>=META(nivel)&&estado==="juego"){estado="tren";tTren=0;tren.x=-560;bolas=[];son.pito();}}
function choque(){vidas--;golpe=1.6;temblor=calma?0:.3;son.golpe();marcador();for(let i=0;i<8;i++)polvo.push({x:j.x,y:SUELO,vx:azar(-120,120),vy:azar(-190,-40),t:.5,r:azar(3,7),c:"#fff"});if(vidas<=0)termina(sinFin());}
function anota(){if(total<=record)return false;record=total;guarda("atv-record",record);return true;}
function termina(gana){const nuevo=anota();
  $("finT").textContent=gana?"¡Llegaste a la última estación!":"¡Buen viaje!";$("finP").textContent=gana?"Completaste de la U4 a Primera y seguiste sin parar. Eso es constancia.":MENSAJES[Math.random()*MENSAJES.length|0];
  if(nuevo)$("finP").textContent="¡Nuevo récord! "+$("finP").textContent;
  $("donar").textContent=total?`Dona US$${total} por ${total===1?"este balón":`estos ${total} balones`}`:"Apoya con una donación";$("donar").href=DONAR+(total?`?balones=${total}`:"")+"#quiero-donar";
  $("fB").textContent=total;$("fC").textContent=nombre(nivel);$("fC").classList.toggle("largo",sinFin());preparaTop();$("fR").textContent=record;ver("fin");}
/* Top 10 del mes: los datos los maneja top.js */
const TOP=window.atvTop;
let volver="inicio", mio="";
const NOTA="Usa un apodo, no tu nombre completo.";
function avisaTop(t,mal){$("anotaN").textContent=t;$("anotaN").className=mal?"mal":"";}
function preparaTop(){$("anotado").hidden=true;$("anota").hidden=!TOP?.activo||!total;$("apodo").value=TOP?.apodo()||"";$("anotaB").disabled=false;avisaTop(NOTA);}
async function mandaTop(){
  const b=$("anotaB"),puntos=total;if(b.disabled)return;b.disabled=true;avisaTop("Guardando…");
  try{const r=await TOP.guarda($("apodo").value,puntos,nombre(nivel));if(estado!=="fin"&&estado!=="top")return;mio=r.id;
    $("anotaOk").textContent=!r.mejora?`Tu mejor marca del mes sigue siendo ${r.mejor} balones.`:r.puesto===1?"¡Vas en el primer lugar del mes!":r.puesto&&r.puesto<=10?`¡Entraste al Top 10! Vas en el puesto ${r.puesto}.`:r.puesto?`Guardado. Vas en el puesto ${r.puesto}: ¡sigue intentándolo!`:"Guardado. ¡Sigue intentándolo!";
    $("anota").hidden=true;$("anotado").hidden=false;
  }catch(e){avisaTop(e instanceof RangeError?e.message:"No se pudo guardar. Revisa tu conexión e intenta otra vez.",true);}
  b.disabled=false;}
async function abreTop(){
  volver=estado;const m=TOP.mes(),l=$("topL");$("topT").textContent=`Top 10 de ${TOP.nombreMes(m)}`;
  $("topP").textContent=TOP.prueba?"Modo de prueba: solo se guarda en este equipo.":"La tabla empieza de cero cada mes.";
  const dice=t=>{const n=document.createElement("li");n.className="nada";n.textContent=t;l.replaceChildren(n);};
  dice("Cargando…");ver("top");
  try{const f=await TOP.lista(m);
    if(!f.length)dice("Todavía no hay puntuaciones este mes. ¡Estrena la tabla!");
    else l.replaceChildren(...f.slice(0,10).map((x,i)=>{const n=document.createElement("li"),p=document.createElement("b"),a=document.createElement("span"),c=document.createElement("small"),b=document.createElement("b");
      p.textContent=i+1;a.textContent=x.apodo;c.textContent=x.cat;a.append(c);b.textContent=x.balones;n.append(p,a,b);if(x.id===mio)n.className="yo";return n;}));
    const g0=(await TOP.lista(TOP.mes(1)))[0];if(g0)$("topP").textContent+=` Primer lugar de ${TOP.nombreMes(TOP.mes(1))}: ${g0.apodo}, con ${g0.balones} balones.`;
  }catch{dice("No se pudo cargar la tabla. Revisa tu conexión e intenta otra vez.");}}
function llega(){
  const gano=vidas<VIDAS;if(gano){vidas++;marcador();son.bola();} // una vida por parada, hasta el máximo
  $("pasoT").textContent=`Próxima parada: ${nombre(nivel+1)}`;$("pasoP").textContent=`Completaste la ${nombre(nivel)}. Ahora El Tren va más rápido: necesitas ${META(nivel+1)} balones.${gano?" ¡Y recuperaste una vida!":""}`;
  if(nivel+1>=CATEGORIAS.length){$("pasoT").textContent="¡Llegaste a Primera!";$("pasoP").textContent=`Ahora empieza el viaje sin fin: no hay meta y cada balón suma a tu récord.${gano?" ¡Y recuperaste una vida!":""} ¿Hasta dónde llegas?`;}
  $("ruta").innerHTML=CATEGORIAS.map((c,i)=>`<li class="${i<=nivel?"ya":i===nivel+1?"va":""}">${c}</li>`).join("");ver("paso");}
function coloca(){ // crea un obstáculo y los balones que lo acompañan
  const x=VW+90,tipos=nivel<1?["cono","cono","charco"]:nivel<2?["cono","charco","valla"]:["cono","conos","charco","valla"],t=tipos[Math.random()*tipos.length|0];
  obst.push({x,t,k:TIPOS[t]});const v=ritmo();
  const oro=Math.random()<.14;
  if(Math.random()<.55)for(let i=0;i<5;i++)bolas.push({x:x+(i-2)*v*.1,y:SUELO-62-88*Math.cos((i-2)*.62),oro:oro&&i===2});
  const hueco=v*azar(1.35-nivel*.03,2.1-nivel*.07);
  if(Math.random()<.75){const n=2+(Math.random()*2|0),alto=Math.random()<.3;for(let i=0;i<n;i++)bolas.push({x:x+hueco*.5+(i-(n-1)/2)*42,y:SUELO-(alto?120:34)});}
  sigObs=hueco;
}

function avanza(dt){
  reloj+=dt;temblor=Math.max(0,temblor-dt);golpe=Math.max(0,golpe-dt);
  const corre=estado==="juego"||estado==="tren";
  if(estado==="inicio"||estado==="portada"){if(!calma){dist+=150*dt;fase+=10*dt;tren.giro+=150*dt;}return;}
  if(!corre)return;
  const meta=ritmo();avisoFinal=Math.max(0,avisoFinal-dt);
  if(estado==="juego")vel+=(meta-vel)*Math.min(1,dt*2.5);else vel=tTren<1.5?Math.max(0,vel-meta/1.5*dt):0;
  const d=vel*dt;dist+=d;fase+=d*.034;
  for(const l of [obst,bolas,polvo])for(const o of l)o.x-=d;
  // salto
  j.pide-=dt;j.coyote=j.y===0?.09:j.coyote-dt;
  if(j.pide>0&&(j.coyote>0||j.saltos<2)){if(j.coyote>0)j.saltos=0;j.vy=j.saltos?-720:-860;j.saltos++;j.pide=0;j.coyote=0;if(j.y===0)j.y=-.01;son.salto();for(let i=0;i<5;i++)polvo.push({x:j.x-10,y:SUELO+j.y+8,vx:azar(-90,10),vy:azar(-50,-5),t:.4,r:azar(3,7),c:"#fff"});}
  if(j.y<0){j.vy+=2350*dt;j.y+=j.vy*dt;if(j.y>=0){j.y=0;j.vy=0;j.saltos=0;}}
  if(estado==="juego"){
    sigObs-=d;if(sigObs<=0)coloca();
    for(const o of obst)if(golpe<=0&&Math.abs(o.x-j.x)<o.k.w/2+9&&-j.y<o.k.h-(o.t==="charco"?0:8)){choque();if(estado!=="juego")return;}
  }
  if(estado==="juego")for(const b of bolas)if(!b.ya&&Math.hypot(b.x-j.x,(b.y-(SUELO+j.y-46))*.72)<42){b.ya=1;suma(b);if(estado!=="juego")break;}
  obst=obst.filter(o=>o.x>-120);bolas=bolas.filter(b=>!b.ya&&b.x>-60);
  if(estado==="tren"){tTren+=dt;const antes=tren.x,puerta=j.x-24;
    for(const o of obst)o.x-=dt*(o.x>j.x-60?-900:0);
    if(tTren<1.7){const t=tTren/1.7;tren.x=-560+(puerta+560)*(1-Math.pow(1-t,3));}
    else if(!j.dentro&&tTren<2.15){tren.x=puerta;if(j.y===0&&tTren>1.75&&!j.sube){j.sube=1;j.vy=-620;j.y=-.01;son.salto();}}
    else if(!j.dentro){j.dentro=true;j.sube=0;j.y=0;son.pito();}
    if(j.dentro&&tTren>2.5)tren.x=puerta+Math.pow(tTren-2.5,2)*520;
    tren.giro+=tren.x-antes+d;
    if(tTren>3.9&&tren.x>VW+200||tTren>5.5){llega();return;}
    if(Math.random()<dt*16)polvo.push({x:tren.x+374,y:SUELO-206,vx:azar(-70,-20),vy:azar(-110,-60),t:1.1,r:azar(9,18),c:"#fff",humo:1});
  }
  for(const p of polvo){p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.humo)p.vy+=320*dt;else p.r+=20*dt;p.t-=dt;}polvo=polvo.filter(p=>p.t>0);
  for(const v of vuelo){v.t+=dt;v.y-=70*dt;}vuelo=vuelo.filter(v=>v.t<.7);
}

/* ---------- portada ---------- */
function titulo(cx,cy,k){ // logotipo del juego: la O es un balón que gira
  g.save();g.translate(cx,cy);g.rotate(-.045);g.scale(k,k);g.lineJoin="round";g.textAlign="left";
  const F1="italic 800 96px Jost,sans-serif",F2="italic 800 158px Jost,sans-serif",R=58;
  g.font=F1;const w1=g.measureText("A TODO").width;g.font=F2;const a=g.measureText("VAP").width,b=g.measureText("R").width,w2=a+R*2+b+4,x2=-w2/2,bx=x2+a+R-2,by=62;
  const capa=(dy,borde,color)=>{g.strokeStyle=g.fillStyle=color;g.lineWidth=borde;
    g.font=F1;g.strokeText("A TODO",-w1/2-14,-26+dy);g.font=F2;g.strokeText("VAP",x2,118+dy);g.strokeText("R",bx+R+2,118+dy);g.beginPath();g.arc(bx,by+dy,R+borde/2,0,7);g.fill();};
  capa(13,40,"rgba(8,14,32,.45)");capa(9,38,C.hondo);capa(0,38,C.azul);capa(0,17,"#fff");
  let t=g.createLinearGradient(0,-96,0,-26);t.addColorStop(0,"#3c5aa6");t.addColorStop(1,C.azul);g.fillStyle=t;g.font=F1;g.fillText("A TODO",-w1/2-14,-26);
  t=g.createLinearGradient(0,8,0,118);t.addColorStop(0,"#f0434a");t.addColorStop(.55,C.rojo);t.addColorStop(1,"#a3161d");g.fillStyle=t;g.font=F2;g.fillText("VAP",x2,118);g.fillText("R",bx+R+2,118);
  balon(g,bx,by,R,false,calma?.3:reloj*.9);
  // cinta
  g.font="700 25px Jost,sans-serif";const c="De la U4 a Primera",cw=g.measureText(c).width/2+26;
  poli(g,"#8a7136",-cw-24,150,-cw+14,150,-cw+14,184,-cw-24,184,-cw-10,167);poli(g,"#8a7136",cw+24,150,cw-14,150,cw-14,184,cw+24,184,cw+10,167);
  caja(g,-cw,142,cw*2,37,5,C.dorado);g.fillStyle=C.hondo;g.textAlign="center";g.fillText(c,0,169);
  g.restore();
}
function portada(){
  const cx=VW/2,tx=cx-152,n=9;dibujaTren(tx);
  for(let i=0;i<n;i++){const f=((calma?0:reloj*.3)+i/n)%1;g.globalAlpha=.8*(1-f)*Math.min(1,f*8);circ(g,tx+374-f*190,SUELO-212-f*150,12+f*46,"#fff");}g.globalAlpha=1;
  const k=vertical?(VW-44)/530:Math.min((SUELO-168)/268,(VW-60)/530,1.25);
  titulo(cx,vertical?Math.max(250,VH*.27):112*k+14,k);
  const e=vertical?1.75:1.7,y=vertical?VH-150:VH-16,dx=vertical?150:Math.min(310,VW*.35);
  const sombraG=(x,w)=>{g.fillStyle="rgba(8,20,30,.28)";g.beginPath();g.ellipse(x,y+2,w,8,0,0,7);g.fill();};
  const bx=cx-dx+92,bote=calma?0:Math.abs(Math.sin(reloj*5))*34;
  sombraG(cx-dx,44);sombraG(cx+dx,44);sombraG(bx,24-bote*.2);
  persona(g,cx-dx,y,"ella",fase,calma?"quieto":"corre",e);persona(g,cx+dx,y,"el",fase+1.7,calma?"quieto":"corre",e);
  balon(g,bx,y-24-bote,24,false,reloj*4);
}

function dibuja(){
  g.setTransform(escala,0,0,escala,0,0);if(temblor>0)g.translate(azar(-5,5),azar(-4,4));
  fondo();
  if(estado==="portada"){portada();return;}
  if(estado==="inicio"){const x=VW*(vertical?.5:.7);dibujaTren(x);return;}
  if(tren.x>-600&&(estado==="tren"||estado==="paso"))dibujaTren(tren.x);
  for(const o of obst)o.k.d(o);
  for(const b of bolas){if(b.y>SUELO-60)sombra(b.x,13,.18);balon(g,b.x,b.y+Math.sin(reloj*5+b.x*.01)*3,b.oro?18:15,b.oro,reloj*2);}
  if(!j.dentro){sombra(j.x,24+j.y*.06);if(golpe<=0||Math.floor(golpe*11)%2)persona(g,j.x,SUELO+12+j.y,quien,fase,j.y<0?"salto":vel>20?"corre":"quieto");}
  for(const p of polvo){g.globalAlpha=Math.min(.75,p.t*1.4);circ(g,p.x,p.y,p.r,p.c);}g.globalAlpha=1;
  g.textAlign="center";g.font="800 28px Jost,sans-serif";for(const v of vuelo){g.globalAlpha=1-v.t/.7;g.strokeStyle=C.azul;g.lineWidth=6;g.lineJoin="round";g.strokeText(v.s,v.x,v.y-20);g.fillStyle="#fff";g.fillText(v.s,v.x,v.y-20);}g.globalAlpha=1;
  if(avisoFinal>0&&estado==="juego"){g.globalAlpha=Math.min(1,avisoFinal*2);const y=SUELO-265,e=calma?1:1+.25*Math.max(0,avisoFinal-1.8)*5;g.save();g.translate(VW/2,y);g.scale(e,e);g.font="italic 800 42px Jost,sans-serif";g.lineWidth=12;g.lineJoin="round";g.strokeStyle=C.azul;g.strokeText(avisoTexto,0,0);g.fillStyle="#fff";g.fillText(avisoTexto,0,0);g.restore();g.globalAlpha=1;}
}

/* ---------- pantalla y controles ---------- */
function ajusta(){
  const suelo0=SUELO,x0=j.x;
  const w=innerWidth||960,h=innerHeight||540,dpr=Math.min(devicePixelRatio||1,2);lienzo.width=w*dpr;lienzo.height=h*dpr;
  vertical=h>w*1.05;const s=vertical?w/560:Math.min(h/500,w/780);escala=s*dpr;VW=w/s;VH=h/s;SUELO=VH-(vertical?Math.min(250,VH*.24):Math.min(96+Math.max(0,VH-500)*.35,200));
  j.x=vertical?120:Math.min(220,VW*.22);capas={};
  // al girar el teléfono, todo se mueve junto con el suelo y el personaje
  for(const l of [obst,bolas,polvo,vuelo])for(const o of l){o.x+=j.x-x0;if("y" in o)o.y+=SUELO-suelo0;}
}
addEventListener("resize",ajusta);ajusta();
let antes=0,resto=0;const P=1/120;
function cuadro(t){const d=Math.min(.05,(t-antes)/1000||0);antes=t;resto+=d;while(resto>=P){avanza(P);resto-=P;}dibuja();
  if(estado==="inicio")for(const b of document.querySelectorAll("#quien button")){const q=b.querySelector("canvas").getContext("2d");q.clearRect(0,0,300,336);persona(q,145,318,b.dataset.p,b.dataset.p===quien?fase:0,b.dataset.p===quien&&!calma?"corre":"quieto",2.2);}
  requestAnimationFrame(cuadro);}
lienzo.addEventListener("pointerdown",e=>{e.preventDefault();salta();});
addEventListener("keydown",e=>{ if(["Space","ArrowUp","KeyW"].includes(e.code)&&estado==="juego"){e.preventDefault();if(!e.repeat)salta();}
  else if(["KeyP","Escape"].includes(e.code)){if(estado==="juego")ver("alto");else if(estado==="alto")ver("juego");else if(estado==="top"&&e.code==="Escape")ver(volver);} });
for(const b of document.querySelectorAll("#quien button"))b.onclick=()=>{quien=b.dataset.p;guarda("atv-quien",quien);for(const o of document.querySelectorAll("#quien button"))o.setAttribute("aria-pressed",o===b);};
if(lee("atv-quien")==="el")document.querySelector('[data-p="el"]').click();
const bt=(id,f)=>$(id).onclick=e=>{e.currentTarget.blur();f();};
bt("jugar",nueva);bt("otra",nueva);bt("reiniciar",()=>{anota();nueva();});bt("seguir",()=>empieza(nivel+1));bt("continuar",()=>ver("juego"));bt("pausa",()=>{if(estado==="juego")ver("alto");});
$("anota").onsubmit=e=>{e.preventDefault();mandaTop();};bt("topX",()=>ver(volver));
for(const b of document.querySelectorAll("[data-top]")){b.hidden=!TOP?.activo;b.onclick=abreTop;}
bt("salir",()=>{anota();nivel=0;pintaRecord();ver("portada");});
bt("entrar",()=>{enciende();son.bola();ver("inicio");});bt("atras",()=>ver("portada"));
bt("sonido",()=>{mudo=!mudo;guarda("atv-mudo",mudo?1:0);if(sal)sal.gain.value=mudo?0:.5;pintaSonido();});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&estado==="juego")ver("alto");});
function pintaRecord(){$("record").textContent=record?`Tu récord: ${record} balones`:"";}
pintaSonido();pintaRecord();
if(document.fonts){document.fonts.load("italic 800 90px Jost");document.fonts.ready.then(()=>{capas={};});}
// para pruebas: window.atv.estado()
window.atv={estado:()=>({estado,nivel,balones,total,vidas,vel,y:j.y,x:j.x,obst:obst.map(o=>[o.t,o.x-j.x]),VW,VH}),salta,avanza,dibuja};
requestAnimationFrame(cuadro);
}

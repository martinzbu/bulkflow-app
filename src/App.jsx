import { useState, useMemo } from 'react';

const ACT=[[1.2,'Sedentario'],[1.375,'Ligero'],[1.55,'Moderado'],[1.725,'Intenso'],[1.9,'Muy intenso']];
const GOALS=[[300,'Volumen limpio','+300 kcal'],[500,'Volumen agresivo','+500 kcal'],[0,'Recomposición','Mantenimiento']];

const EX={
 push:{n:'Push',ex:[['Press banca plano','Pecho',3],['Press inclinado mancuernas','Pecho',3],['Press militar','Hombro',3],['Elevaciones laterales','Hombro',4],['Extensión de tríceps en polea','Tríceps',4]]},
 pull:{n:'Pull',ex:[['Jalón al pecho','Espalda',4],['Remo con barra','Espalda',3],['Remo en polea','Espalda',3],['Face pull','Hombro',3],['Curl barra Z','Bíceps',3],['Curl martillo','Bíceps',3]]},
 legs:{n:'Legs',ex:[['Sentadilla','Cuádriceps',4],['Prensa','Cuádriceps',3],['Peso muerto rumano','Isquios',4],['Curl femoral','Isquios',3],['Gemelos de pie','Gemelos',4]]},
 upA:{n:'Torso A',ex:[['Press banca','Pecho',3],['Remo con barra','Espalda',3],['Press militar','Hombro',3],['Jalón al pecho','Espalda',3],['Curl barra Z','Bíceps',3],['Press francés','Tríceps',3]]},
 upB:{n:'Torso B',ex:[['Press inclinado','Pecho',3],['Remo en polea','Espalda',3],['Elevaciones laterales','Hombro',3],['Aperturas en polea','Pecho',2],['Curl martillo','Bíceps',3],['Extensión en polea','Tríceps',3]]},
 loA:{n:'Pierna A',ex:[['Sentadilla','Cuádriceps',4],['Peso muerto rumano','Isquios',4],['Zancadas','Glúteo',3],['Gemelos de pie','Gemelos',4]]},
 loB:{n:'Pierna B',ex:[['Prensa','Cuádriceps',4],['Hip thrust','Glúteo',3],['Curl femoral','Isquios',3],['Gemelos sentado','Gemelos',4]]}
};
const PLANS={3:{t:'Push / Pull / Legs',d:['push','pull','legs']},4:{t:'Torso / Pierna',d:['upA','loA','upB','loB']},5:{t:'PPL + Torso / Pierna',d:['push','pull','legs','upA','loB']}};
const MUSC=['Pecho','Espalda','Hombro','Bíceps','Tríceps','Cuádriceps','Isquios','Glúteo','Gemelos'];

const r5=x=>Math.max(0,Math.round(x/5)*5);
const hh=h=>String(((Math.round(h)%24)+24)%24).padStart(2,'0')+':00';

function Num({label,unit,value,onChange}){
 return(<label className="block">
  <span className="text-xs text-mute">{label}</span>
  <div className="mt-1 flex items-baseline gap-1 rounded-xl border border-line bg-ink px-3 py-2 focus-within:border-gold">
   <input type="number" inputMode="decimal" value={value} onChange={e=>onChange(e.target.value)} className="w-full bg-transparent text-xl font-bold outline-none" />
   <span className="text-sm text-mute">{unit}</span>
  </div></label>);
}
function Seg({options,value,onChange,cols}){
 return(<div className={'grid gap-2 '+cols}>
  {options.map(([v,l,s])=>(
   <button key={v} type="button" onClick={()=>onChange(v)} aria-pressed={value===v}
    className={'rounded-xl border px-3 py-2 text-left text-sm transition-colors '+(value===v?'border-gold bg-gold/10 text-bone':'border-line text-mute hover:text-bone')}>
    <span className="block font-medium">{l}</span>{s&&<span className="block text-xs opacity-70">{s}</span>}
   </button>))}
 </div>);
}
function Macro({label,g,kcal,pct,color,note}){
 return(<div>
  <div className="flex items-baseline justify-between">
   <span className="text-sm">{label} <span className="text-xs text-mute">{note}</span></span>
   <span className="text-sm"><b className="text-lg">{g}</b> g <span className="text-mute">· {kcal} kcal</span></span>
  </div>
  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
   <div className="bar h-full rounded-full" style={{width:Math.min(100,pct)+'%',background:color}}/>
  </div>
 </div>);
}
function Card({title,children,right}){
 return(<section className="rounded-2xl border border-line bg-panel p-4 sm:p-6">
  <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2>{right}</div>{children}</section>);
}
function Meal({title,time,items,tip}){
 return(<div className="rounded-xl border border-line bg-ink p-4">
  <div className="flex items-baseline justify-between"><h3 className="font-bold">{title}</h3><span className="text-sm text-gold">{time}</span></div>
  <ul className="mt-3 space-y-1.5">{items.map((i,k)=><li key={k} className="flex justify-between gap-3 text-sm"><span>{i[0]}</span><span className="text-mute whitespace-nowrap">{i[1]}</span></li>)}</ul>
  <p className="mt-3 text-xs text-mute">{tip}</p>
 </div>);
}

function Locked({pro,label,children}){
 if(pro)return children;
 return(<div className="relative">
  <div aria-hidden="true" inert="" className="pointer-events-none select-none opacity-60" style={{filter:'blur(7px)'}}>{children}</div>
  <div className="absolute inset-0 flex items-center justify-center"><span className="rounded-full border border-line bg-panel px-3 py-1 text-xs text-mute">Bloqueado · {label}</span></div>
 </div>);
}
function UnlockCard({k,setK,st,setSt,verify,buy}){
 return(<section id="desbloquear" className="rounded-2xl border border-gold/50 bg-gold/5 p-5 sm:p-6">
  <h2 className="text-xl font-bold">Desbloquear plan completo · 8,99 €</h2>
  <p className="mt-1 text-sm text-mute">Pago único. Ahora ves tus calorías y un ejemplo de pre-entreno. Con el plan completo tienes:</p>
  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
   <li>Macros detallados con barras</li>
   <li>Pre y post-entreno completos y reparto del día</li>
   <li>Rutina semanal con series por grupo muscular</li>
   <li>Exportación en PDF y CSV</li>
  </ul>
  <label className="mt-4 block"><span className="text-xs text-mute">Clave de licencia</span>
   <input value={k} onChange={e=>{setK(e.target.value);setSt('idle')}} onKeyDown={e=>e.key==='Enter'&&verify()} placeholder="BULK-XXXX-XXXX"
    className="mt-1 w-full rounded-xl border border-line bg-ink px-3 py-3 font-bold uppercase outline-none focus:border-gold"/></label>
  {st==='err'&&<p className="mt-2 text-sm text-fat">Clave no válida. Usa el formato BULK-XXXX-XXXX.</p>}
  <button onClick={verify} className="mt-3 w-full rounded-xl bg-gold py-3 font-bold text-ink hover:brightness-110">Desbloquear plan completo</button>
  <button onClick={buy} className="mt-2 w-full rounded-xl border border-line py-3 text-sm text-mute hover:text-bone">Comprar licencia · 8,99 € (simulación)</button>
  <p className="mt-3 text-xs text-mute">Demo: cualquier clave con formato BULK-XXXX-XXXX funciona.</p>
 </section>);
}
function App(){
 const [sex,setSex]=useState('h');
 const [w,setW]=useState('78'),[h,setH]=useState('178'),[age,setAge]=useState('25');
 const [act,setAct]=useState(1.55),[goal,setGoal]=useState(300);
 const [hour,setHour]=useState(18),[pSrc,setPSrc]=useState('pollo'),[cSrc,setCSrc]=useState('arroz');
 const [days,setDays]=useState(4);
 const [pro,setPro]=useState(false),[key,setKey]=useState(''),[st,setSt]=useState('idle'),[done,setDone]=useState('');

 const W=Math.min(200,Math.max(30,+w||0)),H=Math.min(230,Math.max(120,+h||0)),A=Math.min(90,Math.max(14,+age||0));
 const m=useMemo(()=>{
  const bmr=10*W+6.25*H-5*A+(sex==='h'?5:-161);
  const kcal=Math.round((bmr*act+goal)/10)*10;
  const p=Math.round(2*W),f=Math.round(.9*W);
  const c=Math.max(0,Math.round((kcal-p*4-f*9)/4));
  return{kcal,p,f,c,bmr:Math.round(bmr)};
 },[W,H,A,sex,act,goal]);

 const t=useMemo(()=>{
  const fast=hour<9;
  const pre={c:Math.round(.8*W),p:Math.round(.3*W)},post={c:Math.round(W),p:Math.round(.4*W)};
  const pg=g=>pSrc==='pollo'?r5(g/.31):r5(g/.26);
  const pn=pSrc==='pollo'?'Pechuga de pollo (peso cocinado)':'Ternera magra (peso cocinada)';
  const cg=(c)=>cSrc==='arroz'?[ 'Arroz blanco cocido',r5(c/.28)+' g']:['Patata cocida',r5(c/.17)+' g'];
  const preItems=fast
   ?[['Crema de arroz (en seco)',r5((pre.c-25)/.8)+' g'],['Plátano','1 unidad'],['Claras de huevo',r5(pre.p/.11)+' g']]
   :[cg(pre.c-25),[pn,pg(pre.p)+' g'],['Plátano','1 unidad']];
  const postItems=[cg(post.c-20),[pn,pg(post.p)+' g'],['Fruta (kiwi, uvas o piña)','1 pieza o 150 g']];
  return{fast,pre,post,preItems,postItems,rest:{c:Math.max(0,m.c-pre.c-post.c),p:Math.max(0,m.p-pre.p-post.p)}};
 },[W,hour,pSrc,cSrc,m]);

 const plan=PLANS[days];
 const vol=useMemo(()=>{
  const v={};MUSC.forEach(k=>v[k]=0);
  plan.d.forEach(d=>EX[d].ex.forEach(e=>{v[e[1]]+=e[2];}));
  return v;
 },[days]);

 

 const verify=()=>{
  if(/^BULK-?[A-Z0-9]{4,}$/i.test(key.trim())){setPro(true);setSt('idle');}else setSt('err');
 };
 const goUnlock=()=>{const el=document.getElementById('desbloquear');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});};

 const hours=[];for(let i=5;i<=22;i++)hours.push(i);

 return(
 <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
  <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
   <div>
    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">BulkFlow</h1>
    <p className="mt-1 max-w-md text-mute">Calorías, macros, comidas alrededor del entreno y tu rutina semanal para ganar músculo.</p>
   </div>
   {!pro&&<button onClick={goUnlock} className="w-full rounded-xl bg-gold px-5 py-3 font-bold text-ink hover:brightness-110 sm:w-auto">Desbloquear plan completo · 8,99 €</button>}
  </header>

  <div className="grid gap-5 lg:grid-cols-12">
   <div className="space-y-5 lg:col-span-5">
    <Card title="Tus datos">
     <div className="grid grid-cols-3 gap-3">
      <Num label="Peso" unit="kg" value={w} onChange={setW}/>
      <Num label="Altura" unit="cm" value={h} onChange={setH}/>
      <Num label="Edad" unit="años" value={age} onChange={setAge}/>
     </div>
     <div className="mt-4"><span className="text-xs text-mute">Sexo</span>
      <div className="mt-1"><Seg cols="grid-cols-2" value={sex} onChange={setSex} options={[['h','Hombre'],['m','Mujer']]}/></div></div>
     <div className="mt-4"><span className="text-xs text-mute">Nivel de actividad</span>
      <div className="mt-1"><Seg cols="grid-cols-2 sm:grid-cols-3" value={act} onChange={setAct} options={ACT}/></div></div>
     <div className="mt-4"><span className="text-xs text-mute">Objetivo</span>
      <div className="mt-1"><Seg cols="grid-cols-1" value={goal} onChange={setGoal} options={GOALS}/></div></div>
    </Card>

    <Card title="Tu objetivo diario">
     <div className="mb-5 flex items-baseline gap-2">
      <span className="text-6xl font-extrabold leading-none tracking-tight">{m.kcal.toLocaleString('es-ES')}</span>
      <span className="text-mute">kcal / día</span>
     </div>
     <Locked pro={pro} label="Macros detallados"><div className="space-y-4">
      <Macro label="Proteína" note="2 g/kg" g={m.p} kcal={m.p*4} pct={m.p*4/m.kcal*100*2} color="var(--prot)"/>
      <Macro label="Grasas" note="0,9 g/kg" g={m.f} kcal={m.f*9} pct={m.f*9/m.kcal*100*2} color="var(--fat)"/>
      <Macro label="Carbohidratos" note="el resto" g={m.c} kcal={m.c*4} pct={m.c*4/m.kcal*100*2} color="var(--carb)"/>
     </div></Locked>
     {pro&&<p className="mt-4 text-xs text-mute">Las barras muestran el % de calorías de cada macro (escala doble). Mantenimiento estimado: {Math.round(m.kcal-goal).toLocaleString('es-ES')} kcal (Mifflin-St Jeor).</p>}
    </Card>
   </div>

   <div className="space-y-5 lg:col-span-7">
    {pro?<p className="rounded-xl border border-line bg-panel p-3 text-sm text-prot">Plan completo desbloqueado.</p>:<UnlockCard k={key} setK={setKey} st={st} setSt={setSt} verify={verify} buy={()=>setPro(true)}/>}
    <Card title="Timing nutricional">
     <div className="grid gap-4 sm:grid-cols-3">
      <label className="block"><span className="text-xs text-mute">Hora de entreno</span>
       <select value={hour} onChange={e=>setHour(+e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-ink px-3 py-3 text-lg font-bold">
        {hours.map(x=><option key={x} value={x}>{hh(x)}</option>)}</select></label>
      <div><span className="text-xs text-mute">Proteína</span><div className="mt-1"><Seg cols="grid-cols-2" value={pSrc} onChange={setPSrc} options={[['pollo','Pollo'],['ternera','Ternera']]}/></div></div>
      <div><span className="text-xs text-mute">Carbohidrato</span><div className="mt-1"><Seg cols="grid-cols-2" value={cSrc} onChange={setCSrc} options={[['arroz','Arroz'],['patata','Patata']]}/></div></div>
     </div>
     <div className="mt-5 grid gap-4 md:grid-cols-2">
      <Meal title="Pre-entreno · ejemplo gratis" time={hh(hour-(t.fast?1:2))}
       items={t.preItems}
       tip={`${t.pre.c} g de carbohidratos y ${t.pre.p} g de proteína, poca grasa y fibra. ${t.fast?'Entrenas temprano: opción rápida de digerir, 45–60 min antes.':'Come unas 2 h antes para entrenar sin pesadez.'}`}/>
      <Locked pro={pro} label="Post-entreno completo"><Meal title="Post-entreno" time={`${hh(hour+1)} – ${hh(hour+2)}`}
       items={t.postItems}
       tip={`${t.post.c} g de carbohidratos y ${t.post.p} g de proteína para reponer glucógeno. Cómelo en las 2 h siguientes a terminar.`}/></Locked>
     </div>
     <Locked pro={pro} label="Reparto del resto del día"><p className="mt-4 text-sm text-mute">Te quedan por repartir en el resto del día unos <b className="text-bone">{t.rest.c} g de carbohidratos</b> y <b className="text-bone">{t.rest.p} g de proteína</b>, más las grasas ({m.f} g) en comidas lejos del entreno: huevos, aceite de oliva, frutos secos.</p></Locked>
    </Card>

    <Locked pro={pro} label="Rutina semanal"><Card title="Rutina semanal" right={<span className="text-sm text-gold">{plan.t}</span>}>
     <div className="mb-4"><Seg cols="grid-cols-3" value={days} onChange={setDays} options={[[3,'3 días'],[4,'4 días'],[5,'5 días']]}/></div>
     <div className="grid gap-3 md:grid-cols-2">
      {plan.d.map((d,i)=>(
       <div key={d+i} className="rounded-xl border border-line bg-ink p-4">
        <h3 className="mb-2 font-bold">Día {i+1}: {EX[d].n}</h3>
        <ul className="space-y-1">{EX[d].ex.map((e,k)=><li key={k} className="flex justify-between gap-2 text-sm"><span>{e[0]}</span><span className="whitespace-nowrap text-mute">{e[2]}×6–12</span></li>)}</ul>
       </div>))}
     </div>
     <h3 className="mb-3 mt-6 font-bold">Series efectivas por semana</h3>
     <div className="space-y-2.5">
      {MUSC.map(k=>{const s=vol[k];const ok=s>=10&&s<=20;return(
       <div key={k} className="flex items-center gap-3 text-sm">
        <span className="w-24 shrink-0">{k}</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line"><div className="bar h-full rounded-full" style={{width:Math.min(100,s/22*100)+'%',background:ok?'var(--prot)':'var(--fat)'}}/></div>
        <span className="w-8 text-right font-bold">{s}</span>
       </div>);})}
     </div>
     <p className="mt-3 text-xs text-mute">Zona óptima: 10–20 series semanales por grupo. En naranja, por debajo de ese rango: sube el volumen con más días o añade una serie.</p>
    </Card></Locked>

    <Locked pro={pro} label="Exportación PDF / CSV"><div id="exportar" className="rounded-2xl border border-gold/40 bg-gold/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
     <div><h2 className="font-bold">Llévate el plan completo</h2><p className="mt-1 text-sm text-mute">{done?'Simulación: en la versión real se descargaría tu plan en '+done+'.':'Macros, comidas y rutina en un solo archivo listo para imprimir o abrir en Excel.'}</p></div>
     <div className="mt-4 flex gap-2 sm:mt-0 sm:shrink-0">{['PDF','CSV'].map(f=><button key={f} onClick={()=>setDone(f)} className="flex-1 rounded-xl bg-gold px-5 py-3 font-bold text-ink hover:brightness-110">Exportar {f}</button>)}</div>
    </div></Locked>
   </div>
  </div>

 </div>);
}

export default App;

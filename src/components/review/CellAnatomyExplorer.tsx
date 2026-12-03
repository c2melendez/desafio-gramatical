import {useState} from "react";
import {CELL_FOUNDATIONS} from "./CellFoundationMap";
type Model="animal"|"vegetal"|"bacteria";
type Part={id:string;name:string;x:number;y:number};
const models:Record<Model,{title:string;description:string;parts:Part[]}>={
 animal:{title:"Célula animal",description:"Modelo eucariota típico: núcleo delimitado, membrana flexible y organelos internos.",parts:[{id:"membrana",name:"Membrana plasmática",x:38,y:119},{id:"citoplasma",name:"Citoplasma",x:95,y:180},{id:"nucleo",name:"Núcleo",x:184,y:116},{id:"rer",name:"Retículo rugoso",x:117,y:73},{id:"ribosoma",name:"Ribosomas",x:248,y:60},{id:"mitocondria",name:"Mitocondria",x:274,y:132},{id:"golgi",name:"Aparato de Golgi",x:165,y:207},{id:"vesicula",name:"Vesícula",x:259,y:203}]},
 vegetal:{title:"Célula vegetal de hoja",description:"Modelo eucariota fotosintético: pared externa, membrana interna, vacuola central y cloroplastos.",parts:[{id:"pared",name:"Pared celular",x:24,y:67},{id:"membrana",name:"Membrana plasmática",x:43,y:119},{id:"citoplasma",name:"Citoplasma",x:62,y:149},{id:"nucleo",name:"Núcleo",x:91,y:94},{id:"rer",name:"Retículo rugoso",x:76,y:186},{id:"ribosoma",name:"Ribosomas",x:119,y:225},{id:"mitocondria",name:"Mitocondria",x:273,y:205},{id:"golgi",name:"Aparato de Golgi",x:179,y:220},{id:"vacuola",name:"Vacuola central",x:188,y:130},{id:"cloroplasto",name:"Cloroplasto",x:292,y:72},{id:"vesicula",name:"Vesícula",x:301,y:168}]},
 bacteria:{title:"Bacteria (procariota)",description:"Modelo bacteriano típico: ADN en un nucleoide sin envoltura nuclear; contiene ribosomas, membrana y citoplasma.",parts:[{id:"pared-bacteria",name:"Pared bacteriana",x:107,y:65},{id:"membrana",name:"Membrana plasmática",x:107,y:79},{id:"citoplasma",name:"Citoplasma",x:98,y:173},{id:"nucleoide",name:"Nucleoide",x:174,y:122},{id:"ribosoma",name:"Ribosomas",x:254,y:154}]}
};
const extra:Record<string,{function:string;example:string;models:string}>={
 vesicula:{function:"Pequeño compartimento membranoso que transporta materiales entre regiones de la célula o hacia la membrana.",example:"Una proteína destinada a secreción puede viajar desde Golgi hacia la membrana dentro de una vesícula.",models:"Eucariota típica."},
 nucleoide:{function:"Región donde se concentra el ADN bacteriano, sin una envoltura nuclear.",example:"Una bacteria puede tener ADN y fabricar proteínas sin poseer núcleo.",models:"Procariota."},
 "pared-bacteria":{function:"Capa exterior que contribuye a la forma y resistencia mecánica de muchas bacterias; suele contener peptidoglicano.",example:"La pared no reemplaza el intercambio selectivo de la membrana.",models:"Muchas bacterias, no todas."}
};
function Mito({x,y}:{x:number;y:number}){return <g transform={`translate(${x} ${y})`}><ellipse rx="31" ry="18" fill="#fb923c" stroke="#9a3412" strokeWidth="2"/><path d="M-22 0 Q-15 -15 -8 0 T6 0 T20 0" fill="none" stroke="#9a3412" strokeWidth="3"/></g>}
function Golgi({x,y}:{x:number;y:number}){return <g transform={`translate(${x} ${y})`} fill="none" stroke="#a21caf" strokeWidth="5" strokeLinecap="round">{[-12,-4,4,12].map(i=><path key={i} d={`M-23 ${i} Q0 ${i+13} 23 ${i}`}/>)}</g>}
function Rer({x,y}:{x:number;y:number}){return <g transform={`translate(${x} ${y})`}><path d="M-27 -12 Q0 -26 22 -12 M-28 0 Q0 -14 24 0 M-27 12 Q0 -2 21 12" stroke="#2563eb" strokeWidth="5" fill="none" strokeLinecap="round"/>{[-20,-5,10,22].map(i=><circle key={i} cx={i} cy="-15" r="2.7" fill="#1e293b"/>)}</g>}
function Nucleus({x,y,r}:{x:number;y:number;r:number}){return <g><circle cx={x} cy={y} r={r} fill="#c4b5fd" stroke="#6d28d9" strokeWidth="3"/><circle cx={x} cy={y} r={r-5} fill="none" stroke="#6d28d9"/><path d={`M${x-r/2} ${y} q10 -20 18 0 t18 0`} fill="none" stroke="#7c3aed" strokeWidth="2"/><circle cx={x+5} cy={y+8} r={r/4} fill="#7c3aed"/></g>}
function Chloroplast({x,y}:{x:number;y:number}){return <g transform={`translate(${x} ${y})`}><ellipse rx="29" ry="16" fill="#86efac" stroke="#166534" strokeWidth="2"/>{[-14,0,14].map(i=><g key={i} stroke="#166534" strokeWidth="2.4"><path d={`M${i-4} -6 h8 M${i-4} 0 h8 M${i-4} 6 h8`}/></g>)}</g>}
function Anatomy({model}:{model:Model}){return model==="animal"?<>
 <path d="M37 119 C36 51 109 20 178 30 C250 13 325 54 329 120 C343 187 299 236 232 248 C156 263 64 237 40 183 Q27 150 37 119Z" fill="#fff1d6" stroke="#b45309" strokeWidth="5"/>
 <Nucleus x={184} y={116} r={40}/><Rer x={117} y={73}/><Mito x={274} y={132}/><Mito x={90} y={141}/><Golgi x={165} y={207}/><circle cx="259" cy="203" r="12" fill="#f9a8d4" stroke="#9d174d" strokeWidth="2"/>
 {[[238,54],[248,60],[255,52],[112,204],[218,180],[303,180],[78,91]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.5" fill="#334155"/>)}
 </>:model==="vegetal"?<>
 <rect x="22" y="20" width="315" height="237" rx="14" fill="#d9f99d" stroke="#3f6212" strokeWidth="9"/><rect x="43" y="41" width="273" height="195" rx="10" fill="#fef9c3" stroke="#15803d" strokeWidth="4"/>
 <rect x="130" y="82" width="117" height="113" rx="25" fill="#bae6fd" stroke="#0369a1" strokeWidth="3"/><Nucleus x={91} y={94} r={29}/><Rer x={76} y={186}/><Golgi x={179} y={220}/><Mito x={273} y={205}/><Chloroplast x={285} y={72}/><Chloroplast x={278} y={116}/><circle cx="301" cy="168" r="10" fill="#f9a8d4" stroke="#9d174d" strokeWidth="2"/>{[[119,225],[109,216],[88,149],[263,169],[305,143]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill="#334155"/>)}
 </>:<>
 <rect x="24" y="65" width="312" height="142" rx="71" fill="#c7d2fe" stroke="#4338ca" strokeWidth="8"/><rect x="42" y="79" width="276" height="114" rx="57" fill="#ecfeff" stroke="#0e7490" strokeWidth="4"/>
 <path d="M117 131 C98 93 163 89 194 115 S239 155 193 161 S111 145 149 117 S221 105 205 146 S137 172 117 131Z" fill="none" stroke="#7c3aed" strokeWidth="5"/>
 {[[79,110],[99,158],[113,95],[240,103],[254,154],[280,125],[224,177],[146,180],[68,139]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="#334155"/>)}
 </>}
export function CellAnatomyExplorer({initialModel="animal"}:{initialModel?:Model}){
 const [model,setModel]=useState<Model>(initialModel),[active,setActive]=useState<string|null>(null);
 const m=models[model],selected=m.parts.find(p=>p.id===active),info=selected?(CELL_FOUNDATIONS.find(p=>p.id===selected.id)??extra[selected.id]):undefined;
 return <section aria-label="Explorador anatómico de células" className="rounded-xl border p-3 space-y-3">
 <h3 className="font-bold text-lg">Explora las partes de la célula</h3><p>Elige un modelo. Toca un número del dibujo o su nombre para ver qué hace esa estructura.</p>
 <div role="group" aria-label="Tipos celulares" className="flex flex-wrap gap-2">{(Object.keys(models) as Model[]).map(k=><button key={k} className="tile bg-card min-h-11" aria-pressed={model===k} onClick={()=>{setModel(k);setActive(null)}}>{models[k].title}</button>)}</div>
 <h4 className="font-bold">{m.title}</h4><p>{m.description}</p>
 <svg viewBox="0 0 360 280" role="group" aria-label={"Esquema interactivo: "+m.title} className="w-full max-w-lg mx-auto rounded bg-white">
 <Anatomy model={model}/>{m.parts.map((p,i)=><g key={p.id} role="button" tabIndex={0} aria-label={"Localizar "+p.name} aria-pressed={active===p.id} onClick={()=>setActive(p.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setActive(p.id)}}} className="cursor-pointer focus:outline-none focus-visible:[&>circle]:stroke-[#0f172a]"><circle cx={p.x} cy={p.y} r="12" fill={active===p.id?"#fde047":"#ffffff"} stroke="#0f172a" strokeWidth={active===p.id?3:1.5}/><text x={p.x} y={p.y+4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" pointerEvents="none">{i+1}</text></g>)}
 </svg>
 <p className="text-sm">Esquema didáctico, no a escala ni imagen microscópica. Los colores y las formas simplificadas ayudan a localizar estructuras; no son criterios biológicos de clasificación.</p>
 <div role="group" aria-label="Lista de estructuras" className="grid grid-cols-1 sm:grid-cols-2 gap-2">{m.parts.map((p,i)=><button className="tile bg-card min-h-11 text-left" key={p.id} aria-pressed={p.id===active} onClick={()=>setActive(p.id)}>{i+1}. {p.name}</button>)}</div>
 <div aria-live="polite" className="rounded border p-3 space-y-1">{selected&&info?<><h4 className="font-bold">{selected.name}</h4><p><strong>Función:</strong> {info.function}</p><p><strong>Ejemplo:</strong> {info.example}</p><p><strong>Presencia:</strong> {info.models}</p></>:<p>Selecciona una estructura para descubrir su función.</p>}</div>
 </section>;
}

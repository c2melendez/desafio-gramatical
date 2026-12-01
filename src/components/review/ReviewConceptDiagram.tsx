import {useId} from "react";
// Schematic models, not micrographs or scale diagrams. Text equivalents are in the adjacent bridge.
// Visual elements are added only when the learner reveals the corresponding conceptual relation.
const labels:Record<string,readonly string[]>={
 "IP-A1":["Tema","Detalles","Propósito"],"IP-A2":["Clientes","Puestos"],"IP-A3":["Cambio","Límite","Propósito"],
 "CE-A1":["Organización","Multiplicación"],"CE-A2":["Modelo A","Modelo B"],"CE-A3":["Información","Estructura","Producto"],"CE-A4":["Compartidos","Hoja","Otro modelo"]
};
export function ReviewConceptDiagram({taskId,shown}:{taskId:string;shown:number}){
 const titleId=useId();
 const nodes=labels[taskId];if(!nodes)return null;
 const cell=taskId==="CE-A2"||taskId==="CE-A4";
 const process=taskId==="CE-A3";
 const converge=taskId==="IP-A2"||taskId==="IP-A3";
 const contrast=taskId==="CE-A1";
 const tokens:Record<string,readonly string[]>={"IP-A1":["Semillas","Medios","Siembra"],"IP-A2":["Recipientes","Bolsas"],"IP-A3":["Sábado","Otros días","Acceso"],"CE-A1":["Organización","Dependencia"]};
 const count=Math.max(0,Math.min(shown,nodes.length));
 const x=(i:number)=>nodes.length===2?100+i*200:70+i*130;
 return <figure className="rounded-lg border border-foreground p-2">
 <svg role="img" aria-labelledby={titleId} viewBox="0 0 400 180" className="w-full max-h-64 text-foreground">
 <title id={titleId}>{(cell?"Modelos celulares esquemáticos":process?"Proceso de traducción":"Mapa de relaciones")+"; "+count+" de "+nodes.length+" relaciones visibles. Equivalente textual debajo."}</title>
 {taskId==="CE-A4"?<>
 {count>=1&&<g><rect x="36" y="4" width="328" height="27" rx="8" fill="none" stroke="currentColor"/><text x="200" y="21" textAnchor="middle" fontSize="11" fill="currentColor">Compartidos: núcleo, ADN y mitocondrias</text></g>}
 {count>=2&&<g transform="translate(100 92)"><rect x="-69" y="-48" width="138" height="96" rx="8" fill="none" stroke="currentColor" strokeWidth="3"/><rect x="-59" y="-38" width="118" height="76" rx="9" fill="#dbeafe" stroke="#2563eb" strokeWidth="2"/><circle r="14" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="2"/><ellipse cx="-36" cy="20" rx="15" ry="7" fill="#86efac" stroke="#166534"/><ellipse cx="36" cy="20" rx="15" ry="7" fill="#86efac" stroke="#166534"/><ellipse cx="33" cy="-20" rx="13" ry="7" fill="#fde68a" stroke="#92400e"/><text x="0" y="65" textAnchor="middle" fontSize="11" fill="currentColor">Hoja: pared y cloroplastos</text></g>}
 {count>=3&&<g transform="translate(300 92)"><ellipse rx="64" ry="48" fill="#dbeafe" stroke="#2563eb" strokeWidth="3"/><circle r="21" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="3"/><ellipse cx="-37" cy="20" rx="13" ry="7" fill="#fde68a" stroke="#92400e"/><ellipse cx="37" cy="-19" rx="13" ry="7" fill="#fde68a" stroke="#92400e"/><text x="0" y="65" textAnchor="middle" fontSize="11" fill="currentColor">Otro: sin pared ni cloroplastos</text></g>}
 </>:cell?<>
 {count>=1&&<g transform="translate(100 73)">
 {taskId==="CE-A4"?<><rect x="-69" y="-48" width="138" height="96" rx="8" fill="none" stroke="currentColor" strokeWidth="3"/><rect x="-59" y="-38" width="118" height="76" rx="9" fill="#dbeafe" stroke="#2563eb" strokeWidth="2"/><circle r="14" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="2"/>{[-36,36].map(a=><ellipse key={a} cx={a} cy="20" rx="15" ry="7" fill="#86efac" stroke="#166534"/>)}</>:<><rect x="-66" y="-34" width="132" height="68" rx="34" fill="#dbeafe" stroke="#2563eb" strokeWidth="3"/><path d="M-32 7 Q-52 -20 -7 -13 T25 12 T-22 12" fill="none" stroke="#6d28d9" strokeWidth="3"/>{[-40,-14,15,40].map((a,i)=><circle key={a} cx={a} cy={i%2?20:-19} r="3" fill="#334155"/>)}</>}
 </g>}
 {count>=2&&<g transform="translate(300 73)"><ellipse rx="64" ry="48" fill="#dbeafe" stroke="#2563eb" strokeWidth="3"/><circle r="21" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="3"/><ellipse cx="-37" cy="20" rx="13" ry="7" fill="#fde68a" stroke="#92400e"/><ellipse cx="37" cy="-19" rx="13" ry="7" fill="#fde68a" stroke="#92400e"/></g>}
 </>:<>
 {nodes.map((_,i)=>!converge&&!contrast&&i>0&&i<count?<path key={i} d={`M${x(i-1)+46} 72 H${x(i)-46} m-7 -5 l7 5 -7 5`} fill="none" stroke="currentColor" strokeWidth="2"/>:null)}
 {converge&&count===nodes.length&&<g stroke="currentColor" fill="none" strokeWidth="2">{nodes.map((name,i)=><path key={name} d={`M${x(i)} 105 L200 125`}/>)}</g>}
 {converge&&count===nodes.length&&<text x="200" y="139" textAnchor="middle" fontSize="12" fill="currentColor">{taskId==="IP-A2"?"Efecto común":"Síntesis fiel"}</text>}
 {nodes.map((name,i)=><g key={name} transform={`translate(${x(i)} 72)`}>
 <rect x="-44" y="-31" width="88" height="62" rx="12" fill={i<count?"#dbeafe":"none"} stroke={i<count?"#2563eb":"currentColor"} strokeDasharray={i<count?undefined:"4 4"}/>
 <text textAnchor="middle" y="5" fontSize="11" fill={i<count?"#1e3a8a":"currentColor"}>{i<count?(process?["ARNm","Ribosoma","Proteína"][i]:tokens[taskId]?.[i]??"✓"):"?"}</text></g>)}
 </>}
 {taskId!=="CE-A4"&&nodes.map((name,i)=><text key={name} x={x(i)} y={converge?165:146} textAnchor="middle" fontSize="13" fill="currentColor">{i<count?name:"Por explorar"}</text>)}
 </svg><figcaption className="text-xs text-muted-foreground">{cell?"Modelo esquemático, no a escala.":"Relaciones del razonamiento."} Los detalles se revelan en las tarjetas siguientes.</figcaption></figure>;
}

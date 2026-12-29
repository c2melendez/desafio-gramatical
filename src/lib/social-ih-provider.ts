import {socialM3Pool} from "./social-m3";
import type {ScienceItem} from "./science-m1";

const projects=["la imprenta federal","el correo del istmo","el puente entre provincias","la escuela de agrimensura","el camino al puerto","el archivo común","el servicio de postas","la oficina de aduanas","la gaceta federal","el registro de tierras"];
const actions=["el cabildo recibe el pliego","la plaza escucha la lectura","el archivo registra la copia","los delegados reciben el aviso","la imprenta entrega el bando","la escuela recibe la circular","el secretario asienta la noticia","los regidores discuten el aviso","la comisión remite su informe","los vecinos conocen el acuerdo"];
const docs=[
 ["solicita elegir diputados para un congreso","Convocatoria de 1821","preparar la representación provincial"],
 ["declara la independencia absoluta respecto de México y de otras potencias","Declaración de 1823","formalizar la ruptura del vínculo con México"],
 ["promulga las reglas constitucionales de la Federación","Constitución de 1824","establecer el marco de gobierno federal"],
 ["deja constancia de que llegó una copia del acta al cabildo","Acuse municipal de 1821","documentar la recepción local del acuerdo"]
];
const cues=[
 ["se pide a las provincias nombrar representantes","se rechaza la dependencia de México","se fijan constitucionalmente los poderes federales","el municipio confirma la entrega del pliego"],
 ["se convoca a las provincias a elegir delegados","se proclama la separación del Imperio mexicano","se sanciona el texto constitucional federal","se registra la llegada del acta a la localidad"],
 ["se solicitan elecciones para una futura asamblea","se declara roto el lazo político con México","se organiza la república mediante una constitución federal","la secretaría local consigna que recibió la copia"]
];
// Indicios de aplicación para los contrastes en que la ficha B es el foco.
const effects=[
 ["ordena remitir los nombres de los diputados electos para integrar el congreso","niega que México pueda gobernar estas provincias después de la anexión","distribuye constitucionalmente las competencias entre los estados y el poder central","certifica la entrega de la copia al secretario municipal"],
 ["dispone elecciones en los pueblos que aún no tienen voz en la asamblea","rechaza que el gobierno mexicano conserve jurisdicción sobre las provincias","establece por vía constitucional las atribuciones del poder legislativo federal","indica la hora en que el ayuntamiento recibió la comunicación"],
 ["pide credenciales a los delegados que hablarán en nombre de las provincias","desconoce toda obligación de obediencia política al trono mexicano","define en la constitución cómo se designa al ejecutivo federal","firma un recibo por la entrega del acta al archivo del cabildo"],
 ["llama a designar representantes antes de debatir la futura organización política","afirma que las provincias ya no forman parte de México","delimita por mandato constitucional las funciones de la justicia federal","anota la llegada del pliego sin pronunciarse sobre su contenido"],
 ["fija una fecha para que los diputados de cada territorio concurran a deliberar","excluye el dominio de México al proclamar la soberanía de las provincias","determina en la constitución qué materias corresponden al congreso federal","da fe de que el alcalde recibió el documento remitido desde Guatemala"],
 ["encarga a las provincias elegir delegados para decidir su forma de gobierno","proclama que ninguna autoridad del Estado mexicano ejerce soberanía en las provincias","ordena mediante la constitución cómo cooperan los poderes federales","identifica al mensajero que efectuó la entrega de las copias al cabildo"]
];
const funds=["faltaban aportes","se completaron los aportes"],legal=["seguía en disputa la competencia para firmar","se resolvió quién tenía competencia para firmar"];
const categories=["Dos obstáculos","Solo uno político","Solo uno fiscal","Ninguno de los dos"];
const decisions=["Persistían la falta de fondos y el conflicto de autoridad.","Quedaba la disputa de autoridad, con los fondos completos.","Faltaban fondos, con la competencia ya resuelta.","Tanto la financiación como la competencia estaban resueltas."];
function design(stage:number,n:number){
 if(stage===1){
  const a=16+n%8,b=a+1+Math.floor(n/8)%6,c=Math.min(30,b+1+n%3);
  const dates=[[a,b,c],[b,a,c],[c,a,b],[b,c,a],[a,c,b],[c,b,a]][(n*5+Math.floor(n/6))%6];
  const labels=['A','B','C'],rows=dates.map((d,i)=>labels[i]+' ('+d+'): '+actions[(n+i*3)%10]);
  const sequence=[0,1,2].sort((x,y)=>dates[x]-dates[y]).map(i=>labels[i]);
  const [x,y,z]=sequence;
  const options=[[x,y,z],[y,x,z],[x,z,y],[z,y,x]].map(v=>v.join(' → '));
  const concept=['Primero A','Primero B','Primero C','Inicio simultáneo'];
  const key=labels.indexOf(x);
  return {prompt:'Tras el acuerdo del 15 de septiembre de 1821, un archivo simulado recoge estas noticias en distintas localidades durante septiembre. '+rows.join('. ')+'. Ordena las fichas de la más antigua a la más reciente.',options,correct:0,concept,key,why:'El acuerdo precede a las noticias. Al comparar los días '+[a,b,c].join(', ')+' se obtiene '+options[0]+'.',labels:['Primera ficha','Secuencia completa']};
 }
 if(stage===2){
  const i=n%4,j=(i+1+Math.floor(n/4)%3)%4;
  const v=Math.floor(n/12),first=(v%2===0);
  const target=first?cues[Math.floor(v/2)%3][i]:effects[Math.floor(v/2)][i];
  const records=[target,Math.floor(v/6)===0?docs[j][0]:cues[Math.floor(v/6)-1][j]];
  if(!first)records.reverse();
  const focus=first?'A':'B';
  return {prompt:'En la exposición sobre la Independencia, dos fichas resumen documentos distintos. A: '+records[0]+'. B: '+records[1]+'. Determina la función de '+focus+' sin atribuirle el efecto de la otra ficha.',options:docs.map(d=>d[2]),correct:i,concept:docs.map(d=>d[1]),key:i,why:'La ficha '+focus+' indica que '+target+'. Su función es '+docs[i][2]+'. La otra corresponde a '+docs[j][1]+'.',labels:['Documento de '+focus,'Efecto documentado']};
 }
 const k=(n%4+Math.floor(n/4))%4;
 const day=2+Math.floor(n/10),month=['marzo','abril','mayo'][n%3];
 const needed=20+Math.floor(n/4)*2,paid=needed-(k%2?0:2+n%7);
 const money=funds[k%2],power=legal[Math.floor(k/2)];
 const p='Expediente federal simulado sobre '+projects[n%10]+'. El '+day+' de '+month+' se aplazó la apertura. ';
 const a='Tesorería recibió '+paid+' de los '+needed+' pesos requeridos. ';
 const b=k<2?'El Estado y la Federación aún se atribuían en exclusiva la firma del permiso. ':'Un convenio aceptado por ambas partes asignó la firma del permiso al Estado. ';
 return {prompt:p+(n%2?a+b:b+a)+'¿Qué obstáculos seguían documentados ese día, sin inferir otras causas?',options:decisions,correct:k,concept:categories,key:k,why:'De '+needed+' pesos se reunieron '+paid+'. En este expediente '+money+' y '+power+'. '+decisions[k]+' El aplazamiento por sí solo no prueba su causa.',labels:['Tipo de dificultad pendiente','Balance de las dos fuentes']};
}
function adapt(q:ScienceItem,index:number):ScienceItem{
 const stage=q.cognitiveStage,slot=['quiz','construir','clasificar'].indexOf(q.mode);
 const n=index*3+slot;
 const {prompt,options,correct,concept,key,why,labels}=design(stage,n);
 const rotate=(v:string[],k:number)=>v.slice(k).concat(v.slice(0,k));
 const choices=rotate(options,(n*3+Math.floor(n/3)+Math.floor(n/9))%4),terms=rotate(concept,(n+Math.floor(n/3)+Math.floor(n/15))%4);
 const expected=options[correct],name=concept[key];
 const statements=rotate([expected,options[(correct+1)%4],options[(correct+2)%4]],(index+stage)%3);
 const msg=(v:string[],right:string)=>v.map(x=>x===right?why:'Revisa «'+x+'». '+why);
 return {...q,prompt,concept:name,expected,options:choices,answerIndex:choices.indexOf(expected),
  assertions:statements.map(text=>({text:'Conclusión propuesta · '+text,truth:text===expected})),
  steps:[{label:labels[0],choices:terms,answerIndex:terms.indexOf(name)},{label:labels[1],choices,answerIndex:choices.indexOf(expected)}],
  family:'IH-0'+stage+'-'+q.mode,operation:['ordenar','distinguir efectos','contrastar dos fuentes'][stage-1],
  requiredEvidence:[['fecha','acción'],['ficha','acto','efecto'],['fondos','autoridad','contraste','alcance']][stage-1],
  oracle:{concept:name,property:expected,scenario:prompt},explanation:why,formula:name+' → '+expected,
  causalFeedback:{optionExplanations:msg(choices,expected),stepOptionExplanations:[msg(terms,name),msg(choices,expected)]}};
}
export function socialIHPool(...args:Parameters<typeof socialM3Pool>){
 const prior=socialM3Pool(...args);
 return args[1]==='Independencia'?prior.map(adapt):prior;
}

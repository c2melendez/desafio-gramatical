import type {ScienceItem} from "./science-m1";

const storage=["glucógeno","triglicéridos","fosfolípidos","almidón"];
const functions=["reserva de carbohidratos en animales","reserva de lípidos neutros","estructura lipídica de membrana","reserva de carbohidratos en plantas"];

const clues=["polímero de glucosa de reserva animal","grasas neutras con tres ácidos grasos","lípidos con cabeza fosfatada en una bicapa","mezcla vegetal de amilosa y amilopectina"];
const functionsP=["solo actividad catalítica","solo función de soporte","ambas funciones","ninguna de las dos funciones con estos datos"];
const functionsD=["coincidencia local sin dato de producto","diferencia local sin dato de producto","coincidencia local y cantidades distintas","diferencia local y cantidades iguales"];
const rotate=(a:string[],i:number)=>[...a.slice(i%4),...a.slice(0,i%4)];
export function biomolecule(q:ScienceItem,i:number):ScienceItem{
 const mode=["quiz","clasificar","construir"].indexOf(q.mode);
 const r=3*i+mode,k=(r+Math.floor(r/4))%4;
 let scenario:string,names:string[],answers:string[],why:string;
 if(q.level==="principiante"){
  const mg=2+Math.floor(r/4);
  const other=(k+1+mg%3)%4, high=(mg+k)%2===0, alt=mg+(high?-1:2);
  const pair=[mg+" mg de "+clues[k],alt+" mg de "+clues[other]];
  if((mg+mode)%3===0)pair.reverse();
  scenario="En una muestra se detectan "+pair.join(" y ")+". Analiza únicamente el componente de "+(high?"mayor":"menor")+" masa.";
  names=storage;answers=functions;
  why="Al comparar "+mg+" y "+alt+" mg, corresponde elegir "+mg+" mg. La descripción «"+clues[k]+"» identifica "+names[k]+". La cantidad indica masa, no determina la clase química.";
 }else if(q.level==="intermedio"){
  const a=2+Math.floor(r/4),b=k===0||k===2?a*3:a,c=k===1||k===2;
  scenario="En el mismo intervalo, el producto pasa de "+a+" unidades sin R a "+b+" con R. Una fibra se deforma sin R y "+(c?"conserva su forma":"también se deforma")+" con R.";
  names=["solo aumenta la producción","solo mejora la resistencia","mejoran ambos indicadores","no mejora ningún indicador"];
  answers=functionsP;
  why=(a===b?"La producción no varía.":"El aumento de producto en igual tiempo apoya una función enzimática.")+(c?" La fibra protegida aporta evidencia de soporte.":" La deformación persiste, sin evidencia de soporte.");
 }else{
  const n=20+Math.floor(r/4),matched=k%2===0;
  scenario="Se comparan "+n+" posiciones de una región de ADN y coinciden "+(matched?n:n-1)+". "+(k<2?"No se cuantificó el producto.":k===2?"Las cantidades del producto son 4 y 7 unidades.":"Las cantidades del producto son 6 y 6 unidades.");
  names=["todas iguales, sin medición adicional","una distinta, sin medición adicional","todas iguales, producto desigual","una distinta, producto igual"];
  answers=functionsD;
  why=(matched?"Coinciden todas las posiciones examinadas.":"Una posición difiere en el tramo leído.")+(k<2?" Falta la medición del producto.":k===2?" Cuatro y siete son cantidades distintas.":" Ambas cantidades son seis.")+" Estos datos no establecen causalidad ni describen el resto del ADN.";
 }
 const concept=names[k],expected=answers[k],options=rotate(answers,(r*3+Math.floor(r/7))%4);
 const group=rotate([k,(k+1)%4,(k+3)%4].map(x=>answers[x]),(i+Math.floor(i/7))%3);
 const choices=rotate(names,Math.floor(r/3)+mode);
 const prompt=scenario+" "+["¿Qué interpretación respaldan los datos?","Juzga cada interpretación solo según el registro.","Elige la identificación y después su interpretación."][mode];
 return {...q,concept,expected,prompt,formula:concept+" → "+expected,explanation:why+" La interpretación respaldada es «"+expected+"».",
  family:"BM-"+q.level+"-"+k,oracle:{concept,property:expected,scenario},options,answerIndex:options.indexOf(expected),
  assertions:group.map(text=>{
   const negative=(i+Math.floor(i/5))%2===1&&text===answers[(k+1)%4];
   return {text:(negative?"Los datos descartan esta interpretación: ":"El registro respalda esta interpretación: ")+text+".",truth:negative?text!==expected:text===expected};
  }),
  steps:[{label:"Identificación o lectura de datos",choices,answerIndex:choices.indexOf(concept)},{label:"Interpretación respaldada",choices:options,answerIndex:options.indexOf(expected)}]};
}

import {biomolecule} from "./biomolecules";
import {scienceCE01FullCandidatePool as prior} from "./science-cell-ce01-provider";
import type {ScienceItem} from "./science-m1";

// Retain stable IDs. Distinguish the repeated first-stage construction cases
// by the evidence the learner has to interpret, not by their serial number.
const contexts=[
 ["Entre dos moléculas, una conserva el mensaje hereditario de la célula durante generaciones y la otra lo lleva al ribosoma. Identifica la primera.",
  "Una familia comparte una región cromosómica con instrucciones para un producto funcional. Identifica la unidad completa, en lugar de una de sus versiones.",
  "Dos hermanos tienen versiones diferentes de un mismo gen. Identifica cada versión individual, en lugar de la combinación del par.",
  "Una ficha de un organismo indica Bb y plumaje negro. Identifica lo que describe Bb, sin usar el color como criterio.",
  "Dos plantas con la misma combinación de alelos alcanzan alturas distintas según la luz disponible. Clasifica el dato medido en centímetros.",
  "En una especie con 18 cromosomas por célula corporal se originan gametos de nueve. Identifica la división reductora.",
  "En el mismo lugar de dos copias de material hereditario se documenta una base distinta tras la copia. Identifica el cambio, no la molécula.",
  "Una copia transitoria de la información de un gen llega al ribosoma para dirigir la síntesis de una proteína. Identifica la copia.",
  "Una estructura condensada contiene muchas unidades hereditarias y proteínas asociadas. Identifica el conjunto visible en división.",
  "La ficha de un eritrocito registra A presente y B ausente. Identifica el sistema de clasificación que emplea esos dos marcadores."],
 ["Una célula conserva su archivo hereditario tras degradarse los mensajes temporales. Identifica el polímero que mantiene las instrucciones, sin confundirlo con su empaquetamiento.",
  "Dos versiones causan diferencias en un producto funcional. El mapa señala el segmento completo que especifica el producto y no distingue versiones. Identifica ese segmento.",
  "En una población hay tres variantes de un mismo locus, aunque cada individuo diploide lleva dos copias. Clasifica cada una de las tres variantes.",
  "Dos individuos con idéntico aspecto difieren en que uno es homocigoto y el otro heterocigoto. Clasifica el dato que permite distinguirlos.",
  "Una misma constitución hereditaria da colores distintos a dos temperaturas. Identifica el nivel al que se manifiesta la diferencia de color.",
  "En una especie diploide se separan primero los homólogos y luego las cromátidas. El número de juegos se reduce a uno. Identifica el proceso completo.",
  "Una célula conserva el número de cromosomas, pero una región pierde dos bases respecto al original. Identifica el tipo general de alteración.",
  "Hay varias copias temporales de una instrucción. Una sirve de plantilla al ribosoma y otra molécula le aporta aminoácidos. Identifica la plantilla.",
  "Tras duplicarse el material hereditario se observan dos cromátidas hermanas unidas. Identifica la unidad que se cuenta como una mientras siguen unidas.",
  "Dos muestras tienen el mismo marcador D y difieren en los antígenos A y B de sus eritrocitos. Identifica el sistema que explica la diferencia.",
  "Una región codificante y otra sin función codificante pertenecen a la misma molécula hereditaria de una célula. Identifica el material que incluye ambas.",
  "En un mapa se distinguen una estructura con cientos de segmentos y un tramo concreto que especifica un ARN funcional. Identifica el tramo, no el ARN resultante.",
  "Un rasgo depende de dos copias en un locus. La pregunta se refiere solo a la versión heredada de un progenitor y no al par. Clasifica esa versión.",
  "El rasgo recesivo no aparece, pero la ficha indica que hay una copia dominante y otra recesiva. Identifica la clase de información aportada por la ficha.",
  "Un informe compara masa y pigmentación con los pares de variantes de cada individuo. Identifica la categoría común a las dos mediciones observables."]
];
function refine(q:ScienceItem):ScienceItem{
 const k=q.level==='intermedio'?0:q.level==='avanzado'?1:-1;
 const context=k>=0&&q.mode==='construir'&&q.id.startsWith('science-m1-')?contexts[k][q.index]:undefined;
 if(context)return {...q,prompt:context+" Selecciona el concepto y su propiedad.",explanation:context+" La evidencia apunta a «"+q.concept+"» porque "+q.expected+".",formula:q.concept+" → "+q.expected};
 const prompt=q.prompt.replaceAll(".. ",". ");
 return prompt===q.prompt?q:{...q,prompt};
}
export function scienceCE01FullCandidatePool(...args:Parameters<typeof prior>){
 const rows=prior(...args);
 if(args[0]==="Biología"&&args[1]==="Biomoléculas")return rows.map(biomolecule);
 return args[0]==="Biología"&&args[1]==="Genética"?rows.map(refine):rows;
}

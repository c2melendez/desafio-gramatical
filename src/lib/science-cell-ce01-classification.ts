// Isolated CE-01 classification successors. No activation or PASS.
// The other two observations remain byte-identical to the historical R147 item.
import type {Level} from "./grammar";
import {cellR147Classification} from "./science-cell-r147-candidate";
const cases:Record<Level,readonly (readonly [string,string,string,string,string])[]>={
 principiante:[
 ["un ciliado aislado ingiere alimento y expulsa residuos sin órganos","unidad estructural y funcional","necesidad de tejidos para toda función vital","La actividad del organismo se realiza en una sola célula, sin tejidos.","unidad funcional"],
 ["en una cámara se sigue una bacteria individual hasta que aparecen dos descendientes","procedencia de células nuevas a partir de otras células","formación de células sin progenitor","El seguimiento registra la célula inicial y sus descendientes por división.","procedencia celular"],
 ["una partícula con cubierta proteica se multiplica solamente en células susceptibles y no tiene citoplasma propio","entidad acelular dependiente de hospedero","organismo celular con metabolismo propio","La ausencia de citoplasma y la dependencia de hospedero son incompatibles con organización celular propia.","límite acelular"]
 ],
 intermedio:[
 ["un cultivo de protistas individuales mantiene intercambio de sustancias y cada unidad responde al medio aunque no haya tejidos","unidad estructural y funcional","dependencia obligatoria de órganos diferenciados","Las funciones observadas pertenecen a cada unidad celular; no requieren órganos.","unidad funcional"],
 ["se marcan dos células iniciales con señales distintas y se observa la separación de sus descendientes conservando la señal correspondiente","procedencia de células nuevas a partir de otras células","aparición de células independientes de las unidades iniciales","La señal y el seguimiento de las divisiones permiten relacionar descendientes y progenitoras.","procedencia celular"],
 ["una preparación sin células conserva partículas con genoma pero no aumenta su número; al añadir células susceptibles se producen partículas nuevas sin ribosomas propios","entidad acelular dependiente de hospedero","multiplicación por división de unidades celulares propias","La producción de partículas requiere maquinaria de las células susceptibles; no es división celular.","límite acelular"]
 ],
 avanzado:[
 ["en un medio adecuado un protista aislado conserva movimiento dirigido e intercambio; un extracto sin unidades intactas no mantiene ambas funciones coordinadas","unidad estructural y funcional","suficiencia de componentes aislados para toda actividad coordinada","El contraste apoya que la unidad celular organizada integra funciones, sin afirmar que toda función requiera células intactas.","unidad funcional"],
 ["dos cámaras cerradas contienen igual número inicial de células; solo en una se registran sucesivas divisiones y se puede asociar cada unidad final a una inicial","procedencia de células nuevas a partir de otras células","prueba de origen espontáneo por el aumento de recuento","La observación del linaje, no el recuento aislado, sustenta la procedencia celular.","procedencia celular"],
 ["una fracción conserva partículas con cápside y genoma sin ribosomas; produce descendencia solo en cultivos susceptibles con maquinaria de traducción funcional","entidad acelular dependiente de hospedero","organización celular con traducción propia","La falta de ribosomas y la necesidad de traducción hospedera sustentan organización acelular dependiente.","límite acelular"]
 ]
};
export function cellCE01ClassificationCandidates(level:Level){
 return cellR147Classification(level).slice(0,3).map((old,i)=>{
  const [visible,valid,invalid,reason,concept]=cases[level][i];
  const p=/^(Tres registros independientes de .+?: A\) )(.+)(; B\) .+; C\) .+\. Clasifica cada atribución como verdadera o falsa\.)$/.exec(old.prompt);
  const f=/^Registro A: .+? (Registro B: .+ Registro C: .+)$/.exec(old.explanation);
  if(!p||!f||old.assertions.length!==3)throw Error("invalid CE-01 predecessor "+old.id);
  const truth=old.assertions[0].truth,attribution=truth?valid:invalid;
  const a={...old.assertions[0],text:"Registro A: la función o rasgo indicado corresponde a "+attribution+".",truth};
  const feedback="Registro A: "+(truth?"Verdadero. ":"Falso. ")+reason+" "+(truth?"La atribución coincide.":"La atribución propuesta no explica la evidencia; corresponde a "+valid+".");
  const successor={...old,prompt:p[1]+visible+p[3],assertions:[a,...old.assertions.slice(1)],explanation:feedback+" "+f[1],
   concept:[concept,...old.concept.split(" / ").slice(1)].join(" / "),
   family:"cell-ce01-classification-"+i,
   formula:"Registro A: "+visible+" → "+valid+" | "+old.formula.split(" | ").slice(1).join(" | ")};
  return {id:old.id,predecessor:old,successor,objective:"CE-01",semantic_status:"REVIEW"} as const;
 });
}

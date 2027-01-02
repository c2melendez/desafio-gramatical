import {AdequacyCard,adequacyPool} from "./AdequacyCard";
import {HypernymyCard,hypernymyPool} from "./HypernymyCard";
import {HomonymyCard,homonymyPool} from "./HomonymyCard";
import {MorphosyntaxCard,morphosyntaxPool} from "./MorphosyntaxCard";
import {CohesionCard,cohesionPool} from "./CohesionCard";
import {SynonymCard,synonymPool} from "./SynonymCard";
import {CategoryCard} from "./CategoryCard";
import {categoryPool} from "@/lib/category-pool";
import {writingPool} from "@/lib/writing";
import {ErrorHunter,ConnectorGame,ExpertEditor} from "./WritingGames";
import {socialIHPool} from "@/lib/social-ih-provider";
import {useMemo,useState,type ComponentProps} from "react";
import type {Level,Mode} from "@/lib/grammar";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
import {scienceCE01FullCandidatePool} from "@/lib/science-ge-provider";
import {R173_PREDECESSORS} from "@/lib/math-operations-r173-candidate";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MathExerciseCardR181} from "@/components/games/MathExerciseCardR181";
import {ScienceExerciseCard} from "@/components/games/ScienceExerciseCard";
import {teacherGameScopes,type TeacherGameScope} from "@/lib/teacher-game-scopes";
import {readingPool,type ReadingChallenge} from "@/lib/reading";
import {ReadingDetective,ReadingReconstruct,ReadingInference} from "@/components/games/ReadingGames";
import {createProportionsPreviewProvider,type ProportionsGameCandidate} from "../../../qa/certification/rdg/proportions-game-preview";

type ReadingCandidate=ComponentProps<typeof ReadingInference>["item"];
type CandidateScope="Fracciones · candidatos"|"Proporciones · candidatos"|"Idea principal · candidatos"|"Vocabulario en contexto · candidatos";
const vocabularyScope="Vocabulario en contexto · dos y tres fuentes";
type ReviewScope="Adecuación y referente"|"Hiperonimia"|"Homonimia y polisemia"|"Morfosintaxis"|"Cohesión y coherencia"|"Sinónimos y antónimos"|"Categorías gramaticales"|"Análisis de textos"|"Lectura comparada"|"Lenguaje figurado"|"Lectura crítica"|"Inferencias"|"Vocabulario en contexto"|"Porcentajes"|TeacherGameScope|CandidateScope|typeof vocabularyScope;
declare const ADM_TEACHER_CANDIDATE_BATCH:{percentages:readonly ProportionsGameCandidate[];fractions:readonly ProportionsGameCandidate[];proportions:readonly ProportionsGameCandidate[];idea:readonly ReadingCandidate[];vocabulary:readonly ReadingCandidate[];contrasts:readonly ReadingCandidate[]};
const batch=typeof ADM_TEACHER_CANDIDATE_BATCH==="undefined"?{percentages:[],fractions:[],proportions:[],idea:[],vocabulary:[],contrasts:[]}:ADM_TEACHER_CANDIDATE_BATCH;
const selectedProportions=createProportionsPreviewProvider([...batch.proportions,...batch.percentages]);
const MathCandidateCard=createProportionsPreviewProvider([...batch.proportions,...batch.fractions]).Card;
const candidateScopes:CandidateScope[]=["Proporciones · candidatos","Idea principal · candidatos","Vocabulario en contexto · candidatos"];


const levels=[{value:"principiante",label:"Básico",target:30},{value:"intermedio",label:"Intermedio",target:50},{value:"avanzado",label:"Avanzado",target:70}] as const;
const modes=[{value:"clasificar",label:"Clasificar"},{value:"quiz",label:"Selección única"},{value:"construir",label:"Construir"}] as const;

// The same providers and card selection as the native game routes. No history,
// score, rotation, admissions or certification writes from this review view.
export function TeacherGameReview(){
 const [scope,setScope]=useState<ReviewScope>("Operaciones");
 const [level,setLevel]=useState<Level>("principiante");
 const [mode,setMode]=useState<Mode>("clasificar");
 const [index,setIndex]=useState(0);
 const [revision,setRevision]=useState(0);
 const [done,setDone]=useState(false);
 const pool=useMemo(()=>{
   if(scope==="Adecuación y referente")return {kind:"adequacy" as const,rows:adequacyPool(level,mode)};
   if(scope==="Hiperonimia")return {kind:"hypernymy" as const,rows:hypernymyPool(level,mode)};
   if(scope==="Homonimia y polisemia")return {kind:"homonymy" as const,rows:homonymyPool(level,mode)};
   if(scope==="Morfosintaxis")return {kind:"morphosyntax" as const,rows:morphosyntaxPool(level,mode)};
   if(scope==="Cohesión y coherencia")return {kind:"cohesion" as const,rows:cohesionPool(level,mode)};
   if(scope==="Sinónimos y antónimos")return {kind:"synonyms" as const,rows:synonymPool(level,mode)};
   if(scope==="Categorías gramaticales")return {kind:"categories" as const,rows:categoryPool(level,mode)};
   if(scope==="Análisis de textos"||scope==="Lectura comparada"||scope==="Lenguaje figurado"||scope==="Lectura crítica"||scope==="Inferencias"||scope==="Vocabulario en contexto")return {kind:"vocabulary" as const,rows:readingPool(level,scope,mode)};
   if(scope===vocabularyScope)return {kind:"reading-contrast" as const,rows:batch.contrasts.filter(q=>q.level===level)};
   if(scope==="Fracciones · candidatos")return {kind:"proportions-candidate" as const,rows:batch.fractions.filter(q=>q.level===level&&q.mode===mode)};
   if(scope==="Proporciones · candidatos")return {kind:"proportions-candidate" as const,rows:batch.proportions.filter(q=>q.level===level&&q.mode===mode)};
   if(scope==="Idea principal · candidatos"||scope==="Vocabulario en contexto · candidatos"){
    const rows=scope==="Idea principal · candidatos"?batch.idea:batch.vocabulary;
    return {kind:"reading-candidate" as const,rows:mode==="quiz"?rows.filter(q=>q.level===level):[]};
   }
   if((scope==="Proporciones"&&batch.proportions.length)||(scope==="Porcentajes"&&batch.percentages.length))
    return {kind:"selected-proportions" as const,rows:selectedProportions.pool("Aritmética",scope,level,mode)};
   const selected=teacherGameScopes.find(s=>s.name===scope)!;
   if(selected.name==="Conectores"||selected.name==="Corrección"||selected.name==="Organización textual"||selected.name==="Elisión y adición"||selected.name==="Generalización e integración")return {kind:"writing" as const,rows:writingPool(level,selected.name,mode)};
   if(selected.name==="Independencia")return {kind:"science" as const,rows:socialIHPool(selected.topic,selected.name,level,mode)};
   return selected.kind==="math"
    ? {kind:"math" as const,rows:mathM3R197CandidatePool(selected.topic,selected.name,level,mode)}
    : {kind:"science" as const,rows:scienceCE01FullCandidatePool(selected.topic,selected.name,level,mode)};
 },[scope,level,mode]);
 const reviewing=pool.kind==="proportions-candidate"||pool.kind==="reading-candidate";
 const target=pool.kind==="proportions-candidate"?levels.find(x=>x.value===level)!.target:scope===vocabularyScope?({principiante:5,intermedio:12,avanzado:19})[level]:reviewing?(scope==="Idea principal · candidatos"?({principiante:7,intermedio:12,avanzado:17})[level]:({principiante:1,intermedio:3,avanzado:3})[level]):levels.find(x=>x.value===level)!.target;
 function selectScope(next:ReviewScope){
  setScope(next);
  if(next===vocabularyScope||next==="Idea principal · candidatos"||next==="Vocabulario en contexto · candidatos")setMode("quiz");
  choose(0);
 }
 const ids=pool.rows.map(q=>q.id);
 const unique=new Set(ids).size===ids.length;
 function choose(i:number){setIndex(i);setRevision(r=>r+1);setDone(false);}
 function advance(){if(index+1<pool.rows.length)choose(index+1);else setDone(true);}
 const item=pool.rows[index];
 const cardKey=(item?.id??"empty")+":"+revision;
 return <main id="contenido-principal" className="mx-auto max-w-3xl px-4 py-6 space-y-5">
  <h1 className="text-3xl font-black">Revisión integral de Juegos</h1>
  <p>Recorre cada reactivo del banco de juego utilizado por la aplicación, sin selección aleatoria. Puedes probar sus alternativas y volver a cualquier ID. La revisión conserva el historial del estudiante y no concede certificación. En Vocabulario en contexto, elige la modalidad y el nivel para recorrer los 450 juegos. La selección «dos y tres fuentes» conserva los 36 contrastes anteriores. En Fracciones y Proporciones puedes revisar 450 candidatos por subtema. Filtra por nivel y modalidad. Elige «Proporciones · candidatos» para contrastar las mismas fichas de la sesión docente sin modificar el historial.</p>
  <div className="grid gap-3 sm:grid-cols-3">
   <label className="block" htmlFor="teacher-scope">Subtema<select id="teacher-scope" aria-label="Subtema" className="tile block w-full bg-card" value={scope} onChange={e=>selectScope(e.target.value as ReviewScope)}>{teacherGameScopes.map(s=><option key={s.name} value={s.name}>{s.name}</option>)}<option value="Adecuación y referente">Adecuación y referente</option><option value="Hiperonimia">Hiperonimia</option><option value="Homonimia y polisemia">Homonimia y polisemia</option><option value="Morfosintaxis">Morfosintaxis</option><option value="Cohesión y coherencia">Cohesión y coherencia</option><option value="Sinónimos y antónimos">Sinónimos y antónimos</option><option value="Categorías gramaticales">Categorías gramaticales</option><option value="Análisis de textos">Análisis de textos</option><option value="Lectura comparada">Lectura comparada</option><option value="Lenguaje figurado">Lenguaje figurado</option><option value="Lectura crítica">Lectura crítica</option><option value="Inferencias">Inferencias</option><option value="Vocabulario en contexto">Vocabulario en contexto</option>{batch.contrasts.length>0&&<option value={vocabularyScope}>{vocabularyScope}</option>}{batch.percentages.length>0&&<option value="Porcentajes">Porcentajes</option>}{batch.fractions.length>0&&<option value="Fracciones · candidatos">Fracciones · candidatos</option>}{batch.proportions.length>0&&candidateScopes.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
   <label className="block" htmlFor="teacher-level">Nivel<select id="teacher-level" aria-label="Nivel" className="tile block w-full bg-card" value={level} onChange={e=>{setLevel(e.target.value as Level);choose(0);}}>{levels.map(l=><option key={l.value} value={l.value}>{l.label}</option>)}</select></label>
   <label className="block" htmlFor="teacher-mode">Modalidad<select id="teacher-mode" aria-label="Modalidad" className="tile block w-full bg-card" value={mode} onChange={e=>{setMode(e.target.value as Mode);choose(0);}}>{modes.map(m=><option key={m.value} value={m.value} disabled={(scope===vocabularyScope||scope==="Idea principal · candidatos"||scope==="Vocabulario en contexto · candidatos")&&m.value!=="quiz"}>{m.label}</option>)}</select></label>
  </div>
  {reviewing&&<p role="note" className="rounded-lg border p-3">Candidato en REVIEW · sin admisión, puntuación ni historial.</p>}
  <p role="status" aria-live="polite">{pool.rows.length} de {target} reactivos previstos · {unique?"IDs únicos":"IDs duplicados: revisar"}</p>
  {(!unique||pool.rows.length!==target)&&<p role="alert">El inventario no coincide con la meta del estrato. La revisión no sustituye los controles de admisión.</p>}
  {pool.rows.length>0&&<>
   <label className="block" htmlFor="teacher-item">Reactivo por ID<select id="teacher-item" aria-label="Reactivo por ID" className="tile block w-full bg-card" value={index} onChange={e=>choose(Number(e.target.value))}>{ids.map((id,i)=><option key={i+":"+id} value={i}>{i+1}. {id}</option>)}</select></label>
   <p aria-live="polite">Reactivo {index+1} de {pool.rows.length}</p>
   <div className="flex flex-wrap gap-2">
    <button className="tile bg-card" disabled={index===0} onClick={()=>choose(index-1)}>Anterior reactivo</button>
    <button className="tile bg-card" onClick={()=>choose(index)}>Reintentar reactivo</button>
    <button className="tile bg-card" disabled={index===pool.rows.length-1} onClick={()=>choose(index+1)}>Siguiente reactivo</button>
   </div>
   {done?<p role="status">Fin del estrato. Puedes volver a cualquier reactivo o seleccionar otro nivel o modalidad.</p>:
    pool.kind==="adequacy"?<AdequacyCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance}/>:
    pool.kind==="hypernymy"?<HypernymyCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance}/>:
    pool.kind==="homonymy"?<HomonymyCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance}/>:
    pool.kind==="morphosyntax"?<MorphosyntaxCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance}/>:
    pool.kind==="cohesion"?<CohesionCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance}/>:
    pool.kind==="synonyms"?<SynonymCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance}/>:
    pool.kind==="categories"?<CategoryCard key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance} isLast={index===pool.rows.length-1}/>:
    pool.kind==="selected-proportions"?<selectedProportions.Card key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>:
    pool.kind==="proportions-candidate"?<MathCandidateCard key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>:
    pool.kind==="vocabulary"?<VocabularyGame key={cardKey} mode={mode} item={pool.rows[index] as ReadingChallenge} next={advance} isLast={index===pool.rows.length-1}/>:
    (pool.kind==="reading-contrast" ||pool.kind==="reading-candidate")?<ReadingInference key={cardKey} item={pool.rows[index]} report={()=>{}} next={advance} isLast={index===pool.rows.length-1}/>:
    pool.kind==="writing"?(mode==="quiz"?<ConnectorGame key={cardKey} item={pool.rows[index] as ComponentProps<typeof ConnectorGame>["item"]} report={()=>{}} next={advance} isLast={index===pool.rows.length-1}/>:
     mode==="clasificar"?<ErrorHunter key={cardKey} item={pool.rows[index] as ComponentProps<typeof ErrorHunter>["item"]} report={()=>{}} next={advance} isLast={index===pool.rows.length-1}/>:
     <ExpertEditor key={cardKey} item={pool.rows[index] as ComponentProps<typeof ExpertEditor>["item"]} report={()=>{}} next={advance} isLast={index===pool.rows.length-1}/>):
    pool.kind==="math"?(Object.hasOwn(R173_PREDECESSORS,pool.rows[index].id)
      ?<MathExerciseCardR181 key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>
      :<MathExerciseCard key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>)
     :<ScienceExerciseCard areaLabel={scope==="Independencia"?"Ciencias Sociales":"Ciencias Naturales"} key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>}
  </>}
 </main>;
}

function VocabularyGame({mode,...props}:{mode:Mode;item:ReadingChallenge;next:()=>void;isLast:boolean}){
 const Card=mode==="quiz"?ReadingInference:mode==="clasificar"?ReadingDetective:ReadingReconstruct;
 return <Card {...props} report={()=>{}}/>;
}

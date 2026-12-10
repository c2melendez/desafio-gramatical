import {useMemo,useState} from "react";
import type {Level,Mode} from "@/lib/grammar";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
import {scienceCE01FullCandidatePool} from "@/lib/science-cell-ce01-provider";
import {R173_PREDECESSORS} from "@/lib/math-operations-r173-candidate";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MathExerciseCardR181} from "@/components/games/MathExerciseCardR181";
import {ScienceExerciseCard} from "@/components/games/ScienceExerciseCard";
import {teacherGameScopes,type TeacherGameScope} from "@/lib/teacher-game-scopes";

const levels=[{value:"principiante",label:"Básico",target:30},{value:"intermedio",label:"Intermedio",target:50},{value:"avanzado",label:"Avanzado",target:70}] as const;
const modes=[{value:"clasificar",label:"Clasificar"},{value:"quiz",label:"Selección única"},{value:"construir",label:"Construir"}] as const;

// The same providers and card selection as the native game routes. No history,
// score, rotation, admissions or certification writes from this review view.
export function TeacherGameReview(){
 const [scope,setScope]=useState<TeacherGameScope>("Operaciones");
 const [level,setLevel]=useState<Level>("principiante");
 const [mode,setMode]=useState<Mode>("clasificar");
 const [index,setIndex]=useState(0);
 const [revision,setRevision]=useState(0);
 const [done,setDone]=useState(false);
 const pool=useMemo(()=>{
   const selected=teacherGameScopes.find(s=>s.name===scope)!;
   return selected.kind==="math"
    ? {kind:"math" as const,rows:mathM3R197CandidatePool(selected.topic,selected.name,level,mode)}
    : {kind:"science" as const,rows:scienceCE01FullCandidatePool(selected.topic,selected.name,level,mode)};
 },[scope,level,mode]);
 const target=levels.find(x=>x.value===level)!.target;
 const ids=pool.rows.map(q=>q.id);
 const unique=new Set(ids).size===ids.length;
 function choose(i:number){setIndex(i);setRevision(r=>r+1);setDone(false);}
 function advance(){if(index+1<pool.rows.length)choose(index+1);else setDone(true);}
 const item=pool.rows[index];
 const cardKey=(item?.id??"empty")+":"+revision;
 return <main id="contenido-principal" className="mx-auto max-w-3xl px-4 py-6 space-y-5">
  <h1 className="text-3xl font-black">Revisión integral de Juegos</h1>
  <p>Recorre cada reactivo del banco de juego utilizado por la aplicación, sin selección aleatoria. Puedes probar sus alternativas y volver a cualquier ID. No es una partida ni modifica el historial del estudiante; tampoco concede certificación.</p>
  <div className="grid gap-3 sm:grid-cols-3">
   <label className="block" htmlFor="teacher-scope">Subtema<select id="teacher-scope" aria-label="Subtema" className="tile block w-full bg-card" value={scope} onChange={e=>{setScope(e.target.value as typeof scope);choose(0);}}>{teacherGameScopes.map(s=><option key={s.name} value={s.name}>{s.name}</option>)}</select></label>
   <label className="block" htmlFor="teacher-level">Nivel<select id="teacher-level" aria-label="Nivel" className="tile block w-full bg-card" value={level} onChange={e=>{setLevel(e.target.value as Level);choose(0);}}>{levels.map(l=><option key={l.value} value={l.value}>{l.label}</option>)}</select></label>
   <label className="block" htmlFor="teacher-mode">Modalidad<select id="teacher-mode" aria-label="Modalidad" className="tile block w-full bg-card" value={mode} onChange={e=>{setMode(e.target.value as Mode);choose(0);}}>{modes.map(m=><option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
  </div>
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
    pool.kind==="math"?(Object.hasOwn(R173_PREDECESSORS,pool.rows[index].id)
      ?<MathExerciseCardR181 key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>
      :<MathExerciseCard key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>)
     :<ScienceExerciseCard key={cardKey} item={pool.rows[index]} onResult={()=>{}} onNext={advance} isLast={index===pool.rows.length-1}/>}
  </>}
 </main>;
}

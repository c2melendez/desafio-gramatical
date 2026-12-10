// R90: explicit curriculum review per visible candidate. Never activate or promote.
const rules={
 'r63-igualdad-dos-productos':{objectives:['OP-03'],anchors:['A8','A16'],A:2,F:2,reason:'Distribuir ambos productos es pertinente, pero reunir incógnitas con coeficientes distintos excede el puente de factor faltante A16; falta enseñanza explícita de ecuación lineal.'},
 'r63-inversa-corchete':{objectives:['OP-01','OP-03'],anchors:['A13','A16'],A:3,F:3,reason:'Invertir la resta del grupo, recuperar producto y deshacer multiplicación y resta; integra los puentes de A13 y A16 sin exigir incógnitas en ambos miembros.'},
 'r63-diferencia-productos-cociente':{objectives:['OP-01','OP-03'],anchors:['A3','A15'],A:3,F:2,reason:'Resuelve dos productos y divide; el número de operaciones aumenta, pero la expresión directa no obliga a justificar equivalencia ni demuestra profundidad avanzada por sí sola.'},
 'r63-no-cancelacion-grupos-distintos':{objectives:['OP-01','OP-03'],anchors:['A5','A15'],A:3,F:3,reason:'Contrastar grupos consecutivos distintos y evitar cancelación indebida; requiere conservar el cambio en el segundo factor y ambas agrupaciones.'},
 'r63-inversa-dos-raices':{objectives:['OP-01','OP-03','OP-04'],anchors:['A16','A20'],A:3,F:3,reason:'Dos raíces principales y transformación inversa de un producto con factor desconocido; transfiere raíces y equilibrio de A20 y A16.'},
 'r63-incognita-ambos-miembros':{objectives:['OP-03'],anchors:['A8','A16'],A:2,F:2,reason:'La incógnita está en ambos miembros; distribuir y reunir términos lineales es un puente no enseñado explícitamente en el Repaso vigente.'},
 'r63-raiz-corchete-dos-productos':{objectives:['OP-01','OP-04'],anchors:['A13','A20'],A:3,F:3,reason:'Integra raíz exacta, producto interior, valor del corchete y segundo producto; la resta exterior puede cambiar el signo del grupo.'},
 'r63-factor-comun-cociente-traslado':{objectives:['OP-01','OP-03'],anchors:['A3','A14'],A:3,F:3,reason:'Extrae el factor común de productos completos, conserva el alcance del cociente y el traslado final; el distractor por suma de factores contrasta la estructura.'}
};
const need=(x,m)=>{if(!x)throw Error(m)};
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[−–—]/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/\[/g,'(').replace(/\]/g,')').replace(/\s+/g,'');
const atoms=s=>(norm(s).match(/[\d□()+*/\-√=]+/g)??[]).filter(x=>/\d/.test(x)&&/[+*/=\-]/.test(x)&&x.replace(/\D/g,'').length>=2);
const shape=s=>s.replace(/\d+/g,'#');
export function reviewCandidate(q,route){
 const rule=rules[q.family];
 need(rule&&typeof q.id==='string'&&typeof q.prompt==='string'&&/^[0-9a-f]{64}$/.test(q.candidate_sha256)&&q.semantic_status==='REVIEW','invalid candidate');
 need(rule.objectives.every(id=>route.objectives.some(x=>x.id===id))&&rule.anchors.every(id=>route.activities.some(x=>x.id===id)),'missing curriculum anchor');
 const evidence='Estímulo «'+q.prompt+'»; paso independiente '+q.step+'; resultado '+q.key+'. '+rule.reason;
 return {id:q.id,content_sha256:q.candidate_sha256,objectives:rule.objectives,anchors:rule.anchors,rubric:{A:{score:rule.A,reason:evidence},F:{score:rule.F,reason:evidence}},semantic_status:'REVIEW',activation_authorized:false};
}
export function screenLocal(cohort,inventory,route){
 need(cohort.length>0&&cohort.length<=450&&new Set(cohort.map(x=>x.id)).size===cohort.length&&new Set(inventory.map(x=>x.id)).size===inventory.length,'invalid inventory/cohort');
 const ids=new Set(cohort.map(x=>x.id));
 // Compare against the projected successor bank, not the versions that would be replaced.
 const combined=[...inventory.filter(x=>!ids.has(x.id)),...cohort];
 const reference=[...combined.map(x=>({id:x.id,prompt:x.prompt,scope:'game'})),...route.activities.map(x=>({id:x.id,prompt:x.prompt,scope:'repaso'})),...route.transfer_tasks.map((x,i)=>({id:'T'+(i+1),prompt:x.prompt,scope:'transfer'})),...route.worked_examples.filter(x=>typeof x.prompt==='string').map((x,i)=>({id:'W'+(i+1),prompt:x.prompt,scope:'example'}))];
 const index=reference.map(x=>({...x,expr:atoms(x.prompt),normalized:norm(x.prompt)}));
 return cohort.map(q=>{
  const expressions=atoms(q.prompt),exact=[],structural=[];
  for(const x of index){
   if(x.scope==='game'&&x.id===q.id)continue;
   if(x.normalized===norm(q.prompt)||expressions.some(e=>x.expr.includes(e)))exact.push({id:x.id,scope:x.scope});
   if(expressions.some(e=>x.expr.some(v=>shape(v)===shape(e))))structural.push({id:x.id,scope:x.scope});
  }
  return {id:q.id,hash:q.candidate_sha256,exact,structural,semantic_status:'REVIEW'};
 });
}

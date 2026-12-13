import type {Level,Mode} from './grammar';
import type {EvidenceTag,ReadingChallenge,ReadingItem,ReadingSubtopic} from './reading';
import {distributeAnswer} from './answer-position';
import {VOCAB_DETECTIVE_SOURCES,VOCAB_RECONSTRUCT_SOURCES} from './reading-vocabulary-block';
const count:Record<Level,number>={principiante:10,intermedio:15,avanzado:25};
const slug=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const tri=<T,>(xs:T[],i:number):[T,T,T]=>{
 if(xs.length<3)throw Error('M3 lectura requiere tres fuentes');
 const a=i%xs.length,b=(a+1+Math.floor(i/xs.length))%xs.length;
 let c=(b+1)%xs.length;if(c===a)c=(c+1)%xs.length;
 return [xs[a],xs[b],xs[c]];
};
function vocabularyConstruction(level:Level,existing:ReadingItem[]):ReadingChallenge[]{
 const availableIds=new Set(existing.map(item=>item.id));
 const sources=VOCAB_RECONSTRUCT_SOURCES.filter(source=>source.level===level&&availableIds.has(source.id));
 return Array.from({length:count[level]},(_,i)=>{
  const [a,b,c]=tri(sources,i);
  const rows=[a,b,c] as const;
  const question='Relaciona cada término con el sentido que tiene en su fuente.';
  const distractor=rows[i%3]!.distractor;
  const hint='Lee las fuentes A, B y C. Elige un significado para cada término en el orden de las fuentes. Una ficha sobra.';
  const explanation=rows.map((source,j)=>
   'Fuente '+('ABC'[j])+': «'+source.word+'» significa «'+source.meaning+'». '+source.passage,
  ).join(' ');
  return {
   id:'m3-reading-vocabulario-en-contexto-construir-'+level+'-'+(i+1),
   level,subtopic:'Vocabulario en contexto',title:'Análisis comparativo de tres textos',
   passage:rows.map((source,j)=>'FUENTE '+('ABC'[j])+'\nTérmino: «'+source.word+'»\n'+source.passage).join('\n\n'),
   sourceIds:rows.map(source=>source.id),
   origin:'adaptacion-reconstruccion-lexica',
   reviewStatus:'editorial-draft' as const,
   family:'vocabulario-lexico-tres-fuentes',
   sourceLocator:'Guía PRE-U UNAH 2026, pp. físicas 6 y 13; contextos originales de Vocabulario en contexto',
   competence:'Competencias comunicativas — Comprensión lectora',
   cognitiveGoal:'Relacionar un término con la acepción sustentada por cada contexto',
   question,
   order:{parts:[a.meaning,b.meaning,c.meaning],distractor,hint,explanation},
   claims:[],options:[a.meaning,b.meaning,c.meaning,distractor],answer:0,
   explanation,
  };
 });
}

const vocabularyTags:readonly (readonly [EvidenceTag,EvidenceTag,EvidenceTag])[]=[
 ['explicit','explicit','inference'],['inference','unsupported','inference'],
 ['unsupported','unsupported','explicit'],['inference','inference','explicit'],
 ['explicit','inference','unsupported'],['unsupported','explicit','unsupported'],
 ['inference','explicit','explicit'],['explicit','unsupported','unsupported'],
 ['unsupported','inference','inference'],
];

function vocabularyClassification(level:Level,existing:ReadingItem[]):ReadingChallenge[]{
 const availableIds=new Set(existing.map(item=>item.id));
 const sources=VOCAB_DETECTIVE_SOURCES.filter(source=>source.level===level&&availableIds.has(source.id));
 return Array.from({length:count[level]},(_,i)=>{
  const rows=tri(sources,i);
  const tags=vocabularyTags[i%vocabularyTags.length]!;
  const definitions=rows.map((source,j)=>{
   const tag=tags[j]!;
   const letter='ABC'[j];
   const meaning=tag==='unsupported'?source.distractor:source.meaning;
   const statement='«'+source.word+'» significa «'+meaning+'».';
   const explicit=tag==='explicit';
   const passage='FUENTE '+letter+'\n'+source.passage+(explicit?' '+statement:'');
   const explanation=explicit
    ? 'La fuente '+letter+' define el término directamente: '+statement
    : (tag==='inference'?'La situación permite deducir el significado. ':'Ese significado no encaja con el uso mostrado. ')+
      'La fuente '+letter+' dice: «'+source.passage+'» Aquí «'+source.word+'» significa «'+source.meaning+'».';
   return {passage,claim:{text:'Fuente '+letter+': '+statement,tag,explanation}};
  });
  return {
   id:'m3-reading-vocabulario-en-contexto-clasificar-'+level+'-'+(i+1),
   level,subtopic:'Vocabulario en contexto',title:'Análisis comparativo de tres textos',
   passage:definitions.map(source=>source.passage).join('\n\n'),
   sourceIds:rows.map(source=>source.id),
   origin:'adaptacion-clasificacion-lexica',
   reviewStatus:'editorial-draft' as const,
   family:'vocabulario-evidencia-lexica-tres-fuentes',
   sourceLocator:'Guía PRE-U UNAH 2026, pp. físicas 6 y 13; contextos originales de Vocabulario en contexto',
   competence:'Competencias comunicativas — Comprensión lectora',
   cognitiveGoal:'Distinguir significados explícitos, inferibles y no sustentados según la fuente',
   question:'Clasifica cada significado según cómo lo respalda su fuente. Las categorías pueden repetirse.',
   claims:definitions.map(source=>source.claim),
   options:['Dato explícito','Inferencia','No sustentado','No aplica'],answer:0,
   explanation:definitions.map(source=>source.claim.explanation).join(' '),
   order:{
    parts:['Localizar el término','Leer su contexto','Comprobar el significado propuesto'],
    hint:'Verifica el uso del término en su propia fuente.',
    explanation:'Una fuente puede definir el término directamente o aportar pistas para inferirlo.',
   },
  };
 });
}

export function m3ReadingPool(level:Level,subtopic:ReadingSubtopic,mode:Mode,existing:ReadingItem[]):ReadingChallenge[]{
 if(subtopic==='Vocabulario en contexto'){
  if(mode==='construir')return vocabularyConstruction(level,existing);
  if(mode==='clasificar')return vocabularyClassification(level,existing);
 }
 // Usar tres textos base individuales, no tres composites M2 de dos textos:
 // evita exigir seis lecturas para resolver una sola ronda y reduce ambigüedad.
 const sources=existing.filter(x=>!x.id.startsWith('m2-reading-') &&
  (mode==='quiz'?'options' in x:mode==='clasificar'?'claims' in x:'order' in x)) as ReadingChallenge[];
 return Array.from({length:count[level]},(_,i)=>{
  const [a,b,c]=tri(sources,i+19*['principiante','intermedio','avanzado'].indexOf(level));
  const id='m3-reading-'+slug(subtopic)+'-'+mode+'-'+level+'-'+(i+1);
  const sourceIds=[a.id,b.id,c.id];
  const meta={origin:'integracion-triple-M3-20261117',sourceIds,reviewStatus:'editorial-draft' as const,family:id,
   sourceLocator:'Guía pre-U UNAH 2026; textos originales de M2',
   competence:'Competencias comunicativas — Comprensión lectora',cognitiveGoal:'Integrar y evaluar tres fuentes contextualizadas'};
  const passage='FUENTE A\n'+a.passage+'\n\nFUENTE B\n'+b.passage+'\n\nFUENTE C\n'+c.passage;
  const common={id,level,subtopic,title:'Análisis comparativo de tres textos',passage,...meta};
  if(mode==='quiz'){
   const right=[a,b,c].map(q=>q.options[q.answer]),wrong=[a,b,c].map(q=>q.options[(q.answer+1)%4]);
   const show=(arr:string[])=>arr.map((v,k)=>'Fuente '+('ABC'[k])+': '+v).join('; ');
   // Each source keeps two readings equally frequent across options.
   // Replacing just one component per distractor made the key a frequency pattern.
   const shuffled=distributeAnswer(id,[
    show(right),
    show([wrong[0],wrong[1],right[2]]),
    show([wrong[0],right[1],wrong[2]]),
    show([right[0],wrong[1],wrong[2]]),
   ],0);
   return {...common,question:'Según cada fuente, ¿cuál opción resuelve simultáneamente estas tres tareas? A: '+a.question+' B: '+b.question+' C: '+c.question,
    options:shuffled.options as [string,string,string,string],answer:shuffled.answer,
    explanation:'A: '+a.explanation+' B: '+b.explanation+' C: '+c.explanation,
    claims:a.claims,order:a.order};
  }
  if(mode==='clasificar'){
   const pick=(q:ReadingChallenge,tag:'explicit'|'inference'|'unsupported')=>q.claims.find(x=>x.tag===tag)!;
   const tags=['explicit','inference','unsupported'] as const;
   const ta=tags[i%3],tb=tags[(i+1)%3],tc=tags[(i+2)%3];
   const candidates=[
    {...pick(a,ta),text:'Fuente A: '+pick(a,ta).text},
    {...pick(b,tb),text:'Fuente B: '+pick(b,tb).text},
    {...pick(c,tc),text:'Fuente C: '+pick(c,tc).text}
   ];
   const permutations=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]];
   const claims=permutations[i%6].map(index=>candidates[index]);
   return {...common,question:'Clasifica cada afirmación según su fuente A, B o C. No traslades datos de un texto a otro.',
    claims,options:['Dato explícito','Inferencia','No sustentado','No aplica'],answer:0,
    explanation:'Cada fuente se evalúa según su evidencia: '+candidates.map(x=>x.text+' → '+x.explanation).join(' '),
    order:a.order};
  }
  return {...common,
   question:'Ordena un análisis de tres fuentes con evidencia, contraste y conclusión.',
   order:{parts:[
    'Identificar las pruebas del texto A: '+a.order.parts[0],
    'Contrastar las pruebas del texto B: '+b.order.parts[1],
    'Delimitar la conclusión pertinente al texto C: '+c.order.parts[2]
   ],hint:'Ordena las acciones por su función: identificar pruebas, comparar su alcance y delimitar conclusiones en tres textos diferentes.',explanation:'A: '+a.order.explanation+' B: '+b.order.explanation+' C: '+c.order.explanation},
   claims:a.claims,options:['Analizar A','Contrastar B','Delimitar C','Ignorar datos'],answer:0,
   explanation:'La secuencia correcta empieza por identificar evidencia en A ('+a.order.explanation+'), contrasta lo que B permite concluir ('+b.order.explanation+') y delimita C ('+c.order.explanation+'). Una conclusión prematura puede confundir un hecho explícito con una inferencia.'};
 });
}

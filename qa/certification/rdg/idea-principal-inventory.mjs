// Inventario congelado de las 450 plazas de Idea principal (Juegos, Play).
// Solo observa: no adjudica, no selecciona y no concede PASS.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {coverageRows, CONTENT_TARGET} from '../../../src/lib/coverage.ts';
import {pool} from '../../../scripts/inventory-items.mjs';
import {MAIN_IDEA_REVIEW} from '../../../src/lib/rdg/main-idea-review.ts';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));
export const PATHS = Object.freeze({
  selection: 'qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-quiz.json',
  admission: 'qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-pass.json',
  evidence: 'qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-inventory.json'
});
export const AUTHORITY = 'INVENTORY_OBSERVATION_ONLY_NO_PASS';
export const SCOPE = Object.freeze({area: 'espanol', topic: 'Comprensión lectora', subtopic: 'Idea principal'});
const MODES = ['clasificar', 'quiz', 'construir'];
const LEVELS = ['principiante', 'intermedio', 'avanzado'];
const read = path => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
export const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

// Clave de estímulo: mismo enunciado y pasaje aunque cambien opciones o clave.
function stimulusKey(item) {
  const {options, answer, explanation, ...rest} = item;
  return sha(rest);
}

export function observeInventory({
  rows = coverageRows().filter(r => r.area === SCOPE.area && r.topic === SCOPE.topic && r.subtopic === SCOPE.subtopic),
  selection = read(PATHS.selection),
  admission = read(PATHS.admission)
} = {}) {
  if (rows.length !== 9) throw Error('Se esperaban 9 celdas (3 modalidades × 3 niveles): ' + rows.length);
  const selected = new Set(selection.items.map(x => x.id));
  if (selected.size !== 36) throw Error('Selección R243 incompleta');
  const admitted = new Set(admission.records.map(x => x.id));
  if (admitted.size !== 17 || [...admitted].some(id => !selected.has(id))) throw Error('Admisión R243 inválida');
  const selectionById = new Map(selection.items.map(x => [x.id, x]));
  const records = [];
  for (const level of LEVELS) {
    for (const mode of MODES) {
      const row = rows.find(r => r.level === level && r.mode === mode);
      if (!row) throw Error('Celda ausente ' + mode + ' ' + level);
      const items = pool(row);
      if (items.length !== CONTENT_TARGET[level]) throw Error('Posiciones distintas del objetivo ' + mode + ' ' + level + ': ' + items.length);
      items.forEach((item, position) => {
        records.push({
          id: item.id, mode, level, position,
          content_sha256: sha(item),
          stimulus_key: stimulusKey(item),
          kind: item.sourceIds?.length ? 'M' + item.sourceIds.length : 'BASE',
          source_ids: item.sourceIds ?? [],
          objective_ids: selectionById.get(item.id)?.objective_ids ?? [],
          selected: selected.has(item.id),
          admitted: admitted.has(item.id)
        });
      });
    }
  }
  const positions = records.length;
  if (positions !== 450) throw Error('Inventario distinto de 450: ' + positions);
  const ids = new Set(records.map(r => r.id));
  const byHash = new Map();
  const byStimulus = new Map();
  for (const r of records) {
    if (!byHash.has(r.content_sha256)) byHash.set(r.content_sha256, []);
    byHash.get(r.content_sha256).push(r.id);
    if (!byStimulus.has(r.stimulus_key)) byStimulus.set(r.stimulus_key, []);
    byStimulus.get(r.stimulus_key).push(r.id);
  }
  const hashGroups = [...byHash.values()].filter(g => g.length > 1).map(g => g.sort()).sort((a, b) => a[0].localeCompare(b[0]));
  const stimulusGroups = [...byStimulus.values()].filter(g => g.length > 1).map(g => g.sort()).sort((a, b) => a[0].localeCompare(b[0]));
  const cells = rows.map(r => {    const cell = records.filter(x => x.mode === r.mode && x.level === r.level);
    return {
      mode: r.mode, level: r.level, target: CONTENT_TARGET[r.level],
      positions: cell.length,
      selected: cell.filter(x => x.selected).length,
      admitted: cell.filter(x => x.admitted).length,
      modes_kinds: [...new Set(cell.map(x => x.kind))].sort()
    };
  }).sort((a, b) => a.mode.localeCompare(b.mode) || LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  const taught = [...MAIN_IDEA_REVIEW.objectives];
  if (taught.join() !== 'IP-01,IP-02,IP-03') throw Error('Objetivos enseñados por Repaso distintos de IP-01..03');
  const evaluated = Object.fromEntries(taught.map(objective => [objective, records.filter(r => r.selected && r.objective_ids.includes(objective)).length]));
  const c09 = {
    authority: 'C09_OBSERVATION_ONLY_NO_PASS',
    taught,
    evaluated,
    gap: taught.filter(objective => evaluated[objective] === 0),
    status: 'OPEN',
    detail: 'C09 bidireccional: lo enseñado sin evaluación queda en brecha; no sustituye la admisión de los reactivos.'
  };
  return {
    schema_version: '1.0',
    authority: AUTHORITY,
    repository: 'c2melendez/desafio-gramatical',
    scope: SCOPE,
    checkout: execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim(),
    target: {per_cell: CONTENT_TARGET, total: 450},
    cross_bank: {
      status: 'DEPENDENCY_NOT_EXTRACTED',
      mechanism: 'scripts/adm-r140-play-export.mjs (Play) + scripts/adm-r140-bilateral-g.mjs (PAA)',
      detail: 'La exclusividad frente a Estudio y Simulacro exige extraer y reconciliar ambos bancos reales en PAA; este inventario no la declara.'
    },
    c09,
    summary: {
      cells: cells.length,
      positions,
      unique_ids: ids.size,
      id_duplicates: positions - ids.size,
      exact_hash_groups: hashGroups.length,
      stimulus_groups: stimulusGroups.length,
      target: 450,
      selected: records.filter(x => x.selected).length,
      admitted: records.filter(x => x.admitted).length,
      pending: positions - records.filter(x => x.selected).length,
      objectives_selected: evaluated,
      new_pass: 0,
      active: false
    },
    cells,
    duplicate_hash_groups: hashGroups,
    duplicate_stimulus_groups: stimulusGroups,
    records
  };
}

export function verifyInventory(inventory) {
  const fail = message => {throw Error(message);};
  if (!inventory || inventory.authority !== AUTHORITY) fail('Autoridad de inventario inválida');
  if (inventory.repository !== 'c2melendez/desafio-gramatical') fail('Repositorio inválido');
  if (inventory.cross_bank?.status === 'EXECUTED') fail('Exclusividad no ejecutada no puede declararse');
  const s = inventory.summary;
  if (s.new_pass !== 0 || s.active !== false) fail('PASS o activación no permitidos');
  if (s.positions !== 450 || inventory.records.length !== 450) fail('Inventario distinto de 450');
  if (new Set(inventory.records.map(r => r.id)).size !== s.unique_ids) fail('IDs únicos no coinciden');
  if (s.id_duplicates !== s.positions - s.unique_ids) fail('Duplicados de ID no coinciden');
  if (s.selected !== 36 || s.admitted !== 17) fail('Selección o admisión no coinciden con R243');
 if (inventory.records.filter(r => r.selected).length !== s.selected || inventory.records.filter(r => r.admitted).length !== s.admitted) fail('Conteos de selección o admisión no coinciden con los registros');
  if (s.pending !== s.positions - s.selected) fail('Pendientes no coinciden');
  const c09 = inventory.c09;
  if (!c09 || c09.authority !== 'C09_OBSERVATION_ONLY_NO_PASS') fail('C09 ausente');
  if (c09.taught.join() !== 'IP-01,IP-02,IP-03') fail('Objetivos enseñados inválidos');
  const evaluated = Object.fromEntries(c09.taught.map(o => [o, inventory.records.filter(r => r.selected && r.objective_ids.includes(o)).length]));
  if (JSON.stringify(evaluated) !== JSON.stringify(c09.evaluated)) fail('Evaluación C09 no coincide con la selección');
  if (JSON.stringify(c09.gap) !== JSON.stringify(c09.taught.filter(o => evaluated[o] === 0))) fail('Brecha C09 no coincide');
  if (c09.status === 'CLOSED' && c09.gap.length > 0) fail('C09 no puede cerrarse con objetivos enseñados sin evaluación');
  if (JSON.stringify(s.objectives_selected) !== JSON.stringify(evaluated)) fail('Resumen de objetivos no coincide');
  const perMode = MODES.map(m => inventory.records.filter(r => r.mode === m).length);
  if (perMode.some(n => n !== 150)) fail('Cada modalidad debe tener 150 posiciones');
  for (const level of LEVELS) if (inventory.records.filter(r => r.level === level).length !== 3 * CONTENT_TARGET[level]) fail('Nivel incompleto: ' + level);
  if (inventory.cells.reduce((n, c) => n + c.positions, 0) !== 450) fail('Celdas incompletas');
  for (const r of inventory.records) {
    if (!/^[a-f0-9]{64}$/.test(r.content_sha256) || !/^[a-f0-9]{64}$/.test(r.stimulus_key)) fail('Huella inválida ' + r.id);
    if (r.admitted && !r.selected) fail('Admitido fuera de la selección ' + r.id);
  }
  return s;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const inventory = observeInventory();
  const summary = verifyInventory(inventory);
  writeFileSync(join(ROOT, PATHS.evidence), JSON.stringify(inventory, null, 2) + '\n');
  console.log('ADM_IP03_R243_INVENTORY ' + JSON.stringify(summary));
}

// Private M1. Preserve the served IDs and passages. No reclassification by
// title, no change to the native selection or inherited semantic decisions.
import {mainIdeaClassificationR188} from '../../../src/lib/main-idea-r188-causal.ts';
import {mainIdeaReconstructionR214} from '../../../src/lib/main-idea-r214-reconstruction.ts';

export function projectSourceDecisions(){
 const repairs=new Map(mainIdeaReconstructionR214().map(q=>[q.id,q]));
 const records=[];
 for(const level of LEVELS)for(const mode of ['clasificar','construir']){
  const served=pool({...SCOPE,level,mode});
  const cohort=mode==='clasificar'?mainIdeaClassificationR188(level):served.map(q=>repairs.get(q.id)??q);
  const base=new Map(cohort.filter(q=>!q.sourceIds).map(q=>[q.id,q]));
  for(const [i,q] of cohort.entries()){
   const prior=served[i];
   if(q.id!==prior.id||q.passage!==prior.passage||q.level!==level)throw Error('Fuera de alcance '+q.id);
   const sources=(q.sourceIds??[]).map(id=>base.get(id));
   let candidate=q;
   if(sources.length){
    if(![2,3].includes(sources.length)||new Set(sources).size!==sources.length||
       sources.some(s=>!s||!q.passage.includes(s.passage)))throw Error('Fuente no demostrada '+q.id);
    if(mode==='clasificar'){
     // Select the actual statements, never rewrite their truth labels.
     // For two texts, A contributes two distinct statements. B may repeat
     // either category. No visible prefix distinguishes the two A choices.
     const slots=sources.length===2?[0,1,0]:[0,1,2];
     const seed=sha(sources.map(s=>s.passage));
     const used=new Set();
     const claims=slots.map((source,j)=>{
      const available=sources[source].claims.filter(c=>!used.has(c.text));
      const chosen=available[parseInt(seed.slice(j*4,j*4+4),16)%available.length];
      used.add(chosen.text);
      return {...chosen,text:'Fuente '+'ABC'[source]+': '+chosen.text};
     }).sort((a,b)=>sha(a.text).localeCompare(sha(b.text)));
     candidate={...q,claims,question:'Clasifica cada afirmación por la evidencia de su fuente. Las categorías pueden repetirse.',
      explanation:claims.map(c=>c.text+' '+c.explanation).join(' ')};
    }else{
     // Every step now refers to ALL texts. A/B/C cannot encode step order.
     const together=pick=>sources.map((s,j)=>'ABC'[j]+': '+pick(s)).join('\n');
     const parts=[0,1,2].map(k=>together(s=>s.order.parts[k]));
     const explanation=together(s=>s.order.explanation);
     candidate={...q,order:{parts,hint:'Ordena las fichas para pasar de las pruebas de cada texto a una síntesis fiel. Revisa todas las fuentes en cada ficha.',explanation},explanation};
    }
   }
   records.push({id:q.id,mode,level,previous:sha(prior),content_sha256:sha(candidate),candidate,
    sourceIds:q.sourceIds??[],semantic_status:'REVIEW'});
  }
 }
 if(records.length!==300||new Set(records.map(r=>r.id)).size!==300)throw Error('Inventario incompleto');
 return {active:false,new_pass:0,records};
}

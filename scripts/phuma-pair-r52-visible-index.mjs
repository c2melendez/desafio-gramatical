import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {mathM3ActivePool} from '../src/lib/math-m3.ts';
import {MATH_LEVELS,MATH_MODES} from '../src/lib/math-m1.ts';
import {canonicalPrompt,stimulusKey,structuralSignal} from './phuma-pair-identity.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const task=s=>s.replace(/^(?:La expresión|En otro cálculo, la expresión) (.+) vale [−-]?\d+(?:\/\d+)?\.$/,'$1').replace(/\s*El resultado es [−-]?\d+(?:\/\d+)?\.$/,'');
// Match maximal symbolic expressions across the quiz/classification wrapper.
// These are signals only; a matching expression does not adjudicate the task.
const expressions=s=>[...new Set((canonicalPrompt(s).match(/[0-9√□()+\-×÷*/^\[\]\s]+/g)??[]).map(x=>x.trim().replace(/\s+/g,'').replace(/\[/g,'(').replace(/\]/g,')').replace(/\*/g,'×').replace(/\//g,'÷')).filter(x=>/\d.*\d/.test(x)&&/[+\-×÷^]/.test(x)))];
const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool('Aritmética','Operaciones',l,m)));
if(bank.length!==450||new Set(bank.map(q=>q.id)).size!==450)throw Error('scope mismatch');
const front=JSON.parse(readFileSync('qa/certification/rdg/continuity-v80.json','utf8')).fronts.find(f=>f.block_id==='MAT-ARIT-01');
const selected=front.selection_paths.flatMap(p=>JSON.parse(readFileSync(p,'utf8')).items);
const manifest=new Map(selected.map(q=>[q.id,q.content_sha256]));
if(selected.length!==450||manifest.size!==450||bank.some(q=>manifest.get(q.id)!==sha(JSON.stringify(q))))throw Error('active manifest mismatch');
const repairs=JSON.parse(readFileSync(front.r64_repair_path,'utf8')).records;
const repaired=new Map(repairs.map(q=>[q.id,q]));
if(repaired.size!==51||repairs.some(q=>manifest.get(q.id)!==q.candidate_sha256))throw Error('R64 active scope mismatch');
const levelKey=level=>level==='principiante'?'basico':level;
const familyKey=q=>typeof q.familyId==='string'&&q.familyId.trim()?q.familyId:
 typeof q.family==='string'&&q.family.trim()?q.family:null;
const records=bank.flatMap(q=>(q.mode==='clasificar'?q.assertions.map(a=>task(a.text)):[q.prompt]).map((s,i)=>{
 const visible={...q,prompt:s};
 const fullVisiblePrompt=[q.passage,s].filter(Boolean).join(' ');
 return {id:q.id,decision:i,level:q.level,level_key:levelKey(q.level),mode:q.mode,
  scope:JSON.stringify([q.area,q.topic,q.subtopic]),family:familyKey(q),
  content_sha256:manifest.get(q.id),
  r64_transfer:repaired.get(q.id)?.assertion.text===q.assertions[i]?.text&&q.mode==='clasificar',
  task_sha256:sha(canonicalPrompt(s)),
  structure_sha256:sha(canonicalPrompt(s).replace(/\d+(?:[.,]\d+)?/g,'#')),
  prompt_sha256:sha(canonicalPrompt(fullVisiblePrompt)),
  visual_present:q.visual!==undefined&&q.visual!==null,
  visual_sha256:sha(JSON.stringify(q.visual??null)),
  stimulus_sha256:sha(stimulusKey(visible)),
  structural_sha256:sha(String(structuralSignal({...visible,familyId:familyKey(q)})??'')),
  expression_signals:expressions(s).map(x=>({exact:sha(x),structure:sha(x.replace(/\d+/g,'#'))}))
 };
}));
if(records.filter(r=>r.r64_transfer).length!==51)throw Error('missing R64 transfer');
console.log(JSON.stringify({schema:1,bank_revision:'ACTIVE_MANIFEST_R64',identity_revision:'d85040f0457a6411b3e1e9e44b42ed78d11ad4b6',identity_index_version:'STEM-03-IDENTITY-1',scope:'MAT-ARIT-01',checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),authority:'SCREEN_ONLY_NO_PASS',records},null,2));

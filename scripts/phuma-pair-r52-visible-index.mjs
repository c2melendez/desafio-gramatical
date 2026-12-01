import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mathM3R50ActivationPool} from '../src/lib/math-m3.ts';
import {MATH_LEVELS,MATH_MODES} from '../src/lib/math-m1.ts';
import {canonicalPrompt} from './phuma-pair-identity.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const task=s=>s.replace(/^La expresión (.+) vale [−-]?\d+(?:\/\d+)?\.$/,'$1').replace(/\s*El resultado es [−-]?\d+(?:\/\d+)?\.$/,'');
const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R50ActivationPool('Aritmética','Operaciones',l,m)));
if(bank.length!==450||new Set(bank.map(q=>q.id)).size!==450)throw Error('scope mismatch');
const records=bank.flatMap(q=>(q.mode==='clasificar'?q.assertions.map(a=>task(a.text)):[q.prompt]).map((s,i)=>({
 id:q.id,decision:i,level:q.level,mode:q.mode,
 task_sha256:sha(canonicalPrompt(s)),
 structure_sha256:sha(canonicalPrompt(s).replace(/\d+(?:[.,]\d+)?/g,'#'))
})));
console.log(JSON.stringify({schema:1,scope:'MAT-ARIT-01',checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),authority:'SCREEN_ONLY_NO_PASS',records},null,2));

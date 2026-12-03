// Reuse the native A-H assembler, never a parallel ledger or automatic PASS.
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {SCIENCE_LEVELS} from "../../../src/lib/science-m1";
import {cellR212Repairs} from "../../../src/lib/science-cell-r212-c-repair";
import {assessCellR212Successor} from "../../../src/lib/science-cell-r212-oracle";
import {assembleDossiers} from "./adjudication.mjs";
const evidencePath="qa/certification/rdg/evidence/NATURALES-01-R212-B-observed.json";
const sha=(b:string|Buffer)=>createHash("sha256").update(b).digest("hex");
const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
const need=(x:unknown,m:string)=>{if(!x)throw Error(m);};
type ObservedB={id:string;content_hash:string;objective_ids:string[];decisions:number;semantic_status:string;B:{score:number;oracle_status:string;reason:string}};
type NativeEntry={id:string;content_sha256:string;live_content_sha256:string;queue:string;reasons:string[]};
type NativeReceipt={receipt_id:string;id:string;content_sha256:string;repository:string;scope:string;criteria_revision:string;dependencies:Record<string,string>;criterion:string;kind:string;reason:string;source_ref:string;source_sha256:string;score:number;oracle_status?:string};
export function assembleCellR212B(read=readFileSync){
 const bytes=read(evidencePath);
 need(blob(bytes)==="5c281e21d4410176733af8e3e15ec2faa42b4027","changed observed B receipt");
 const proof=JSON.parse(bytes.toString("utf8"));
 need(proof.authority==="B_INDIVIDUAL_REVIEW_NO_PASS"&&proof.scope==="NATURALES-01"&&proof.source.run===47086825150&&proof.source.job===144185017718&&proof.source.conclusion==="success","invalid B provenance");
 const dependencies:Record<string,string>={[evidencePath]:sha(bytes)};
 for(const [path,pin] of Object.entries(proof.source_blob_pins)){
  const b=read(path);need(blob(b)===pin,"changed B dependency "+path);dependencies[path]=sha(b);
 }
 const context={scope:"NATURALES-01",repository:"c2melendez/desafio-gramatical",criteria_revision:"7.11",dependencies};
 const records=new Map<string,ObservedB>((proof.records as ObservedB[]).map(r=>[r.id,r]));
 need(records.size===75&&proof.records.length===75,"invalid B cohort");
 const entries:NativeEntry[]=[],receipts:NativeReceipt[]=[];
 for(const {id,successor:q} of SCIENCE_LEVELS.flatMap(cellR212Repairs)){
  const observed=records.get(id),hash=sha(JSON.stringify(q)),oracle=assessCellR212Successor(q);
  need(observed&&observed.content_hash===hash&&observed.B.score===3&&observed.B.oracle_status==="VERIFIED"&&observed.semantic_status==="REVIEW"&&observed.decisions===2&&JSON.stringify(observed.objective_ids)===JSON.stringify(oracle.objectives),"B identity or decision mismatch "+id);
  entries.push({id,content_sha256:hash,live_content_sha256:hash,queue:"REVISION_SEMANTICA",reasons:["NO_PASS_RECORD"]});
  receipts.push({receipt_id:id+":R212:B",id,content_sha256:hash,repository:context.repository,scope:context.scope,criteria_revision:context.criteria_revision,dependencies,criterion:"B",kind:"INDIVIDUAL_CRITERION",reason:observed.B.reason,source_ref:evidencePath,source_sha256:dependencies[evidencePath],score:3,oracle_status:"VERIFIED"});
 }
 need(entries.length===75&&new Set(entries.map(e=>e.id)).size===75,"missing B candidates");
 // Projected identity, not active provider. Only B is adjudicated here.
 return assembleDossiers({entries},receipts,context);
}

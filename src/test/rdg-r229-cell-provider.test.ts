import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {SCIENCE_LEVELS,SCIENCE_MODES} from "@/lib/science-m1";
import {scienceR205LivePool} from "@/lib/science-cell-r205-activation";
import {scienceR229CandidatePool,CELL_R229_SELECTION,CELL_R229_RECEIPT} from "@/lib/science-cell-r229-provider";
import {assembleCellR212Reviewed} from "../../qa/certification/rdg/cell-r212-reviewed";
import prior from "../../qa/certification/rdg/selections/NATURALES-01-R205.json";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R229 selects exactly the 75 individually adjudicated successors and preserves all 375 prior identities",()=>{
 const dossier=assembleCellR212Reviewed(readFileSync,true);
 const ready=new Map(dossier.records.map((r:{id:string;content_sha256:string;decision:string})=>[r.id,r]));
 const selected=new Map<string,string>(CELL_R229_SELECTION.map(r=>[r.id,r.content_sha256]));
 const retained=new Map(prior.items.map(r=>[r.id,r.content_sha256]));
 const observed=new Set<string>();let changed=0,unchanged=0;
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const old=scienceR205LivePool("Biología","Célula",level,mode),next=scienceR229CandidatePool("Biología","Célula",level,mode);
  expect(next.length).toBe(old.length);
  for(const [i,q] of next.entries()){
   expect(q.id).toBe(old[i].id);expect(observed.has(q.id)).toBe(false);observed.add(q.id);
   if(selected.has(q.id)){
    const row=ready.get(q.id) as {decision:string;content_sha256:string};
    expect(row.decision).toBe("SUBMIT_NATIVE_ADJUDICATION");
    expect(hash(q)).toBe(row.content_sha256);expect(hash(q)).toBe(selected.get(q.id));
    expect(hash(q)).not.toBe(hash(old[i]));expect(mode).toBe("construir");changed++;
   }else{
    expect(hash(q)).toBe(retained.get(q.id));expect(hash(q)).toBe(hash(old[i]));unchanged++;
   }
  }
 }
 expect(observed.size).toBe(450);expect(changed).toBe(75);expect(unchanged).toBe(375);
 expect(CELL_R229_RECEIPT.new_pass).toBe(0);
 console.log("ADM_R229_PROVIDER "+JSON.stringify({positions:observed.size,changed,unchanged,authority:CELL_R229_RECEIPT.authority,new_pass:0}));
});
it("R229 does not change unrelated subtopics",()=>{
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  expect(scienceR229CandidatePool("Biología","Genética",level,mode)).toEqual(scienceR205LivePool("Biología","Genética",level,mode));
 }
});

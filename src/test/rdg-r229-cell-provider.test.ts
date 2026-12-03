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

it("R229 connects both real Ciencias route reads and preserves exact historical route evidence",async()=>{
 const {cellR205RouteBytes,cellHistoricalBlob,cellR229ProviderBytes}=await import("../../qa/certification/rdg/route-scope-compatibility.mjs");
 const route=readFileSync("src/routes/naturales.tsx"),src=cellR229ProviderBytes("src/routes/naturales.tsx",route).toString("utf8");
 expect(src).toContain('import {scienceR229CandidatePool} from "@/lib/science-cell-r229-provider";');
 expect(src.split("scienceR229CandidatePool(topic,subtema,nivel,modo)")).toHaveLength(3);
 const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 expect(blob(cellR205RouteBytes(route))).toBe("52e28a20cec2693be7794a782d03f0925e9d4937");
 expect(blob(cellR205RouteBytes(Buffer.concat([route,Buffer.from("\n")])))).not.toBe("52e28a20cec2693be7794a782d03f0925e9d4937");
 const path="qa/certification/rdg/cell-r185-adjudication.ts",policy=readFileSync(path),pin="646a87d77f5bb86394607cf58ba8baed51cb2bfe";
 expect(blob(cellHistoricalBlob(path,pin,policy))).toBe(pin);
 expect(blob(cellHistoricalBlob(path,pin,Buffer.concat([policy,Buffer.from("\n")])))).not.toBe(pin);
});

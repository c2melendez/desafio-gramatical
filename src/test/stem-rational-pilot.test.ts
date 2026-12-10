import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mathM3Pool } from "../lib/math-m3";
import fixture from "../../qa/stem/arithmetic-pilot.json";


/** QA-only independent exact arithmetic. No generator, key or native evaluator. */
function gcd(a: bigint,b: bigint): bigint {
  a=a<0n?-a:a;
  while(b!==0n){const r=a%b;a=b;b=r;}
  return a;
}
function reduced(n: bigint,d: bigint): [bigint,bigint] {
  if(d<=0n)throw new Error("zero denominator");
  const g=gcd(n,d);
  return [n/g,d/g];
}
function exactRoot(n: bigint): bigint {
  let lo=0n,hi=n+1n;
  while(hi-lo>1n){const mid=(lo+hi)/2n;if(mid*mid<=n)lo=mid;else hi=mid;}
  if(lo*lo!==n)throw new Error("nonrational root");
  return lo;
}
function independent(stimulus: string): string {
  const m=/^Calcula √\(([0-9]{1,6})\/([0-9]{1,6})\) \+ ([0-9]{1,6})\/([0-9]{1,6}) − ([0-9]{1,6})\/([0-9]{1,6})\.$/u.exec(stimulus);
  if(!m||m[0]!==stimulus)throw new Error("outside pilot scope");
  const [a,b,c,d,e,f]=m.slice(1).map(BigInt);
  if(b===0n||d===0n||f===0n)throw new Error("zero denominator");
  const [rn,rd]=reduced(a,b);
  const x=exactRoot(rn),y=exactRoot(rd);
  const [p,q]=reduced(x*d*f+c*y*f-e*y*d,y*d*f);
  return q===1n?String(p):String(p)+"/"+String(q);
}

const bank=mathM3Pool("Aritmética","Operaciones","intermedio","clasificar");
describe("STEM pilot: frozen PHUMA stimulus and native bank",()=>{
  it.each(fixture.cases)("$id", (c)=>{
    const item=bank.find(x=>x.id===c.id);
    expect(item).toBeDefined();
    expect(item?.prompt).toBe(c.stimulus);
    expect(item?.expected).toBe(c.expected);
    const result=independent(c.stimulus);
    expect(result).toBe(c.expected);
    expect(result).toBe(item?.expected);
    const contentHash=createHash("sha256").update(JSON.stringify(item)).digest("hex");
    expect(contentHash).toBe(c.content_hash);
    expect(()=>independent(c.stimulus.replace(" − "," + "))).toThrow();
    const stimulusHash=createHash("sha256").update(c.stimulus,"utf8").digest("hex");
    // No answer, stimulus or key in the observable receipt.
    console.log("STEM_PILOT_ID "+JSON.stringify({schema:1,id:c.id,content_hash:contentHash,stimulus_sha256:stimulusHash,oracle:"PLAY_BIGINT_RATIONAL_V1",checks:["bank_identity","exact_oracle","wrong_operator_rejected"],certification_transfer:false}));
  });
});

describe("STEM-02: independent rational domain, synthetic QA only",()=>{
  it.each([
    ["Calcula √(2/8) + 1/2 − 1/4.","3/4"],
    ["Calcula √(8/2) + 1/3 − 1/3.","2"],
    ["Calcula √(0/8) + 1/3 − 1/3.","0"],
    ["Calcula √(998001/1) + 0/1 − 0/1.","999"],
    ["Calcula √(1/4) + 0/1 − 1/1.","-1/2"],
  ])("exact %s",(stimulus,expected)=>{
    expect(independent(stimulus)).toBe(expected);
  });
  it.each([
    "Calcula √(2/3) + 1/2 − 1/4.",
    "Calcula √(1/0) + 1/2 − 1/4.",
    "Calcula √(1/4) + 1/0 − 1/4.",
    "Calcula √(1/4) + 1/2 − 1/0.",
    "Calcula √(1000000/1) + 1/2 − 1/4.",
    "Calcula √(1/4) + 1/2 − 1/4.\n",
    "Calcula √(١/٤) + 1/2 − 1/4.",
    "Calcula √(1/4) + 1/2 + 1/4.",
  ])("reject %s",(stimulus)=>{
    expect(()=>independent(stimulus)).toThrow();
  });
});

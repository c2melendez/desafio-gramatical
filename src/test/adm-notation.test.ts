import {expect,it} from "vitest";
import {notation} from "../notation.mjs";
import {readFileSync} from "node:fs";

it("retains source and never interprets arbitrary TeX or HTML",()=>{
  const source="−2² y (−2)², 1/2, 1/3, CO₂ y cm², 0,5";
  const parts=notation(source);
  expect(parts.map(p=>p.raw).join("")).toBe(source);
  expect(parts.map(p=>p.math).join("")).toContain("<mfrac>");
  for(const raw of ["fecha 2/3","12/10/2026","1/2/3","√9/49","<img src=x>","\\href{evil}{x}"])
    expect(notation(raw)).toEqual([{raw}]);
});

it("consumes the immutable ADM 9.2 revision exactly once per local entry",()=>{
  for(const file of ["PROMPT_EJECUTOR_REPOSITORIO.md","docs/Sistema_modulos_Academia_PHUMA_Play_v7_6.md"]){
    const refs=[...readFileSync(file,"utf8").matchAll(/Academia_Play\/blob\/([^/]+)\/sistema-maestro\/stem\/v2\.2\/PROMPT_ADM\.md/g)];
    expect(refs.map(r=>r[1])).toEqual(["8b571dc16ec8e5d478b83da072f26a9d22174495"]);
  }
});

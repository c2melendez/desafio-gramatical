import {vi} from "vitest";
import {natural} from "../Natural";
import {createElement} from "react";
import {render} from "@testing-library/react";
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
    expect(refs.map(r=>r[1])).toEqual(["77c1f541ad09b2dcf390ad5d0d007c21038d85ad"]);
  }
});

it("keeps ADM publication retroactive and the full exam disabled",()=>{
  const prompt=readFileSync("PROMPT_EJECUTOR_REPOSITORIO.md","utf8");
  for(const clause of ["incluidos los ya cerrados", "claves de respuesta y explicaciones", "Mantener el examen global deshabilitado", "Conservar fuera de Pages los expedientes internos"])
    expect(prompt).toContain(clause);
});

it("keeps scales distinct from times and preserves factor order",()=>{
  expect(notation("Hora 10:30")).toEqual([{raw:"Hora 10:30"}]);
  for(const raw of ["escala 1:2500","razón 3:4","operarios × horas","11(x + 5) − 6 = 5x + 115"]){
    const parts=notation(raw);
    expect(parts.map(p=>p.raw).join("")).toBe(raw);
    expect(parts.some(p=>p.math)).toBe(true);
  }
});

it("keeps option identity and one accessible text while the visual math changes",()=>{
  const choose=vi.fn();
  const option=(text:string)=>createElement("button",{onClick:()=>choose(text)},natural(text));
  vi.stubGlobal("MathMLElement",globalThis.MathMLElement??Element);
  try {
    const view=render(option("1/2"));
    const button=view.getByRole("button",{name:"1/2"});
    expect(button.querySelector("[data-adm92]")?.shadowRoot?.querySelector("mfrac")).toBeTruthy();
    button.click();
    expect(choose).toHaveBeenCalledWith("1/2");
    view.rerender(option("CO₂"));
    expect(button.textContent).toBe("CO₂");
    expect(button.querySelector("[data-adm92]")?.shadowRoot?.querySelector("msub")).toBeTruthy();
    view.unmount();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("groups only explicitly scoped fractional roots and preserves the fallback",()=>{
  const raw="√(9/289)";
  const parts=notation(raw);
  expect(parts.map(p=>p.raw)).toEqual([raw]);
  expect(parts[0].math).toMatch(/<msqrt>[\s\S]*<mfrac>[\s\S]*<\/mfrac>[\s\S]*<\/msqrt>/);
  expect(notation(raw,()=>{throw Error("offline")})).toEqual([{raw}]);
  expect(notation("√9/289")).toEqual([{raw:"√9/289"}]);
});

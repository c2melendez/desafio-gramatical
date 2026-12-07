import {describe,it,expect} from "vitest";
import plan from "../../qa/certification/rdg/plans/MAT-ARIT-01-R6-UNI-candidate.json";
import map from "../../qa/certification/rdg/evidence/MAT-ARIT-01-R5-C09-bidirectional.json";
import {mathM3R197CandidatePool} from "../lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "../lib/math-m1";
describe("UNI native operations family profiles",()=>{it("binds specific profiles to actual families and guided activities",()=>{
 const rows=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m)));
 expect(rows).toHaveLength(450);
 const specs=[{"id":"division-producto-izquierda-derecha","obj":"OP-01","activity":"A3"},{"id":"reconstruir-inventario-inicial","obj":"OP-02","activity":"A18"},{"id":"factor-comun-diferencia-compuesta","obj":"OP-03","activity":"A25-R5"},{"id":"r63-inversa-dos-raices","obj":"OP-04","activity":"A24-R5"}];
 const route=plan.route_specs[0];expect(route.uni_review.profiles).toHaveLength(8);
 for(const s of specs){const p=route.uni_review.profiles.find(q=>q.id===s.id)!;const members=rows.filter(q=>q.family===s.id);console.log('ADM_UNI_FAMILY_IDENTITY '+JSON.stringify({family:s.id,members:members.map(q=>({id:q.id,level:q.level,mode:q.mode})),status:members.length?'NATIVE_FAMILY_REVIEW':'HISTORICAL_ONLY_REVIEW',new_pass:0}));expect((map.links as Record<string,string[]>)[s.id]).toContain(s.activity);expect(route.activities.some(a=>a.id===s.activity&&a.objective_ids.includes(s.obj))).toBe(true);expect(p.objective_ids).toEqual([s.obj]);expect(p.alternatives).toHaveLength(3);expect(p.alternatives.some(a=>!a.simulation)).toBe(true);expect(p.independent_oracle).toContain("pendiente");expect(p.indicator).toContain("No medido");}
 expect(specs.filter(s=>rows.some(q=>q.family===s.id)).length).toBeGreaterThan(0);
 expect(route.uni_review.profiles.find(q=>q.id==="reconstruir-inventario-inicial")?.transfer).toContain("REQUIERE_TRANSFERENCIA_ESPECIFICA");
});});

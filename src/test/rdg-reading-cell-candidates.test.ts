import {describe,it,expect} from "vitest";
import {REVIEW_CANDIDATE_ROUTES} from "../lib/rdg/reading-cell-candidates";
// Independently transcribed from plan objectives and transfer oracles; never
// derive the expected key from the candidate's own answer field.
const expected:Record<string,[string,string]> = {
 "IP-A1":["IP-01","Conservar semillas locales para la próxima siembra"],
 "IP-A2":["IP-02","Clientes y puestos ayudan a reducir los desechables"],
 "IP-A3":["IP-03","Horario sabatino ampliado para facilitar el acceso estudiantil"],
 "IP-T1":["IP-01","El grupo aprovecha agua de lluvia para regar el huerto"],
 "IP-T2":["IP-02","Los grupos ajustan y revisan horarios para reducir conflictos por ruido"],
 "IP-T3":["IP-03","Cómo conservar y organizar fotografías familiares"],
 "CE-A1":["CE-01","Porque carece de organización celular y replicación autónoma"],
 "CE-A2":["CE-02","A procariota; B eucariota"],
 "CE-A3":["CE-03","Síntesis de proteínas"],
 "CE-A4":["CE-04","Pared de celulosa y cloroplastos"],
 "CE-T1":["CE-01","Las células nuevas provienen de células preexistentes"],
 "CE-T2":["CE-02","El microorganismo con envoltura nuclear presenta organización eucariota"],
 "CE-T3":["CE-03","Producción de ATP por respiración aerobia mitocondrial"],
 "CE-T4":["CE-04","Puede ser una célula vegetal no fotosintética"]
};
describe("R55 review routes remain isolated candidates",()=>{
 it("covers all seven mapped objectives with separate guided and transfer tasks",()=>{
  const all=REVIEW_CANDIDATE_ROUTES.flatMap(r=>[...r.lessons,...r.transfer]);
  expect(all).toHaveLength(14);
  expect(new Set(all.map(t=>t.id)).size).toBe(14);
  expect(new Set(all.map(t=>t.prompt)).size).toBe(14);
  for(const r of REVIEW_CANDIDATE_ROUTES){
   expect(r.status).toBe("CANDIDATE_NOT_READY");
   for(const group of [r.lessons,r.transfer]){
    expect(new Set(group.flatMap(t=>t.objectiveIds))).toEqual(new Set(r.objectives));
   }
   expect(r.lessons.every(t=>t.bridge && t.bridge.length>=2)).toBe(true);
  }
 });
 for(const r of REVIEW_CANDIDATE_ROUTES)for(const t of [...r.lessons,...r.transfer]){
  it(t.id+" has one keyed response and causal feedback for each distractor",()=>{
   const [objective,key]=expected[t.id];
   expect(t.objectiveIds).toEqual([objective]);
   expect(t.answer).toBe(key);
   expect(t.options).toHaveLength(4);
   expect(new Set(t.options).size).toBe(4);
   expect(t.options.filter(x=>x===key)).toHaveLength(1);
   const wrong=t.options.filter(x=>x!==key);
   expect(Object.keys(t.errors).sort()).toEqual([...wrong].sort());
   expect(new Set(Object.values(t.errors)).size).toBe(3);
   expect(Object.values(t.errors).every(x=>x.trim().length>10)).toBe(true);
   expect(t.explanation.trim().length).toBeGreaterThan(20);
  });
 }
});

// R87: repairs must preserve the independent transfer keys, distinguish partial truth and unsupported inference.
it("R87 tests plausible partial titles and explicitly shared organelles",()=>{
 const all=REVIEW_CANDIDATE_ROUTES.flatMap(r=>[...r.lessons,...r.transfer]);
 const title=all.find(t=>t.id==="IP-T3")!;
 expect(title.errors["Proteger fotografías familiares de la humedad"]).toContain("omite ordenar");
 expect(title.errors["Organizar fotografías familiares por fecha"]).toContain("omite la conservación");
 expect(title.errors["Digitalizar y organizar fotografías familiares"]).toContain("no indicada");
 const contrast=all.find(t=>t.id==="CE-A4")!;
 expect(contrast.prompt).toContain("Ambos modelos presentan núcleo, ADN y mitocondrias");
 expect(contrast.prompt).toContain("carece de ambos");
 expect(contrast.answer).toBe("Pared de celulosa y cloroplastos");
 const transfer=all.find(t=>t.id==="CE-T4")!;
 expect(transfer.errors["Debe ser animal porque tiene mitocondrias"]).toContain("vegetales también poseen mitocondrias");
 expect(transfer.errors["Es vegetal únicamente si posee cloroplastos"]).toContain("No todas");
 expect(transfer.errors["Es vegetal y necesariamente realiza fotosíntesis"]).toContain("no implica fotosintetizar");
});

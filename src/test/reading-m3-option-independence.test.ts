import { expect, it } from "vitest";
import { READING_SUBTOPICS, readingPool, readingPoolR243 } from "@/lib/reading";

const levels = ["principiante", "intermedio", "avanzado"] as const;
const labels = ["A", "B", "C"] as const;

it("equilibra las alternativas M3 de Lectura sin cambiar las claves de sus tres fuentes", () => {
  const counts = [0, 0, 0];
  for (const subtopic of READING_SUBTOPICS) {
    for (const [index, level] of levels.entries()) {
      const pool = (subtopic==="Vocabulario en contexto"?readingPoolR243:readingPool)(level, subtopic, "quiz");
      const byId = new Map(pool.map((item) => [item.id, item]));
      for (const item of pool.filter((candidate) => candidate.id.startsWith("m3-reading-"))) {
        const clauses = item.options.map((option) =>
          option.match(/^Fuente A: (.+); Fuente B: (.+); Fuente C: (.+)$/s)?.slice(1),
        );
        expect(clauses.every(Boolean), item.id).toBe(true);
        expect(new Set(item.options).size, item.id).toBe(4);
        for (const [column, label] of labels.entries()) {
          const source = byId.get(item.sourceIds[column]);
          expect(source, `${item.id} · ${label}`).toBeDefined();
          const value = source!.options[source!.answer];
          const key = subtopic === "Lectura crítica" && column < 2 ? value.replace(/\.$/, "") : value;
          expect(clauses[item.answer]?.[column], `${item.id} · ${label}`).toBe(key);
          expect(clauses.filter((row) => row?.[column] === key), `${item.id} · ${label}`).toHaveLength(2);
        }
        counts[index]++;
      }
    }
  }
  expect(counts).toEqual([70, 105, 175]);
});

it("R252 mantiene dos alternativas por fuente y exige tres decisiones independientes",()=>{
 for(const level of levels){
  const rows=readingPool(level,'Vocabulario en contexto','quiz').filter(q=>q.id.startsWith('m3-'));
  expect(rows.length).toBe(({principiante:10,intermedio:15,avanzado:25})[level]);
  for(const q of rows){
   if(!('sourceContrast' in q&&q.sourceContrast))throw Error(q.id);
   const options=q.sourceContrast.options.map(x=>x.split(/; Fuente [BC]: /));
   for(const i of [0,1,2]){
    expect(new Set(options.map(row=>row[i])).size).toBe(2);
    expect(options.filter(row=>row[i]===options[q.answer][i])).toHaveLength(2);
   }
  }
 }
});

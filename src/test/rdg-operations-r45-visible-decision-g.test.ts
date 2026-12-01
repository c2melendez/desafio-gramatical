import {createHash} from "node:crypto";
import {expect,it} from "vitest";
import {mathM3Pool,mathM3R38CandidatePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR41Candidate} from "@/lib/math-operations-r41-candidate";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
// Source: production CI 46321327381 job 141529878140, exact R36/R37/R41 candidate hashes.
const hashes=new Map<string,string>([
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-0",
    "9101adf208bc1cff37b2092c5d40028df9e6ecf3a82fbd6ec84cdbbf7971be59"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-1",
    "cee45d8827591603221e7bea381b78f35ab86c78f6c787995c8ece783b5c8ca9"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-2",
    "62f7142647eba5db6075f6bdbe96f26817462bf625312cd26ef6841561f9f358"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-3",
    "da71a9f0ef5146faa012d6f8c3172931120652d37c1e9a1aa85df4d645b0958b"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-4",
    "4d97db40a7afa74bf8a4d1985c5203b4b2b47b81c7b614a80c831d4d62fb176d"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-5",
    "abc97a957f8214ed0d37805d47da50414ad1ddc2e30d586bf2ad7b95924e2aec"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-6",
    "7cac95dff723f915e245d85012a40ad5e05ab8283950c3868f4d40cc844d3246"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-7",
    "7792b91fa08ca4f5dce8ba81a303ad8cc11563c86cbc1346ec7676eedf63ec88"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-8",
    "9f2d231d8aec22fb0a4346bd8a64837b17115af50c79b50dd6b44bed73216d25"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-9",
    "2a108a70cb75689249f475341a39aa12782cd3a9e975a016bf12b15b8dd2eddc"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-10",
    "aecd563748319e1789f00ecccdd9d839546bcc405c0e8ef38ff20613a75b0dae"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-11",
    "332b711188c608d1fddaf42d170677cc14a82373b00608f344f8fa84b556c890"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-12",
    "bbb6d859131dd8a3e1b40cba435c905d3322b4792db151e2f74f5fed76ed93d4"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-13",
    "f8038b888200433e5a5c9d1c4ec8981ed36adbdf9443d13682e0d72a28edda0e"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-14",
    "77d1c445245a32b9beeab37af21f584121aaa7a1b3034fa07317b93d3ffb8987"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-15",
    "d5e7efec7293a2265be8bc1d77a92d74593ba4d9daf8b96aa6b2e929e09c4d3a"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-16",
    "158f40a0e169fdc666340297499f5b63ce820c8d8ef5f3800e2a5d4fb4d86f33"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-17",
    "d6807c3e150189820e7fd4f768c0029a38a4b01b1e133c473ab8c80405b771e7"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-18",
    "c2a242a844983ef8723dbccc40077a3f424bfce532e7d3c593885a1603865e28"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-avanzado-19",
    "d2f3795c21fff8f419edec95b7d68275674019f2e4ca6db7e1b30c202d1fcaa6"
  ],
  [
    "math-m2-aritmetica-operaciones-clasificar-avanzado-24",
    "a30596d1e5cda25da8e423bb26468d94f0f9197f90b82b998bd5548ec3595d5e"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-12",
    "fd1fc75d4eb397ec68e3de89d01fa5a86d605f81a254189f83d9762c5bda864a"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-13",
    "32986e9a9f863afe4896cee842428d6e61f76071f353bd3c2852d760c17c4139"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-14",
    "674b27e2f3489059a03654576be06e397e503249887b1d75b31dd46a9346df0e"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-15",
    "6cba1bafbde389da4b43ac8330931393526eed3a0498f1edba3a30ba9cfbdaa7"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-16",
    "0fbd458991ab390710806766a22e5cbe783277d4075a9f4677c5192f0d18105f"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-17",
    "3c1b73ecd2b47e3a6546a2933c4541a098d19a8bf30ab44aeb8e7ce90993b276"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-18",
    "ecf074e02872027bd77913f37c2f51c9faca66a1726f164cae499520b96fac35"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-19",
    "3c8bcab989bcfe10782290c3f1d18f632170e56e2fdb9a16424960f5e8a26d1b"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-20",
    "20e32f5e89014c868836287a9c378c5a3a3c38833af2c7f2e6004ca1f35759d4"
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-21",
    "f5be010fde381a5df9ddf34d8fcd6fd5b51b84119081080a1755699f17f05c3e"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-principiante-1",
    "ece9274d5e5681f39ccb91e84bff1212a3862cd45f8b983aba415bfe4b544bc0"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-principiante-2",
    "703a85f21cd02c7f7a38c8a332d48f5316851199a190e8d90bcca5bf12e758e8"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-principiante-4",
    "42eb80be9316ca91f7c0ff38d437925096b2b2f38451c70639c17a4b60a2bee5"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-principiante-7",
    "938e094aa4129521be7172d298b7b05273c32822f40e2ee386984e65e687d8a4"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-0",
    "ba7a974997f9d076a0259cb800c7a8c09e7d90ead4e4d893ae181e9aa6916d37"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-1",
    "46c0a8d3a2decec4defc01b97bb7c168f39a74b0bd2a020dbf5065962493d929"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-5",
    "49be879aa903d3e000967f45d939012878e279595dce41313c08eee1e6f37872"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-6",
    "1b57935afdaecaa3d7841efddd96cd4e4a3a1ff55a94dcb04a3dfe3fa04acdc8"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-7",
    "b34bab712d85d61badb6dc2c6620601a1110b96564204b83ce4bdc09a4158147"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-8",
    "136763d50c511c0372f16172bed93eeacd3e545dfcdb3fa28126a203413b1639"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-9",
    "a4f8a1ddc7d4c4570b54b50c62643b8519c19bc51543709ecfb6faa1a9fbcc20"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-12",
    "9211a09de109e767950f41c501f31b9dda1298b22c3c23b7ef0f0bcfe9106916"
  ],
  [
    "math-m1-aritmetica-operaciones-clasificar-intermedio-14",
    "832ce99deceae7381eaf157d0faa770fac2384f26b6a1e09408583365c3cb4a2"
  ],
  [
    "math-m2-aritmetica-operaciones-clasificar-intermedio-18",
    "7b9740eee0cdccb106d8dbf134d9c49bd084b98dd21888107797d51f2e362c7f"
  ],
  [
    "math-m2-aritmetica-operaciones-clasificar-intermedio-19",
    "5bba821a88b495a389a3cbcba78c9256da95cd2a93dcc01ade32db9a278bb50a"
  ]
]);
const norm=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[−–]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\s+/g,"");
function task(s:string){
 const a=/^La expresión (.+) vale -?\d+(?:\/\d+)?\.$/.exec(s);
 if(a)return a[1];
 return s.replace(/\s*El resultado es -?\d+\.$/,"");
}
const expressions=(s:string)=>(norm(s).match(/[0-9()+*/-]+/g)??[]).filter(x=>/\d/.test(x)&&/[+*/-]/.test(x)&&x.replace(/[^0-9]/g,"").length>=2);
const shape=(s:string)=>s.replace(/\d+/g,"#");
it("R45: G screen uses the visible classification decisions, not the hidden reference prompt",()=>{
 const active=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3Pool("Aritmética","Operaciones",l,m)));
 const candidates=MATH_LEVELS.flatMap(l=>mathM3R38CandidatePool("Aritmética","Operaciones",l,"clasificar").map(repairOperationR41Candidate)).filter(q=>hashes.has(q.id));
 expect(active).toHaveLength(450);expect(candidates).toHaveLength(46);
 for(const q of candidates)expect(sha(q)).toBe(hashes.get(q.id));
 const candidateIds=new Set(candidates.map(q=>q.id));
 const items=active.filter(q=>!candidateIds.has(q.id)).concat(candidates);
 expect(items).toHaveLength(450);
 // Only assertions are visible in classification mode; never compare hidden
 // reference prompts as if the student had seen them.
 const visible=items.flatMap(q=>q.mode==="clasificar"?q.assertions.map(a=>({id:q.id,text:task(a.text),mode:q.mode})): [{id:q.id,text:q.prompt,mode:q.mode}]);
 const repaso=[...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(q=>({id:q.id,text:q.prompt,mode:"repaso"}));
 const references=[...visible,...repaso].map(r=>({...r,norm:norm(r.text),expr:expressions(r.text)}));
 const combos=new Map<string,number>();
 const report=candidates.map(q=>{
  const decisions=q.assertions.map(a=>{
   const t=task(a.text),key=norm(t),e=expressions(t);
   const same=references.filter(r=>r.id!==q.id&&(r.norm===key||e.some(x=>r.expr.includes(x))));
   const structure=references.filter(r=>r.id!==q.id&&e.some(x=>r.expr.some(y=>shape(x)===shape(y))));
   return {exact:[...new Set(same.map(r=>r.id))],structural:[...new Set(structure.map(r=>r.id))],repaso:same.filter(r=>r.mode==="repaso").map(r=>r.id)};
  });
  const combo=q.level+"|"+q.assertions.map(a=>shape(norm(task(a.text)))).sort().join("|");
  combos.set(combo,(combos.get(combo)??0)+1);
  return {id:q.id,hash:sha(q),level:q.level,decisions,combo};
 });
 expect(report.reduce((n,r)=>n+r.decisions.length,0)).toBe(138);
 for(const r of report)console.log("RDG_R45_LOCAL_SCREEN "+JSON.stringify({...r,comboCount:combos.get(r.combo)}));
 const all=report.flatMap(r=>r.decisions);
 console.log("RDG_R45_LOCAL_SUMMARY "+JSON.stringify({candidates:46,decisions:138,active:450,visibleReferences:references.length,exactSignals:all.filter(x=>x.exact.length).length,structuralSignals:all.filter(x=>x.structural.length).length,repasoSignals:all.filter(x=>x.repaso.length).length,uniqueCombinations:combos.size,maxCombination:Math.max(...combos.values()),semanticPass:0}));
 // Equal structures or subexpressions are diagnostic flags, not material
 // duplicates or grounds to promote. Review by ID and actual decision.
});

import {readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {canonicalValue,solveVisiblePrompt} from "./visible-operation-oracle.mjs";
const need=(x,m)=>{if(!x)throw Error(m)};
const f=x=>canonicalValue(String(x));
const val=(a,b=1)=>f(a+"/"+b);
export function independentSubdecisions(q){
 const n=q.prompt.match(/\d+/g)?.map(Number)??[],[a,b,c,d,e,k]=n;
 const reference=solveVisiblePrompt(q.prompt);
 let step=reference.step,aux=null;
 switch(q.operation){
 case "resta-de-entero-negativo":step=a+b;break;
 case "cociente-con-agrupacion":step=b+c;break;
 case "producto-negativo-y-suma":step=-a*b;aux=a*b;break;
 case "cero-dividido-por-no-cero":step=a-b;aux=val(a-b,c);break;
 case "division-producto-izquierda-derecha":step=val(a,b);break;
 case "precedencia-sin-parentesis":step=b*c;break;
 case "prioridad-de-operaciones":step=a+b;break;
 case "raiz-producto-suma-resta":step=Math.sqrt(a);break;
 case "factor-comun-diferencia-compuesta":step=c-d;break;
 case "resta-anidada-distributiva":step=d-e;break;
 case "cancelacion-cruzada-de-productos":step=b*n.at(-1);aux=a*b;break;
 case "dos-raices-en-producto-agrupado":step=Math.sqrt(a)-b;aux=c+Math.sqrt(d);break;
 case "completar-igualdad-distributiva":step=a*(b-c);aux=d*(e+k);break;
 case "factor-desconocido-tras-cancelar":step=a*(b+c)-d*e;aux=d*e;break;
 case "raiz-racional-resta-agrupada":step=val(c*k-e*d,d*k);aux=val(Math.sqrt(a),Math.sqrt(b));break;
 case "distribuir-sobre-raiz-racional":{const p=Math.sqrt(b),t=Math.sqrt(c);step=val(p*e-d*t,t*e);aux=val(p,t);break}
 case "distributiva-signo-negativo":step=c;break;
 case "factor-comun-dos-grupos":step=b-d;break;
 case "diferencia-productos-no-identicos":step=a*(b-c);break;
 case "raiz-producto-cociente-agrupado":step=Math.sqrt(b)*c;break;
 case "distributiva-y-cancelacion":step=b;break;
 case "comparar-cambios-compensados":aux=c-e;break;
 case "reconstruir-cantidad-por-grupo":aux=b;break;
 }
 need(step!==null,"unresolved first step "+q.id);
 return {value:reference.value,step:f(step),aux:aux===null?null:f(aux)};
}
const resultClaim=/^El resultado (solicitado|correcto|de la situación o expresión) es /;
const auxClaim=/^(El producto de los valores absolutos|El cociente antes de sumar|El factor después del cambio|Para deshacer el retiro|El producto común que se cancela|El segundo paréntesis|El valor completo del lado derecho|El producto que aparece con signos opuestos|La raíz cuadrada principal del radical)/;
export function auditSubdecisions(q){
 const o=independentSubdecisions(q),s=q.steps[0];
 need(f(s.choices[s.answerIndex])===o.step,"step mismatch "+q.id);
 const claims=q.mode==="clasificar"?q.assertions.map(a=>{
  const target=a.text.startsWith("El valor correcto del paso «")?"step":resultClaim.test(a.text)?"value":auxClaim.test(a.text)?"aux":null;
  need(target&&o[target]!==null,"unrecognized target "+q.id+" "+a.text);
  const m=/([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);
  need(m,"unrecognized numerical claim "+q.id);
  const truth=f(m[1].replace("−","-"))===o[target];
  need(truth===a.truth,"truth mismatch "+q.id);
  return {text:a.text,target,truth,value:o[target]};
 }):[];
 const feedback=[];
 if(q.mode==="construir"&&!q.stepOptionExplanations){
  const [a,b]=q.prompt.match(/\d+/g).map(Number);
  const v=b+(q.operation==="modificar-parentesis-y-factor"?2:0);
  const alternatives=q.operation==="distributiva-y-cancelacion"?[-b,a+b,0,a]:[a-v,a*v,a,v];
  for(const [i,t] of s.choices.entries())if(i!==s.answerIndex){
   need(alternatives.some(z=>f(z)===f(t)),"step lacks causal model "+q.id);
   feedback.push({choice:t,source:"operationStepReason fallback",matched:true});
  }
 }
 return {id:q.id,oracle:o,claims,feedback,repeatedTarget:claims.length!==new Set(claims.map(c=>c.target)).size};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href&&process.argv[2]){
 const source=JSON.parse(readFileSync(process.argv[2],"utf8"));
 const rows=source.records.filter(x=>!x.successor).map(x=>({...auditSubdecisions(x.model),content_hash:x.content_hash}));
 const summary={steps:rows.length,claims:rows.reduce((n,x)=>n+x.claims.length,0),feedback:rows.reduce((n,x)=>n+x.feedback.length,0),repeated:rows.filter(x=>x.repeatedTarget).length,semantic_pass:0};
 need(summary.steps===257&&summary.claims===237&&summary.feedback===177&&summary.repeated===51,"scope mismatch");
 if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify({authority:"SUBDECISION_ORACLE_NO_SEMANTIC_PROMOTION",scope:source.scope,checkout:source.checkout,summary,rows},null,2)+"\n");
 console.log("R62_SUBDECISIONS "+JSON.stringify(summary));
}

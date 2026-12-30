import type {Level,Mode} from './grammar';
import type {WritingItem} from './writing';

const objects=['los planos','las actas','los mapas','las cartas','los informes','las fichas','los carteles','las copias','los recibos','las notas','los textos','las listas','los permisos','las solicitudes','los folletos'];
const places=['la estación','la escuela','el museo','la alcaldía','la biblioteca','el puerto','el vivero','la radio','la fábrica','el mercado'];
const names=['Ada','Beatriz','Clara','Daniela','Elena','Flor','Gloria','Helena','Inés','Julia','Karla','Luz','Marta','Nadia','Olga','Pilar','Rosa','Sara','Teresa','Vera'];
const mix=(a:string[],i:number)=>[...a.slice(i%4),...a.slice(0,i%4)] as [string,string,string,string];
export function editCorrection(rows:WritingItem[],level:Level,mode:Mode):WritingItem[]{
 return rows.map((old,i):WritingItem=>{
  const {id}=old;
  const base={id,level,subtopic:'Corrección' as const,reviewStatus:'editorial-draft' as const,...('sourceIds' in old?{sourceIds:old.sourceIds}:{})};
  const r=i*3+['quiz','clasificar','construir'].indexOf(mode),site=places[Math.floor(r/15)%10]!,obj=objects[r%15]!;
  let gap:string,key:string,raw:string[],why:string,steps:[string,string,string];
  if(level==='principiante'){
   const singular=(r+Math.floor(r/15))%2===0;
   const subject=singular?'La carpeta de '+obj:'Las copias del expediente';
   const s=singular?subject:'Las copias del expediente sobre '+obj;
   key=singular?'está':'están';raw=['está','están','estoy','estamos'];
   gap='En '+site+', '+s.toLowerCase()+' ___ en revisión.';
   why='El núcleo del sujeto es «'+(singular?'carpeta':'copias')+'». El complemento no cambia su número. En tercera persona corresponde «'+key+'».';
   steps=['En '+site+' se revisa el sujeto «'+s+'».','Su núcleo es «'+(singular?'carpeta», en singular.':'copias», en plural.'),'Por esa concordancia, se escribe «'+s+' '+key+' en revisión».'];
  }else if(level==='intermedio'){
   const exist=(r+Math.floor(r/15))%2===1,n=2+r%9;
   key=exist?'había':'habían';raw=['había','habían','habías','habíamos'];
   gap=exist?'En '+site+' ___ '+n+' consultas pendientes sobre '+obj+'.':'En '+site+' las revisoras ___ solicitado '+obj+' antes del cierre.';
   why=exist?'Aquí se indica existencia. «Haber» es impersonal y permanece en singular aunque haya varias consultas.':'«Solicitado» forma un tiempo compuesto con el auxiliar. El sujeto «las revisoras» exige la tercera persona plural.';
   steps=['El borrador de '+site+' menciona '+(exist?'la existencia de '+n+' consultas sobre '+obj:'una petición de '+obj+' hecha por las revisoras')+'.',exist?'Ese uso de «haber» carece de sujeto.':'Esa petición se expresa con un auxiliar y el participio «solicitado».','Por ese análisis, la versión final dice «'+gap.replace('___',key).slice(0,-1)+'».'];
  }else{
   const a=names[r%20]!,b=names[(r%20+1+Math.floor(r/20))%20]!,first=(r+Math.floor(r/20))%2===0;
   const owner=first?a:b,other=first?b:a;
   const part=['reseña','crónica','carta','propuesta','guía','ponencia','novela'][Math.floor(r/30)]!;
   key='de '+owner;raw=[key,'de '+other,'de ambas','sin firma'];
   gap=a+' mostró a '+b+' una '+part+'. Solo '+(first?'quien la mostró':'quien la recibió')+' la escribió y la firmó. Para precisar la autoría, completa la expresión «la '+part+' ___».';
   why=owner+' es '+(first?'quien muestra':'quien recibe')+' el escrito. La firma y la autoría le corresponden solo a ella. Nombrarla evita la ambigüedad de «su».';
   steps=[a+' enseñó a '+b+' su '+part+'.','En esa frase, «su» admite dos lecturas. La firma identifica a '+owner+' como única autora.','Con esa prueba, se precisa el texto así: «'+a+' enseñó a '+b+' la '+part+' de '+owner+'».'];
  }
  if(mode==='construir')return {...base,steps,hint:'Ordena el borrador, el análisis y la versión revisada.',explanation:why+' '+steps.join(' ')};
  const options=mix(raw,(r+Math.floor(i/4))%4);
  const explanation=why+' La revisión queda así: '+gap.replace('___',key);
  if(mode==='quiz')return {...base,options,connector:key,gap,explanation};
  const wrong=raw.find(x=>x!==key)!;
  return {...base,options,flawed:gap.replace('«la ', 'la ').replace('___»','___').replace('___','«'+wrong+'»'),correctConnector:key,correctSentence:gap.replace('«la ', 'la ').replace('___»','___').replace('___',key),explanation};
 });
}

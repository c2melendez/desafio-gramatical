import {CAT_LABEL,type Cat,type Level,type Mode} from './grammar';
const names='artista médica jueza editora alumna vecina autora poeta diseñadora arquitecta profesora directora abogada fotógrafa científica'.split(' ');
const actions='lee canta viaja dibuja trabaja estudia investiga escribe corre descansa baila sonríe camina ensaya escucha'.split(' ');
const traits='joven paciente amable curiosa prudente alegre atenta creativa entusiasta responsable'.split(' ');
const ways='hoy mañana aquí allí temprano tarde mucho poco ahora siempre'.split(' ');
const verbs='revisa consulta analiza conserva estudia examina comparte presenta comprueba guarda'.split(' ');
const things='informe documento presupuesto contrato registro resumen formulario expediente plan artículo proyecto archivo texto mensaje catálogo'.split(' ');
export function categories(source:readonly {id:string}[],level:Level,mode:Mode){
 const k=['principiante','intermedio','avanzado'].indexOf(level);
 return source.map(({id},i)=>{
  const n=i+source.length*['clasificar','quiz','construir'].indexOf(mode);
  const a=n%15,b=Math.floor(n/15);
  const words=[
   ['La',names[a],actions[b]],
   ['Una',names[a],traits[b],actions[(a+b)%15],ways[(a+3*b)%10]],
   [['Ella','Él','Usted'][b%3],verbs[(b+a)%10],['cuidadosamente','atentamente','detenidamente','minuciosamente','personalmente'][Math.floor(b/3)],'cada',things[a]]
  ][k];
  const pattern:Cat[]=k===0?['determinante','sustantivo','verbo']:k===1?['determinante','sustantivo','adjetivo','verbo','adverbio']:['pronombre','verbo','adverbio','determinante','sustantivo'];
  const clues:Partial<Record<Cat,string>>={
   determinante:'Introduce el sustantivo «'+words[k===2?4:1]+'».',
   sustantivo:k===2?'Nombra lo que se examina o maneja y va precedido por cada.':'Nombra a la persona que realiza la acción.',
   adjetivo:'Atribuye una cualidad a «'+words[1]+'» y concuerda con ese nombre.',
   verbo:'Expresa la acción en presente y en tercera persona singular.',
   adverbio:'Modifica el verbo «'+words[k===2?1:3]+'» sin concordar con el sujeto.',
   pronombre:'Designa a quien actúa y es sujeto sin acompañar a un nombre.'
  };
  const tokens=words.map((t,j)=>({t,c:pattern[j],exp:CAT_LABEL[pattern[j]]+'. '+clues[pattern[j]]}));
  if(mode==='clasificar')return {id,tokens};
  const sentence=words.join(' ');
  if(mode==='quiz'){
   const pos=i%words.length,key=CAT_LABEL[pattern[pos]];
   const options=Array.from(new Set([key,...pattern.map(x=>CAT_LABEL[x]),'Adjetivo','Pronombre'])).slice(0,4);
   options.unshift(...options.splice((i+Math.floor(i/4))%4));
   return {id,q:'En «'+sentence+'», ¿qué categoría tiene «'+words[pos]+'»?',options,answer:options.indexOf(key),exp:tokens[pos].exp};
  }
  const tiles=[...tokens.map(x=>({w:x.t,c:x.c})),{w:'pero',c:'conjuncion' as Cat},{w:'desde',c:'preposicion' as Cat}];
  return {id,pattern,tiles,solutions:[sentence],hint:['Identifica a la persona y después su acción.','Coloca la cualidad junto al nombre y termina con la circunstancia.','Empieza por el pronombre y coloca el modo después del verbo.'][k],exp:tokens.map(x=>'«'+x.t+'» '+x.exp).join(' ')};
 });
}

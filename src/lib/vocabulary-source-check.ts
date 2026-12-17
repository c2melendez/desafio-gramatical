// The original four combinations retain the literal keys of the source bank.
// This assessed contrast uses contextual paraphrases at the same answer index.
export type SourceContrast = {
 options: [string,string,string,string];
 explanation: string;
};
export function sourceColumns(choice:string){
 const match=/^Fuente A: (.+); Fuente B: (.+); Fuente C: (.+)$/s.exec(choice);
 if(!match)throw new Error("Combinación de fuentes incompleta");
 return match.slice(1);
}
export function sourceQuestions(question:string,options:SourceContrast["options"]){
 const prompts=question.split(/ [ABC]: /).slice(1);
 const rows=options.map(sourceColumns);
 if(prompts.length!==3)throw new Error("Faltan preguntas de contexto");
 return prompts.map((prompt,i)=>{
  const choices=Array.from(new Set(rows.map(row=>row[i])));
  if(choices.length!==2)throw new Error("Contraste incompleto");
  return {prompt,choices};
 });
}
export function gradeSources(answers:readonly string[],pick:number,contrast:SourceContrast,key:number){
 const expected=sourceColumns(contrast.options[key]);
 const errors=expected.flatMap((v,i)=>answers[i]===v?[]:["ABC"[i]]);
 return {errors,correct:answers.length===3&&errors.length===0&&pick===key};
}

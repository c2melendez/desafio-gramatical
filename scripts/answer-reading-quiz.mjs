import assert from 'node:assert/strict';

// El recorrido comprueba navegación. El oráculo por alternativa se ejecuta en M4.
export async function answerReadingQuiz(page){
 const main=page.locator('main');
 const confirm=main.getByRole('button',{name:'Confirmar las tres elecciones',exact:true});
 const choices=main.locator('div.grid.gap-3 button');
 await confirm.or(choices.first()).first().waitFor({state:'visible'});
 if(await confirm.isVisible()){
  const groups=main.locator('fieldset');
  assert.equal(await groups.count(),3,'Se requieren las fuentes A, B y C');
  for(let i=0;i<3;i++){
   assert.ok(await confirm.isDisabled(),'Confirmación prematura');
   const radios=groups.nth(i).getByRole('radio');
   assert.equal(await radios.count(),2,'Dos interpretaciones por fuente');
   await radios.first().check();
  }
  await confirm.click();
  await choices.nth(3).waitFor();
  assert.equal(await main.locator('fieldset input:enabled').count(),0,'Las tres decisiones deben quedar fijas');
  assert.equal(await main.locator('fieldset input:checked').count(),3);
 }
 assert.equal(await choices.count(),4,'Cuatro alternativas de síntesis');
 await choices.first().click();
 await main.getByTestId('learning-feedback').waitFor({state:'visible'});
}

import {projectArithmeticGames,rankArithmeticGames} from './fractions-game-candidates.mjs';
import {PERCENTAGES_REVIEW as review} from '../../../src/lib/rdg/arithmetic-pilots.ts';

function design(f,n,l){
 const u=n+10,a=u*100,p=10+5*(n%5),b=u*p;
 const part=['Usaste el complemento.','Duplicaste la tasa.','Aplicaste cinco puntos de más.'];
 const amount=[b,a-b,2*b,b+5*u];
 const rest=[100-p,p,100-2*p,105-p];
 const remaining=['Elegiste el porcentaje retirado.','Descontaste dos veces la tasa.','Quitaste cinco puntos menos.'];
 if(f===1)return ['Un archivo reúne '+a+' documentos y digitalizó el '+p+' %. ¿Cuántos digitalizó?',
  ['Documentos por cada 1 %',u,2*u,10*u,5*u],['Calculaste el 2 %.','Calculaste el 10 %.','Calculaste el 5 %.'],
  amount,part,'Divide el total entre cien y multiplica por la tasa.',a+' ÷ 100 × '+p+' = '+b];
 if(f===4){
  const x=10+n%21,y=x+5+n%12,z=y+3+Math.floor(n/7)%10;
  return ['La asistencia pasó del '+x+' % al '+y+' % y luego al '+z+' %. ¿Cuántos puntos porcentuales ganó en total?',
   ['Puntos ganados en el primer tramo',y-x,y,x,x+y],['Tomaste la segunda tasa.','Tomaste la tasa inicial.','Sumaste las tasas.'],
   [z-x,z-y,z,z+x],['Mediste solo el segundo tramo.','Elegiste la tasa final.','Sumaste los extremos.'],
   'Resta las tasas en puntos porcentuales. Los aumentos parciales se suman.',y+' − '+x+' = '+(y-x)+' y '+z+' − '+x+' = '+(z-x)];
 }
 if(f===6){
  const t=8+n%7,y=u*(100-p-t);
  return ['De '+a+' parcelas, el '+p+' % tiene café y el '+t+' % cacao. Ninguna tiene ambos. ¿Cuántas carecen de los dos cultivos?',
   ['Porcentaje con alguno de los cultivos',p+t,p,t,100-p-t],['Omitiste el cacao.','Omitiste el café.','Elegiste el porcentaje sin cultivos.'],
   [y,a-b,a-u*t,y-u*t],['Omitiste el cacao.','Omitiste el café.','Quitaste el cacao dos veces.'],
   'Suma las tasas de grupos disjuntos y aplica el complemento.',p+' + '+t+' = '+(p+t)+' y '+a+' × '+(100-p-t)+'/100 = '+y];
 }
 if(f===2)return ['Después de una rebaja del '+p+' %, una mesa cuesta L '+(a-b)+'. ¿Cuál era su precio original en lempiras?',
  ['Porcentaje pagado',...rest],remaining,[a,a+b,a-b+p,a+5*u],['Sumaste la rebaja al precio ya recuperado.','Añadiste la tasa como lempiras.','Añadiste cinco puntos extra del precio original.'],
  'Divide el pago entre la proporción conservada.',(a-b)+' × 100 ÷ '+(100-p)+' = '+a];
 if(f===3)return ['La matrícula pasó de '+a+' a '+(a+b+5*u)+' estudiantes y terminó en '+(a+b)+'. ¿Qué porcentaje aumentó respecto del inicio?',
  ['Ganancia neta de estudiantes',b,b+5*u,5*u,b+10*u],['Ignoraste el descenso.','Mediste solo el descenso.','Sumaste el descenso como ganancia.'],
  [p,p+5,p+10,5],['Omitiste el descenso.','Sumaste ambas magnitudes.','Mediste solo la pérdida respecto del inicio.'],
  'Divide el cambio neto por la base inicial.',(a+b)+' − '+a+' = '+b+' y '+b+' × 100 ÷ '+a+' = '+p+' %'];
 if(f===5){
  const t=l===2?20:30,base=a*10,first=base-b*10,y=first*(100-t)/100;
  return ['Un equipo de L '+base+' baja un '+p+' % y después un '+t+' % del saldo. ¿Qué precio queda en lempiras?',
   ['Primer saldo en lempiras',first,b*10,base-20*b,base+10*b],['Elegiste el ahorro.','Restaste dos veces la rebaja inicial.','Sumaste la rebaja.'],
   [y,first-base*t/100,first,y-first*t/100],['Calculaste ambos descuentos sobre el precio original.','Omitiste la segunda rebaja.','Restaste dos veces la segunda rebaja.'],
   'Aplica cada descuento al saldo de esa etapa.',base+' × '+(100-p)+'/100 = '+first+' y '+first+' × '+(100-t)+'/100 = '+y];
 }
 if(f===7){
  const x=10+4*(n%9),z=x+16+4*(n%6),y=(x+3*z)/4;
  return ['En una feria, de '+a+' jóvenes asistió el '+x+' % y de '+3*a+' adultos el '+z+' %. ¿Qué porcentaje asistió en conjunto?',
   ['Total de asistentes',4*y*u,4*(x+z)*u/2,(3*x+z)*u,3*z*u],['Usaste la media simple para todos.','Intercambiaste los tamaños de grupo.','Omitiste a los jóvenes.'],
   [y,(x+z)/2,(3*x+z)/4,z],['Promediaste sin ponderar.','Invertiste los pesos.','Usaste solo la tasa adulta.'],
   'Suma los asistentes y divide por la población total.',u*x+' + '+3*u*z+' = '+4*y*u+' y '+4*y*u+' × 100 ÷ '+4*a+' = '+y+' %'];
 }
 const r=[20,60,75,80][n%4],loss=u*r,left=a-loss,k=100*r/(100-r);
 return ['Un fondo de L '+a+' pierde el '+r+' %. ¿En qué porcentaje debe crecer el saldo para recuperar el monto inicial?',
  ['Saldo en lempiras',left,loss,a,a+loss],['Elegiste la pérdida.','Omitiste la pérdida.','Sumaste la pérdida.'],
  [k,r,k+100,k*2],['Usaste la base inicial.','Incluiste el saldo como parte del aumento.','Duplicaste la pérdida.'],
  'La pérdida se recupera sobre el saldo reducido.',a+' − '+loss+' = '+left+' y '+loss+' × 100 ÷ '+left+' = '+k+' %'];
}
export function percentages(){
 const rows=projectArithmeticGames({design,review,topic:'Porcentajes',profile(l,m,i){
  const family=[[1,4,6],[2,3,5],[5,7,8]][l][i%3];
  return {family,objective:'PC-0'+family,n:Math.floor(i/3)*3+m+l*75,stride:225,pattern:[2,7,1,4,0,5,3,6][(i+l*3)%8]};
 }});
 return rankArithmeticGames(rows,([f,n],first,k)=>{
  const errors=[[k*2,'Duplicaste el resultado al contar dos veces la misma cantidad.'],
   [Math.floor(k/2),'Repartiste el resultado por igual entre dos y conservaste solo enteros.'],
   [Math.floor(k*0.9),'Descontaste un 10 % adicional y tomaste la parte entera.'],
   [Math.ceil(k*11/10),'Añadiste un 10 % y redondeaste hacia arriba.']];
  return errors;
 },true);
}

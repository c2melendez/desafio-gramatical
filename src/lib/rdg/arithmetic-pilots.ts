import type { ReviewRoute, SharedTask } from "@/components/review/SharedReview";

type Choice = readonly [label: string, error?: string];

function task(id: string, objective: string, title: string, prompt: string, choices: readonly Choice[], explanation: string): SharedTask {
  const [answer] = choices.filter(([, error]) => error === undefined);
  return {
    id, objectiveIds: [objective], title, prompt, answer: answer[0], explanation,
    options: choices.map(([label]) => label),
    errors: Object.fromEntries(choices.flatMap(([label, error]) => error ? [[label, error]] : [])),
  };
}

function guided(activity: SharedTask, foundation: string, example: string, hint: string): SharedTask {
  return {
    ...activity, hint,
    bridge: [
      {label: "Fundamento", text: foundation},
      {label: "Ejemplo resuelto", text: example},
    ],
  };
}

export const FRACTIONS_REVIEW: ReviewRoute = {
  context: "Matemáticas · Aritmética",
  title: "Fracciones",
  intro: "Conserva el valor al cambiar la escritura de una fracción y reconoce a qué entero se refiere.",
  lessons: [
    guided(task("FR-A1","FR-01","Conservar el valor","Una jardinera etiquetó 12 de sus 20 macetas. ¿Qué fracción irreducible representa la parte etiquetada?", [
      ["3/5"],["3/20","Dividiste la parte entre 4, pero conservaste el total original."],["12/5","Dividiste el total entre 4, pero conservaste la parte original."],["2/5","Es la parte de las macetas que quedaron sin etiqueta."],
    ],"Divide numerador y denominador entre 4: 12/20 y 3/5 representan la misma parte del total."),
      "Una fracción representa partes iguales del mismo entero. Dividir numerador y denominador entre el mismo número positivo conserva el valor.",
      "En una cuadrícula de 21 casillas, 14 están sombreadas. Si se agrupan de 7 en 7, quedan 2 grupos sombreados de 3: 14/21 = 2/3.",
      "Busca un número que divida exactamente tanto la parte marcada como el total."),
    guided(task("FR-A2","FR-02","Comparar proporciones del mismo entero","Dos recipientes idénticos están llenos hasta 5/8 y 4/7 de su capacidad. ¿Cuál tiene más agua?", [
      ["El recipiente con 4/7","Un denominador más pequeño no basta para decidir cuando también cambia el numerador."],["Contienen lo mismo","Los productos cruzados son distintos."],["No se puede determinar","Los recipientes tienen la misma capacidad; se pueden comparar sus fracciones."],["El recipiente con 5/8"],
    ],"Con denominador común 56, las cantidades son 35/56 y 32/56. El recipiente con 5/8 tiene más agua."),
      "Al comparar partes de enteros iguales, escribe ambas fracciones en una unidad común. Con denominadores positivos también puedes comparar los productos cruzados.",
      "Para comparar 3/10 y 2/7, conviértelas a 21/70 y 20/70. La primera es mayor por 1/70 del mismo entero.",
      "Expresa ambas fracciones en cincuentaiseisavos. ¿Cuántas partes de ese tamaño ocupa cada recipiente?"),
    guided(task("FR-A3","FR-03","Distinguir enteros de referencia","Un vivero regó 3/8 de 40 plantas y otro regó 2/5 de 30 plantas. ¿Cuántas plantas más regó el primero?", [
      ["12","Es el número de plantas regadas en el segundo vivero."],["27","Sumaste las plantas regadas de ambos viveros."],["3"],["10","Restaste los totales de los viveros y no las partes regadas."],
    ],"El primero regó 15 plantas y el segundo 12. La diferencia es 15 − 12 = 3."),
      "Con enteros distintos, la fracción mayor no garantiza la cantidad mayor. Multiplica cada fracción por su propio entero antes de comparar.",
      "La mitad de 18 cuadernos son 9. Dos tercios de 12 son 8. Aunque 2/3 > 1/2, el primer grupo aporta un cuaderno más.",
      "Separa las dos bases y calcula cuántas plantas se regaron en cada vivero."),
    guided(task("FR-A4", "FR-04", "Preparar una mezcla",
      "Se mezclan 3/8 L de jugo y 1/4 L de agua. Si se sirven vasos de 1/8 L, ¿cuántos vasos llenos salen?", [
        ["3", "Contaste solo la cantidad de jugo: 3/8 L."],
        ["2", "Contaste solo la cantidad de agua: 1/4 L."],
        ["8", "Un litro completo llenaría ocho vasos, pero la mezcla tiene menos de un litro."],
        ["5"],
      ],
      "El agua aporta 2/8 L. La mezcla tiene 5/8 L y cada vaso requiere 1/8 L: se llenan 5 vasos."),
      "Para sumar o restar volúmenes fraccionarios, exprésalos en partes del mismo tamaño y conserva el denominador común. Para saber cuántas porciones caben en un volumen, divide el volumen por el tamaño de una porción: multiplica por el recíproco del divisor.",
      "De 7/12 L se sacan 1/3 L, que equivalen a 4/12 L. Quedan 3/12 L = 1/4 L. Si cada muestra requiere 1/8 L, se obtienen (1/4) ÷ (1/8) = 2 muestras.",
      "Combina los volúmenes en una unidad común. Luego compara el volumen total con el tamaño de cada vaso."),
    guided(task("FR-A5", "FR-05", "Seguir el saldo",
      "De 80 m de cuerda se usa 1/5 del total y luego 3/8 de lo restante. ¿Cuántos metros quedan?", [
        ["34", "Restaste ambas fracciones de los 80 m iniciales."],
        ["40"],
        ["64", "Calculaste el primer saldo y omitiste el segundo retiro."],
        ["24", "Es la cantidad usada en el segundo retiro, no el saldo."],
      ],
      "Quedan 64 m tras el primer retiro. Quedan 5/8 de esos 64 m después del segundo: 40 m."),
      "En cada etapa calcula la fracción que queda respecto a su propia base. Multiplica los factores de conservación para obtener la fracción que queda del total original. Si conoces el saldo final, divídelo por ese producto para recuperar el total.",
      "Si se usa 1/3 de una reserva y después 1/2 del saldo, permanece (2/3) × (1/2) = 1/3 del total. Un saldo de 18 litros corresponde a 18 ÷ (1/3) = 54 litros iniciales.",
      "Calcula lo que queda después del primer retiro. Aplica el segundo retiro a ese saldo."),
  ],
  transfer: [
    task("FR-T1","FR-01","El archivo de fichas","Se archivaron 18 de 42 fichas. ¿Qué fracción irreducible representa las fichas archivadas?",[
      ["3/7"],["3/42","Reducir solo el numerador cambia la parte representada."],["18/7","Reducir solo el denominador cambia el entero de referencia."],["4/7","Representa las fichas que quedaron por archivar."],
    ],"18 y 42 se dividen entre 6: 18/42 = 3/7."),
    task("FR-T2","FR-02","Las bobinas de hilo","Dos bobinas de igual longitud conservan 7/12 y 5/9 de su hilo original. ¿Cuál conserva más hilo?",[
      ["La bobina con 7/12"],["La bobina con 5/9","Comparar solo denominadores ignora cuántas partes quedan."],["Conservan lo mismo","21/36 difiere de 20/36."],["No se puede determinar","Ambas bobinas parten de la misma longitud."],
    ],"Los restos equivalen a 21/36 y 20/36 de la misma longitud. El primero es mayor."),
    task("FR-T3","FR-03","Los talleres de lámparas","Un taller revisó 3/7 de 56 lámparas y otro revisó 5/9 de 36 lámparas. ¿Cuántas lámparas más revisó el primero?",[
      ["4"],["20","Es la cantidad revisada en el segundo taller, no la diferencia."],["44","Es la suma de las dos cantidades revisadas."],["92","Sumaste las cantidades iniciales, sin aplicar las fracciones."],
    ],"Se revisaron 24 lámparas en el primero y 20 en el segundo. La diferencia es 4."),
    task("FR-T4", "FR-04", "Las tiras de papel",
      "Una tira de 5/6 m pierde un tramo de 1/3 m. ¿Cuántas piezas de 1/12 m salen del resto?", [
        ["6"],
        ["10", "Dividiste la tira original en piezas sin quitar el tramo."],
        ["4", "Contaste las piezas del tramo retirado."],
        ["2", "Dividiste 1/6 m en piezas; ese resto resultaría de confundir 1/3 m con 2/3 m."],
      ],
      "El resto es 5/6 − 2/6 = 1/2 m. Al dividirlo por 1/12 m se obtienen 6 piezas."),
    task("FR-T5", "FR-05", "La reserva de pintura",
      "Se utiliza 2/5 de un lote de pintura y luego 1/4 de lo que queda. Al final hay 27 litros. ¿Cuántos litros había al inicio?", [
        ["45", "Invertiste el primer retiro y omitiste el segundo."],
        ["36", "Invertiste solo el segundo retiro."],
        ["60"],
        ["27", "El saldo corresponde al final; hubo dos retiros."],
      ],
      "Se conserva (3/5) × (3/4) = 9/20 del total. El lote inicial tenía 27 ÷ (9/20) = 60 litros."),
  ],
  summary: [
    {label:"Equivalencia",text:"Aplica el mismo factor al numerador y al denominador."},
    {label:"Comparación",text:"Con el mismo entero compara en una unidad común."},
    {label:"Base",text:"Con enteros distintos calcula cada cantidad antes de compararlas."},
    {label:"Unidad común",text:"Suma o resta en partes del mismo tamaño. Para contar porciones, divide por el tamaño de cada una."},
    {label:"Saldo",text:"Encadena las fracciones que quedan. Divide el saldo final por ese producto para recuperar el total."},
  ],
};

export const PERCENTAGES_REVIEW: ReviewRoute = {
  context: "Matemáticas · Aritmética",
  title: "Porcentajes",
  intro: "Identifica la cantidad de referencia y comprueba qué cambia cuando aplicas un porcentaje.",
  lessons: [
    guided(task("PC-A1","PC-01","Identificar la base","Un tanque de 350 litros está lleno al 18 % de su capacidad. ¿Cuántos litros contiene?",[
      ["18","Confundiste la tasa porcentual con litros."],["63"],["287","Es el volumen libre del tanque, no el volumen de agua."],["98","Se obtiene al aplicar el 28 %, no el 18 % indicado."],
    ],"La base es 350 litros. El 18 % es 18/100, por lo que el volumen ocupado es 350 × 18/100 = 63 litros."),
      "Un porcentaje expresa una parte por cada cien unidades de la base. Para hallar la cantidad, multiplica la base por la tasa como fracción de cien.",
      "Si se completó el 35 % de un pedido de 240 piezas, se prepararon 240 × 35/100 = 84 piezas. El pedido completo es la base.",
      "Identifica la capacidad total y calcula qué cantidad representa 18 de cada 100."),
    guided(task("PC-A2","PC-02","Recuperar el precio anterior","Se pagaron L 168 por una lámpara después de una rebaja del 30 % sobre el precio original. ¿Qué precio tenía antes de la rebaja?",[
      ["218.40","Sumaste el 30 % del precio rebajado. La rebaja usaba el precio original como base."],["117.60","Volviste a rebajar un precio que ya tenía descuento."],["198","Trataste 30 % como una cantidad fija de 30 lempiras."],["240"],
    ],"L 168 representan el 70 % del precio original. Dividir 168 entre 0,70 da L 240."),
      "Una rebaja del p % deja el (100 − p) % de la base original. Si conoces el precio final y buscas la base, divide entre ese factor.",
      "Después de un descuento de 16 %, unos materiales cuestan L 336. Son el 84 % del original, así que 336 ÷ 0,84 = L 400.",
      "Escribe qué porcentaje del precio original representan los L 168."),
    guided(task("PC-A3","PC-03","Comparar cambios de bases distintas","Un grupo tenía 80 integrantes. Aumentó a 100 y luego bajó a 90. ¿Cuál es la variación porcentual final respecto al principio?",[
      ["Aumento del 12,5 %"],["Aumento del 15 %","Sumaste un aumento del 25 % y una reducción del 10 %, que usan bases distintas."],["Aumento del 10 %","Diez integrantes es el cambio absoluto. Para expresarlo como porcentaje hay que dividir entre 80."],["Disminución del 10 %","Mediste el último cambio tomando 100 como base, no el recorrido completo desde 80."],
    ],"El cambio total es de 10 integrantes a partir de 80. Como 10/80 × 100 = 12,5 %, la variación es un aumento."),
      "Cada etapa puede tener una base diferente. Para la variación global, divide la diferencia final menos inicial entre el valor inicial.",
      "Una colección pasa de 150 a 180 piezas y luego a 171. El cambio global es 21/150 = 14 %, aunque las tasas por etapa son +20 % y −5 %.",
      "Compara directamente el comienzo con el final y usa el número inicial como base."),
    guided(task("PC-A4", "PC-04", "Distinguir las unidades del cambio",
      "La tasa de aprobación pasó del 40 % al 56 %. ¿Cuántos puntos porcentuales aumentó?", [
        ["40", "Es el porcentaje de aumento relativo, calculado sobre la tasa inicial."],
        ["56", "Es la tasa final, sin compararla con la inicial."],
        ["16"],
        ["96", "Sumaste ambas tasas. Los puntos porcentuales indican la diferencia entre ellas."],
      ],
      "56 − 40 = 16 puntos porcentuales. El aumento relativo es 16/40 × 100 = 40 %. Miden cosas distintas."),
      "La diferencia entre dos porcentajes se expresa en puntos porcentuales y se obtiene restando las tasas. Para obtener el cambio porcentual relativo, divide esa diferencia por la tasa inicial y multiplica por 100.",
      "Una tasa que pasa del 20 % al 35 % sube 15 puntos porcentuales. Respecto al 20 % inicial, el aumento relativo es 15/20 × 100 = 75 %.",
      "Mira la unidad solicitada. Los puntos porcentuales comparan directamente las dos tasas."),
    guided(task("PC-A5", "PC-05", "Actualizar una base",
      "Un taller dedica el 20 % de L 750 a materiales y el 15 % del saldo a herramientas. ¿Cuántos lempiras quedan?", [
        ["487,50", "Descontaste ambos porcentajes sobre L 750."],
        ["510"],
        ["600", "Es el saldo tras materiales; falta descontar herramientas."],
        ["90", "Es la cantidad destinada a herramientas, no el saldo final."],
      ],
      "Tras materiales quedan L 600. Las herramientas cuestan el 15 % de L 600, es decir, L 90. Quedan L 510."),
      "Un aumento de p % multiplica el valor por (100 + p)/100. Una disminución de p % lo multiplica por (100 − p)/100. Aplica cada factor al valor de la etapa anterior, aunque el segundo cambio sea de signo distinto.",
      "A un precio de L 500 se aplican dos rebajas, primero 10 % y luego 20 % sobre el precio rebajado. El precio pasa a L 450 y luego a L 360: 500 × 0,90 × 0,80.",
      "Calcula el fondo que queda después de la primera compra. La segunda tasa se aplica a ese fondo."),
  ],
  transfer: [
    task("PC-T1","PC-01","Las invitaciones al evento","De las 700 invitaciones de un evento, el 17 % se reservó para estudiantes. ¿Cuántas invitaciones se reservaron?",[
      ["119"],["17","Es la tasa por cada cien, no la cantidad reservada."],["581","Es la cantidad no reservada para estudiantes."],["170","Correspondería al 17 % de 1000 y la base es 700."],
    ],"La base es 700 invitaciones. 700 × 17/100 = 119 invitaciones."),
    task("PC-T2","PC-02","El pedido de cajas","Después de aumentar en 20 % la cantidad de cajas de un pedido, el total fue de 108 cajas. ¿Cuántas había antes?",[
      ["90"],["129.60","Aplicaste otro aumento a la cantidad final."],["86.40","Restaste el 20 % de la cantidad final; el aumento se calculó sobre la cantidad inicial."],["88","Restaste 20 cajas, pero el dato es un porcentaje."],
    ],"108 es el 120 % de la cantidad inicial. 108 ÷ 1,20 = 90 cajas."),
    task("PC-T3","PC-03","Los préstamos de la biblioteca","Una biblioteca registró 120 préstamos en enero, 144 en febrero y 108 en marzo. ¿Cuál fue la variación de enero a marzo respecto a enero?",[
      ["Disminución del 10 %"],["Disminución del 5 %","Sumaste tasas calculadas con bases diferentes."],["Disminución del 12 %","Doce es la caída absoluta en préstamos y no su porcentaje."],["Disminución del 25 %","Es la variación de febrero a marzo, no la variación desde enero."],
    ],"La caída fue de 12 préstamos. 12/120 = 0,10, así que disminuyó el 10 %."),
    task("PC-T4", "PC-04", "Las entregas a tiempo",
      "En un centro de distribución, las entregas a tiempo pasaron del 48 % al 60 %. ¿Cuántos puntos porcentuales subió la tasa?", [
        ["12"],
        ["25", "25 % es el cambio relativo a 48 %, no la diferencia en puntos."],
        ["60", "Es el porcentaje final."],
        ["48", "Es el porcentaje inicial."],
      ],
      "La diferencia directa es 60 − 48 = 12 puntos porcentuales."),
    task("PC-T5", "PC-05", "El registro del depósito",
      "Un depósito tenía 320 cajas. Recibió un 25 % más y luego despachó el 30 % del total actualizado. ¿Cuántas cajas quedaron?", [
        ["304", "Restaste 30 % y sumaste 25 % sobre la misma base inicial."],
        ["224", "Aplicaste el despacho al inventario inicial y omitiste el aumento."],
        ["400", "Es el inventario actualizado antes del despacho."],
        ["280"],
      ],
      "El depósito tenía 320 × 1,25 = 400 cajas antes del despacho. Conservó el 70 %: 400 × 0,70 = 280 cajas."),
  ],
  summary: [
    {label:"Base",text:"Identifica primero qué cantidad representa el 100 %."},
    {label:"Inversión",text:"Para recuperar la base, divide entre el factor correspondiente."},
    {label:"Variación",text:"Para el cambio global vuelve siempre a la base inicial."},
    {label:"Puntos porcentuales",text:"Resta las tasas. Para el cambio relativo, divide esa diferencia entre la tasa inicial."},
    {label:"Cambios sucesivos",text:"Aplica cada factor a la cantidad resultante de la etapa anterior."},
  ],
};

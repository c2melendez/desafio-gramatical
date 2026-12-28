// Contrastes de lectura para la segunda alternativa de cada fuente.
// Los textos de las 45 bases se conservan en sus proveedores. No se importa QA.
import type {ReadingItem,ReadingChallenge} from './reading';
import type {Level} from './grammar';
import {m2ReadingPool} from './m2-reading';
import {m3ReadingPool} from './m3-reading';

const contrasts:Record<string,[string,string]>={
 "reading-main-quiz-v1-principiante-0": [
  "La ampliación del horario de la biblioteca y el aumento de personal.",
  "La encargada no prometió nuevo personal: el cambio responde a solicitudes y solo se registrarán visitas."
 ],
 "reading-main-quiz-v1-principiante-1": [
  "La explicación del crecimiento siempre por diferencias en el riego diario.",
  "El texto pide comparar condiciones; no afirma que el riego diario sea la única causa de las diferencias."
 ],
 "reading-main-quiz-v1-principiante-2": [
  "La colaboración vecinal en la limpieza y la solución definitiva.",
  "La organización no fijó calendario y el informe no asegura que el problema quedara resuelto."
 ],
 "reading-main-quiz-v1-principiante-3": [
  "El intercambio de libros usados como celebración anual ahora programada.",
  "Ninguna edición futura está anunciada: solo algunos estudiantes recomendaron ampliar el intercambio."
 ],
 "reading-main-quiz-v1-principiante-4": [
  "La mejora del acceso al agua en el recreo sin tener que cuidar las fuentes.",
  "La dirección aclaró que las fuentes nuevas necesitarán limpieza y mantenimiento periódico."
 ],
 "reading-main-quiz-v1-principiante-5": [
  "La colección de recuerdos sobre juegos representa a todas las familias lugareñas.",
  "La curadora advirtió que los testimonios no representan la experiencia de todas las familias."
 ],
 "reading-main-quiz-v1-principiante-6": [
  "La documentación de dificultades de acceso escolar con reparación ya anunciada.",
  "La municipalidad anunció una inspección, pero no había fecha definida para reparar la vía."
 ],
 "reading-main-quiz-v1-intermedio-7": [
  "La interpretación del aumento de visitas como prueba de alto interés del público.",
  "La diferencia puede venir del cambio de registro: antes no se contaban las excursiones escolares."
 ],
 "reading-main-quiz-v1-intermedio-8": [
  "La medición exacta del crecimiento urbano mediante mapas históricos de diversa escala.",
  "Las escalas distintas y las zonas sin registro limitan qué superficies se pueden calcular."
 ],
 "reading-main-quiz-v1-intermedio-9": [
  "La divulgación de fechas contradictorias por estudiantes de radio sin previa comprobación documental.",
  "Los estudiantes consultaron documentos y corrigieron el guion al detectar fechas distintas."
 ],
 "reading-main-quiz-v1-intermedio-10": [
  "La interpretación del uso de bicicletas mediante recuentos absolutos entre vecindarios.",
  "El centro tenía más bicicletas y más población; faltan préstamos comparables por estación."
 ],
 "reading-main-quiz-v1-intermedio-11": [
  "La generalización de costumbres generacionales desde una fotografía familiar del vecindario.",
  "La curadora propone explicar la procedencia y evitar que una sola imagen generalice."
 ],
 "reading-main-quiz-v1-intermedio-12": [
  "La atribución del decrecimiento del consumo exclusivamente a la sustitución de luminarias.",
  "Vacaciones y charlas coincidieron con el descenso; se piden días equivalentes antes de atribuirlo."
 ],
 "reading-main-quiz-v1-intermedio-13": [
  "La superioridad del recorrido hospitalario con menor tiempo de traslado.",
  "La espera y las conexiones pueden anular la ventaja del traslado más corto."
 ],
 "reading-main-quiz-v1-intermedio-14": [
  "La atribución del crecimiento siempre a diferencias de iluminación entre plantas.",
  "También variaba el riego; el grupo propuso repetir el ensayo controlando el agua."
 ],
 "reading-main-quiz-v1-intermedio-15": [
  "La interpretación de preferencias lectoras como representativas de todos los lectores de la comunidad.",
  "Solo respondieron seguidores de redes; faltan quienes no usan internet."
 ],
 "reading-main-quiz-v1-intermedio-16": [
  "El seguimiento de la turbidez del río y la atribución a una causa natural.",
  "No se investigaron todas las fuentes de sedimentos y el comunicado evitó culpar sin pruebas."
 ],
 "reading-main-quiz-v1-intermedio-17": [
  "La revisión de resultados deportivos completada después de imprimir el periódico.",
  "Las actas se consultaron antes de imprimir para resolver nombres duplicados y el marcador."
 ],
 "reading-main-quiz-v1-intermedio-18": [
  "La reconstrucción definitiva del pasado colectivo por coincidencias sobre personajes comunes.",
  "Coinciden personajes pero difieren fechas; quedan detalles por comprobar con documentos."
 ],
 "reading-main-quiz-v1-avanzado-19": [
  "La comparación de tasas de abandono tomando como referencia el total de ausencias.",
  "Una medida cuenta ausencias y la otra exige falta de retorno. Esa base común aún no existe."
 ],
 "reading-main-quiz-v1-avanzado-20": [
  "La mejora del grupo inicial de tutorías determinada por el progreso de quienes siguieron.",
  "Faltan cuarenta mediciones. Si esos alumnos diferían del resto, la mejora puede no extenderse al grupo inicial."
 ],
 "reading-main-quiz-v1-avanzado-21": [
  "La combinación de indicadores de bienestar justificada por compartir la misma denominación.",
  "Un mismo nombre puede cubrir dimensiones distintas. Primero se examina qué mide cada instrumento."
 ],
 "reading-main-quiz-v1-avanzado-22": [
  "La atribución del aumento de asistencia exclusivamente al transporte estudiantil.",
  "Esa es la lectura del boletín. La evaluación también considera los cambios de horario."
 ],
 "reading-main-quiz-v1-avanzado-23": [
  "La comparación sanitaria ajustada por edad manteniendo las particulares definiciones locales.",
  "La edad es solo una diferencia. También cambia qué se registra como consulta."
 ],
 "reading-main-quiz-v1-avanzado-24": [
  "La desestimación incondicional de testimonios tardíos sin validación documental.",
  "Se busca corroboración y se registra el origen sin descartar de entrada la memoria oral."
 ],
 "reading-main-quiz-v1-avanzado-25": [
  "La superación de cada institución según el crecimiento del promedio de lectura.",
  "Algunas escuelas no avanzaron. La media no describe por sí sola a cada grupo."
 ],
 "reading-main-quiz-v1-avanzado-26": [
  "La confirmación de un alza real de contaminación al ubicar los nuevos sensores.",
  "Una mayor sensibilidad también elevaría el registro de episodios. Falta comparar instrumentos."
 ],
 "reading-main-quiz-v1-avanzado-27": [
  "La reducción del gasto como evidencia de mayor eficiencia energética alcanzada.",
  "También bajaron las tarifas y hubo cierres. Se propone medir energía por día de funcionamiento."
 ],
 "reading-main-quiz-v1-avanzado-28": [
  "Una síntesis que establece la eficiencia del método sumando los estudios favorables.",
  "Los autores examinan diseños y resultados discrepantes para distinguir asociación de causalidad."
 ],
 "reading-main-quiz-v1-avanzado-29": [
  "La comparación de hábitos lectores a partir del porcentaje de cada encuesta.",
  "Lectura por placer y lectura obligatoria son conductas distintas. Se necesitan preguntas equivalentes."
 ],
 "reading-main-quiz-v1-avanzado-30": [
  "El aumento de la precisión del promedio al descartar los registros con valores más altos.",
  "Los datos altos se retiraron sin justificación. El segundo cálculo permite evaluar el efecto de excluirlos."
 ],
 "reading-main-quiz-v1-avanzado-31": [
  "La selección del escenario migratorio que pronostica la población con certeza.",
  "Los tres escenarios dependen de supuestos. No se identifica una cifra futura segura."
 ],
 "reading-main-quiz-v1-avanzado-32": [
  "La confirmación de más incendios por el incremento de los comunicados telefónicos.",
  "La línea puede facilitar los avisos. Se deben distinguir de los incidentes comprobados."
 ],
 "reading-main-quiz-v1-avanzado-33": [
  "La ampliación inmediata de las subvenciones por facilitar el acceso a los talleres.",
  "La comisión propone empezar en zonas comparables y seguir midiendo gastos y resultados."
 ],
 "reading-main-quiz-v1-avanzado-34": [
  "La resolución de diferencias históricas por coincidencias geográficas entre los escritos.",
  "La coincidencia se limita al lugar. La identidad de los participantes sigue en discusión."
 ],
 "reading-main-quiz-v1-avanzado-35": [
  "Los aumentos registrados en bibliotecas distritales permiten atribuir la mejoría observada a una intervención municipal generalizada.",
  "Los cierres y horarios difieren y la participación fue voluntaria. La muestra no permite aislar una causa municipal."
 ],
 "reading-principiante-0-0--quiz": [
  "La adquisición de mesas para recibir más estudiantes",
  "Las mesas se solicitaron y aún no se han aprobado. Lo confirmado es el cambio de horario."
 ],
 "reading-principiante-1-0--quiz": [
  "Dar por seguro que todo mejoró con el regadío",
  "La luz también varió entre las macetas. El riego no se estudió de forma aislada."
 ],
 "reading-principiante-2-0--quiz": [
  "Estimar la asistencia total contando visitas",
  "Falta el registro de física y las visitas a puestos pueden repetirse. Solo hay datos parciales."
 ],
 "reading-intermedio-3-0--quiz": [
  "Adjudicar ambos incrementos al programa extracurricular",
  "Los instrumentos difieren y la participación fue voluntaria. El aumento observado no aísla la causa."
 ],
 "reading-intermedio-4-0--quiz": [
  "Atribuir el ahorro a dispositivos instalados",
  "Otros cambios coinciden con la instalación. Hay que distinguir la reducción observada de su causa."
 ],
 "reading-intermedio-5-0--quiz": [
  "Aceptar una versión sin contrastar relatos",
  "Las discrepancias requieren comparar el origen de los relatos y buscar registros cercanos al hecho."
 ],
 "reading-avanzado-6-0--quiz": [
  "Atribuir logros obtenidos a las tutorías",
  "Los grupos ya diferían al inicio. El resultado final mezcla esa diferencia con los cambios posteriores."
 ],
 "reading-avanzado-7-0--quiz": [
  "Equiparar cada reporte con una inundación real",
  "El sistema amplió su cobertura. Más avisos no implican un aumento equivalente de inundaciones."
 ],
 "reading-avanzado-8-0--quiz": [
  "Preferir automáticamente los textos más antiguos",
  "La cercanía temporal no elimina los intereses del autor. Corresponde contrastar las fuentes."
 ]
};

function composeSource(q:ReadingItem):ReadingItem{
 if(!('options' in q)||!contrasts[q.id])throw Error('Falta contraste de lectura '+q.id);
 const [contrast,explanation]=contrasts[q.id];
 const options=[...q.options] as ReadingChallenge['options'];
 options[(q.answer+1)%4]=contrast;
 const passage=q.id==='reading-principiante-1-0--quiz'
  ?q.passage.replace('misma exposición a luz','misma exposición a la luz')
   .replace('esta actividad «sembraron curiosidad»','esta actividad «sembró curiosidad»')
  :q.passage;
 return {...q,passage,options,explanation};
}

function orderContrast(q:ReadingChallenge):ReadingChallenge{
 // distributeAnswer intercambia 0 con la posición elegida. Deshacer el
 // intercambio y trasladar todas las combinaciones por la misma máscara.
 const rows=[...q.options];
 [rows[0],rows[q.answer]]=[rows[q.answer],rows[0]];
 const options=rows.map((_,i)=>rows[i^q.answer]) as ReadingChallenge['options'];
 if(options[q.answer]!==q.options[q.answer])throw Error('Cambio de síntesis '+q.id);
 return q.id.startsWith('m3-')
  ?{...q,options,sourceContrast:{options,explanation:q.explanation}}
  :{...q,options};
}

export function composeMainIdea(level:Level,bases:ReadingItem[]):ReadingItem[]{
 const inputs=bases.map(composeSource);
 const pairs=m2ReadingPool(level,'Idea principal','quiz',inputs);
 const triples=m3ReadingPool(level,'Idea principal','quiz',[...inputs,...pairs]);
 return [...bases,...pairs.map(orderContrast),...triples.map(orderContrast)];
}

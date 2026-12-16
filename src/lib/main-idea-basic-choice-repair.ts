// ADM: reparación C/E de siete candidatos básicos de Idea principal.
// Fuente de competencia: Guía Pre-U UNAH 2026, p. impresa 5; PAA Guía de estudio, p. 6.
// Diseño finito: misma operación de síntesis; distractores por detalle, inferencia no sustentada y alcance.
// No activa el banco ni concede PASS; conserva los predecesores y exige adjudicación individual.
import {MAIN_IDEA_CHOICE_CASES,type MainIdeaChoiceCase} from "./main-idea-choice-cases";
const reviews = [
  {
    "id": "reading-main-quiz-v1-principiante-0",
    "passage": "La biblioteca escolar anunció que abrirá tres tardes adicionales. La encargada explicó que el cambio responde a solicitudes estudiantiles, pero no prometió nuevos libros ni personal. Durante un mes se registrará cuántas visitas reciben los horarios nuevos.",
    "oldOptions": [
      "Una ampliación de horarios que será evaluada mediante el registro de visitas.",
      "La biblioteca abrirá tres tardes adicionales.",
      "La biblioteca compró nuevos edificios en todos los barrios.",
      "La cantidad de préstamos se duplicó exactamente."
    ],
    "oldAnswer": 0,
    "options": [
      "La ampliación del horario de la biblioteca y el registro de visitas.",
      "Cantidad de tardes adicionales anunciadas por la biblioteca.",
      "La adquisición de libros nuevos para atender las solicitudes de los estudiantes.",
      "La asignación de personal como condición para ampliar el horario."
    ],
    "reasons": [
      "La biblioteca abrirá tres tardes más y registrará las visitas durante un mes. El anuncio se refiere a la biblioteca, no a la jornada de clases.",
      "Solo precisa un dato del anuncio, no su propósito y evaluación.",
      "El texto aclara que no se prometieron libros nuevos.",
      "No se anunció personal adicional ni se condicionó a ello la apertura."
    ]
  },
  {
    "id": "reading-main-quiz-v1-principiante-1",
    "passage": "Estudiantes cultivaron frijoles en seis macetas y anotaron su crecimiento. Dos recipientes quedaron cerca de la ventana y otros recibieron menos luz. La maestra pidió comparar las condiciones antes de afirmar que una sola de ellas explica las diferencias.",
    "oldOptions": [
      "Dos macetas estaban cerca de la ventana.",
      "Todas las plantas recibieron luz idéntica.",
      "El experimento probó que el agua nunca importa.",
      "Un huerto escolar utilizado para observar plantas y comparar sus condiciones de cultivo."
    ],
    "oldAnswer": 3,
    "options": [
      "La ubicación de dos macetas cerca de la ventana del aula.",
      "La comparación de plantas cultivadas bajo condiciones de luz equivalentes.",
      "La identificación de la luz como única causa del crecimiento observado.",
      "La observación del crecimiento y la comparación de condiciones de cultivo."
    ],
    "reasons": [
      "Solo recoge una ubicación concreta, no la finalidad de comparar condiciones.",
      "Las macetas recibieron cantidades diferentes de luz.",
      "La maestra pide comparar antes de atribuir las diferencias a una sola condición.",
      "El registro de crecimiento y las diferencias de luz motivan comparar condiciones antes de concluir."
    ]
  },
  {
    "id": "reading-main-quiz-v1-principiante-2",
    "passage": "Vecinos recogieron residuos en un parque y colocaron recipientes para separar materiales. Varias familias propusieron repetir la actividad cada mes, pero la organización aún no fijó un calendario. Un informe destacó la colaboración sin asegurar que el problema estuviera solucionado para siempre.",
    "oldOptions": [
      "La alcaldía aprobó limpieza semanal permanente.",
      "Los residuos desaparecieron del parque para siempre.",
      "Una jornada de limpieza comunitaria y la posibilidad de darle continuidad.",
      "Se colocaron recipientes de separación."
    ],
    "oldAnswer": 2,
    "options": [
      "La organización de un calendario mensual de limpieza ya establecido.",
      "La limpieza del parque como solución definitiva al problema de residuos.",
      "La colaboración vecinal en la limpieza y su posible continuidad.",
      "La ubicación de recipientes para separar residuos del parque."
    ],
    "reasons": [
      "Las familias proponen repetir la jornada, pero aún no existe calendario.",
      "El informe evita asegurar una solución permanente.",
      "La jornada reúne trabajo vecinal y una propuesta de repetirlo todavía pendiente.",
      "Es una acción concreta de la jornada, no resume colaboración y continuidad."
    ]
  },
  {
    "id": "reading-main-quiz-v1-principiante-3",
    "passage": "Una escuela organizó un intercambio de libros usados entre dos cursos. Los docentes verificaron el estado de los ejemplares y registraron los títulos recibidos. Al terminar, algunos estudiantes recomendaron ampliar el intercambio, aunque todavía no se anunció otra edición.",
    "oldOptions": [
      "Se canceló toda la biblioteca escolar.",
      "Un intercambio escolar de libros que promovió compartir lecturas entre cursos.",
      "Los docentes revisaron los ejemplares.",
      "Todos los libros del intercambio eran nuevos."
    ],
    "oldAnswer": 1,
    "options": [
      "La ampliación del intercambio a otros cursos en una nueva edición confirmada.",
      "El intercambio de libros usados como iniciativa para compartir lecturas.",
      "La revisión y el registro de los ejemplares recibidos por los docentes.",
      "La compra de libros nuevos para renovar las lecturas escolares."
    ],
    "reasons": [
      "La ampliación se recomienda, pero no se anunció otra edición.",
      "El intercambio entre dos cursos organiza los demás hechos, incluida la revisión de ejemplares.",
      "La revisión y el registro son tareas dentro del intercambio, no su idea central.",
      "El texto habla de ejemplares usados intercambiados, no de una compra."
    ]
  },
  {
    "id": "reading-main-quiz-v1-principiante-4",
    "passage": "La comisión escolar instaló fuentes de agua potable cerca de las canchas para reducir los desplazamientos durante el recreo. Se pidió a los estudiantes que informaran sobre fugas y desperfectos. La dirección aclaró que las nuevas fuentes necesitarán limpieza y mantenimiento periódico.",
    "oldOptions": [
      "La mejora del acceso al agua en el recreo acompañada de cuidados de mantenimiento.",
      "Las fuentes quedaron cerca de las canchas.",
      "El acceso al agua eliminó el mantenimiento.",
      "Las canchas quedaron cerradas definitivamente."
    ],
    "oldAnswer": 0,
    "options": [
      "La mejora del acceso al agua durante el recreo y el cuidado de las fuentes.",
      "La instalación de fuentes nuevas de agua potable cerca de todas las canchas del colegio.",
      "La reducción de desplazamientos como motivo para prescindir de revisiones.",
      "La sustitución de las fuentes antiguas por problemas de funcionamiento."
    ],
    "reasons": [
      "El acceso cercano reduce desplazamientos y requiere informar fallas y mantener las fuentes.",
      "Es la medida concreta, pero deja fuera el cuidado periódico.",
      "La dirección exige limpieza y mantenimiento aun con el nuevo acceso.",
      "No se mencionan fuentes antiguas ni que se sustituyeran por desperfectos."
    ]
  },
  {
    "id": "reading-main-quiz-v1-principiante-5",
    "passage": "Un museo invitó a vecinos de distintas edades a compartir historias sobre juegos tradicionales. Algunas personas entregaron fotografías y otras escribieron recuerdos personales. La curadora explicó que esos testimonios enriquecen la memoria local sin representar necesariamente la experiencia de todas las familias.",
    "oldOptions": [
      "El museo recibió fotografías y relatos.",
      "Los testimonios probaron los juegos de toda la ciudad.",
      "Todos los vecinos recordaban experiencias idénticas.",
      "La recopilación de recuerdos diversos para conservar la memoria de juegos tradicionales."
    ],
    "oldAnswer": 3,
    "options": [
      "La recepción de fotografías y recuerdos personales en el museo.",
      "La reconstrucción de los juegos tradicionales de todas las familias de la localidad.",
      "La selección de un único tipo de recuerdo para explicar los juegos tradicionales.",
      "La recopilación de testimonios diversos para enriquecer la memoria de los juegos."
    ],
    "reasons": [
      "Menciona los materiales recibidos pero no la finalidad de conservar memoria local.",
      "La curadora aclara que los testimonios no representan necesariamente a todas las familias.",
      "Se recibieron fotografías y recuerdos escritos de personas de distintas edades.",
      "Los testimonios de diferentes vecinos enriquecen la memoria sin constituir un registro exhaustivo."
    ]
  },
  {
    "id": "reading-main-quiz-v1-principiante-6",
    "passage": "Un comité de familias recorrió la calle que lleva a la escuela después de varias lluvias. Fotografió baches y zonas inundadas, y entregó las observaciones a las autoridades. La municipalidad anunció una inspección, aunque aún no se había definido una fecha para reparar la vía.",
    "oldOptions": [
      "Las autoridades repararon la vía al día siguiente.",
      "La lluvia dejó de afectar el acceso escolar.",
      "La documentación de problemas de acceso escolar para solicitar una solución.",
      "Las familias tomaron fotografías de la calle."
    ],
    "oldAnswer": 2,
    "options": [
      "La reparación de los daños en la calle de la escuela tras la inspección municipal.",
      "La determinación de la fecha de reparación de la calle escolar.",
      "La documentación de dificultades de acceso escolar para gestionar una solución.",
      "El registro fotográfico de los baches y las zonas inundadas en la calle que lleva a la escuela."
    ],
    "reasons": [
      "Solo se anunció una inspección; no se informa una reparación realizada.",
      "El texto indica expresamente que aún no se definió fecha de reparación.",
      "Las familias documentan daños y entregan observaciones para promover una intervención.",
      "Las fotografías son una herramienta de la gestión, no su propósito completo."
    ]
  }
];
const byId=new Map(reviews.map(r=>[r.id,r]));
export function repairBasicMainIdeaChoice(q:MainIdeaChoiceCase):MainIdeaChoiceCase {
 const r=byId.get(q.id);
 if(!r || q.level!=="principiante" || q.subtopic!=="Idea principal" || q.reviewStatus!=="editorial-draft" || q.passage!==r.passage || q.answer!==r.oldAnswer || JSON.stringify(q.options)!==JSON.stringify(r.oldOptions)) throw Error("Idea principal: predecessor drift "+q.id);
 const options=[...r.options] as MainIdeaChoiceCase["options"];
 const explanation="Idea central: "+r.reasons[q.answer]+" Alternativas descartadas: "+options.map((v,i)=>i===q.answer?"":"«"+v+"»: "+r.reasons[i]).filter(Boolean).join(" ");
 return {...q,options,explanation};
}
export function basicMainIdeaChoiceCandidates(){return MAIN_IDEA_CHOICE_CASES.filter(q=>byId.has(q.id)).map(repairBasicMainIdeaChoice);}

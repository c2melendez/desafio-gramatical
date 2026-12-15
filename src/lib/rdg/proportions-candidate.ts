import type {ReviewRoute} from "@/components/review/SharedReview";
// Ruta de Repaso P1. Los bancos conservan sus decisiones individuales.
export const PROPORTIONS_REVIEW:ReviewRoute={
  "context": "Matemáticas · Aritmética",
  "title": "Proporciones",
  "intro": "Aprende a reconocer qué se conserva y a aplicar razones, tasas, escalas y condiciones.",
  "lessons": [
    {
      "id": "PR-A1",
      "objectiveIds": [
        "PR-01"
      ],
      "title": "Razón y tasa constante",
      "prompt": "Una cinta de 8 metros cuesta L 52 a precio constante. ¿Cuántos lempiras cuestan 14 metros?",
      "options": [
        "91",
        "65",
        "364",
        "58"
      ],
      "answer": "91",
      "explanation": "52 ÷ 8 = 6.5; 14 × 6.5 = 91 lempiras.",
      "errors": {
        "58": "Suma los 6 metros adicionales como si fueran lempiras.",
        "65": "Calcula 10 metros a L 6.50 en lugar de los 14 solicitados.",
        "364": "Multiplica L 52 por 7 en vez de hallar la tasa y multiplicar por 14."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "Una razón compara cantidades mediante un cociente. Si la relación es directamente proporcional, la tasa por unidad se conserva. Para dos procesos simultáneos con tasas constantes en la misma unidad, la diferencia entre sus tasas indica cuánto aumenta o disminuye la ventaja en cada unidad de tiempo."
        },
        {
          "label": "Procedimiento",
          "text": "Divide para hallar cada tasa y comprueba las unidades. Si se pide el tiempo para alcanzar una ventaja partiendo de valores iguales, divide la ventaja solicitada entre la diferencia positiva de tasas."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "Si 12 etiquetas cuestan L 18, el precio unitario es L 1,50. Para comparar ese precio con el de otro paquete, divide también el segundo precio entre su cantidad. Si un equipo clasifica 10 tarjetas por minuto y otro 6, empezando juntos el primero gana una ventaja de 4 tarjetas por minuto. Para tener 20 tarjetas de ventaja necesita 5 minutos."
        }
      ],
      "hint": "Calcula primero el precio de una unidad de longitud."
    },
    {
      "id": "PR-A2",
      "objectiveIds": [
        "PR-02"
      ],
      "title": "Escala y unidades",
      "prompt": "En un plano 1:2500, un camino mide 6 cm. ¿Cuántos metros mide en realidad?",
      "options": [
        "15000",
        "25",
        "15",
        "150"
      ],
      "answer": "150",
      "explanation": "6 × 2500 = 15000 cm; 15000 ÷ 100 = 150 m.",
      "errors": {
        "15": "Divide por 1000 en lugar de 100.",
        "25": "Convierte solo la escala, sin multiplicar por los 6 cm.",
        "15000": "Deja la respuesta en centímetros."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "En la escala 1:n, multiplica la longitud del dibujo por n para obtener la longitud real en la misma unidad. Si el dibujo se amplía o reduce por un factor, la longitud real permanece fija. Cada unidad del dibujo nuevo representa la equivalencia original dividida por ese factor."
        },
        {
          "label": "Procedimiento",
          "text": "Si cambia el tamaño del dibujo, divide la longitud dibujada nueva entre el factor de cambio para recuperar su longitud antigua. Aplica la escala original y convierte las unidades al final. Si conoces la longitud real y buscas la dibujada, expresa ambas en las mismas unidades y divide la longitud real por el factor de escala."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "En un plano 1:750, 4 cm representan 30 m. Si se amplía al 200 % del tamaño inicial, el mismo tramo mide 8 cm en el nuevo dibujo y sigue representando 30 m. Cada centímetro nuevo representa 30 ÷ 8 = 3,75 m."
        }
      ],
      "hint": "Convierte la distancia del plano a la distancia real antes de cambiar de centímetros a metros."
    },
    {
      "id": "PR-A3",
      "objectiveIds": [
        "PR-03"
      ],
      "title": "Proporcionalidad inversa",
      "prompt": "Cinco impresoras iguales terminan un pedido en 18 horas. Con el mismo rendimiento por impresora y sin interferencias, ¿cuántas horas requieren 15 impresoras?",
      "options": [
        "18",
        "3",
        "6",
        "54"
      ],
      "answer": "6",
      "explanation": "5 × 18 = 90 horas-impresora; 90 ÷ 15 = 6 horas.",
      "errors": {
        "3": "Confunde el factor de recursos con el tiempo.",
        "18": "Ignora el cambio de recursos.",
        "54": "Aplica proporcionalidad directa al tiempo."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "Para una cantidad fija de trabajo, si cada recurso tiene el mismo ritmo y no hay interferencia, recursos × tiempo es constante. Duplicar recursos reduce a la mitad el tiempo."
        },
        {
          "label": "Procedimiento",
          "text": "Calcula el trabajo total, descuenta lo realizado si corresponde y divide por los recursos disponibles."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "Una tarea de 36 horas-persona tarda 9 horas con 4 personas o 6 horas con 6. Si cambia la cuadrilla a mitad del trabajo, resta las horas-persona ya ejecutadas antes de dividir por el nuevo tamaño."
        }
      ],
      "hint": "Mantén constante el trabajo total: compara impresoras por horas."
    },
    {
      "id": "PR-A4",
      "objectiveIds": [
        "PR-04"
      ],
      "title": "Reparto y conservación de razón",
      "prompt": "Se reparten 96 fichas entre dos cajas en razón 5:7. ¿Cuántas fichas corresponden a la segunda caja?",
      "options": [
        "96",
        "56",
        "40",
        "8"
      ],
      "answer": "56",
      "explanation": "96 ÷ 12 = 8 por parte; 7 × 8 = 56.",
      "errors": {
        "8": "Da el valor de una sola parte.",
        "40": "Asigna las cinco partes de la primera caja.",
        "96": "Asigna todo a la segunda caja."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "Una razón a:b expresa a partes del primer grupo por b del segundo. En un total compartido hay a+b partes; si se agrega al primero una cantidad, conserva la razón agregando al segundo esa cantidad por b/a."
        },
        {
          "label": "Procedimiento",
          "text": "Distingue total y una parte. Calcula el valor por parte o el factor del cambio; conserva el orden de los grupos."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "En un reparto 2:7 de 45 fichas, cada parte vale 5; corresponden 10 y 35. Si a esos grupos se agregan 6 fichas al primero, se añaden 21 al segundo para conservar la razón."
        }
      ],
      "hint": "Suma las partes de la razón antes de repartir el total."
    },
    {
      "id": "PR-A5",
      "objectiveIds": [
        "PR-05"
      ],
      "title": "Tasas compuestas y por tramos",
      "prompt": "Tres equipos iguales elaboran 144 piezas en 4 horas. A igual rendimiento por equipo, ¿cuántas elaboran cinco equipos en 6 horas?",
      "options": [
        "360",
        "240",
        "216",
        "144"
      ],
      "answer": "360",
      "explanation": "144 ÷ (3 × 4) = 12; 12 × 5 × 6 = 360.",
      "errors": {
        "144": "No ajusta ninguna magnitud.",
        "216": "Cambia las horas pero no los equipos.",
        "240": "Cambia los equipos pero no las horas."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "Si el ritmo por máquina y hora es constante, producción = tasa × máquinas × horas. Si la tasa cambia, calcula cada tramo por separado y suma; para hallar el tiempo restante divide lo que falta por la nueva tasa."
        },
        {
          "label": "Procedimiento",
          "text": "Identifica la tasa por unidad de recurso y tiempo; evita mantener una tasa cuando cambia la condición."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "Si 4 máquinas producen 120 piezas en 3 horas, cada una produce 10 por hora; 6 máquinas en 5 horas producen 300. Si una bomba entrega 12 L/min durante 3 min y luego 8 L/min durante 2 min, entrega 36+16=52 L."
        }
      ],
      "hint": "Determina cuántas piezas produce un equipo en una hora."
    },
    {
      "id": "PR-A6",
      "objectiveIds": [
        "PR-06"
      ],
      "title": "Mezclas y partes del total",
      "prompt": "Se juntan 42 litros de mezcla A, con razón concentrado:agua 2:5, y 24 litros de mezcla B, con razón 1:3. ¿Cuántos litros de concentrado hay en total?",
      "options": [
        "12",
        "6",
        "66",
        "18"
      ],
      "answer": "18",
      "explanation": "42 × 2/7 = 12; 24 × 1/4 = 6; 12 + 6 = 18 L.",
      "errors": {
        "6": "Cuenta solo el concentrado de B.",
        "12": "Cuenta solo el concentrado de A.",
        "66": "Confunde volumen total con concentrado."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "En una mezcla de razón a:b, la fracción del primer componente es a/(a+b). Calcula y suma la cantidad de ese componente en cada mezcla. Si se pide su porcentaje final, divide la cantidad combinada del componente entre el volumen total combinado y multiplica por 100."
        },
        {
          "label": "Procedimiento",
          "text": "Calcula el componente en cada mezcla usando su propia razón. Suma los aportes; si buscas un porcentaje, usa como base la suma de los volúmenes completos."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "En 30 L de razón 2:3 hay 12 L del primer componente. En 20 L de razón 1:4 hay 4 L. En total, el componente ocupa 16 L de 50 L, es decir, 32 %."
        }
      ],
      "hint": "Calcula la fracción de concentrado de cada mezcla por separado."
    },
    {
      "id": "PR-A7",
      "objectiveIds": [
        "PR-07"
      ],
      "title": "Relación con condiciones de compra",
      "prompt": "Cuatro carpetas cuestan L 76 al mismo precio. Se entregan 11 carpetas, de las que dos son gratuitas. ¿Cuántos lempiras se pagan?",
      "options": [
        "152",
        "38",
        "171",
        "209"
      ],
      "answer": "171",
      "explanation": "76 ÷ 4 = 19 por carpeta; (11 − 2) × 19 = 171.",
      "errors": {
        "38": "Calcula el valor de las dos gratuitas.",
        "152": "Cobra ocho carpetas y no nueve.",
        "209": "Cobra todas las carpetas."
      },
      "bridge": [
        {
          "label": "Fundamento",
          "text": "La proporcionalidad directa supone tasa constante. Una unidad gratuita cambia la cantidad pagada; un descuento porcentual cambia la tasa por unidad. Identifica qué variable cambia antes de aplicar la razón."
        },
        {
          "label": "Procedimiento",
          "text": "Halla el precio unitario original, aplica la condición al precio o cantidad que corresponda y multiplica."
        },
        {
          "label": "Ejemplo resuelto",
          "text": "Si 5 artículos cuestan L 80, cada uno vale L 16. Si se entregan 9 y se cobra solo por 8, se pagan L 128; si no hay regalo y el precio unitario baja 25%, cada uno cuesta L 12."
        }
      ],
      "hint": "Distingue las unidades entregadas de las unidades que generan un cobro."
    }
  ],
  "transfer": [
    {
      "id": "PR-T1",
      "objectiveIds": [
        "PR-01"
      ],
      "title": "Dos equipos de registro",
      "prompt": "Un equipo codifica 28 registros cada 4 minutos y otro 45 cada 5 minutos. Comienzan juntos y mantienen sus ritmos. ¿Cuántos minutos necesita el segundo para completar 18 registros más que el primero?",
      "options": [
        "2",
        "9",
        "18",
        "16"
      ],
      "answer": "9",
      "explanation": "El primero completa 28 ÷ 4 = 7 registros por minuto y el segundo 45 ÷ 5 = 9. La ventaja aumenta 2 registros por minuto, así que 18 ÷ 2 = 9 minutos.",
      "errors": {
        "2": "Calcula la ventaja por minuto, no el tiempo necesario.",
        "18": "Da la cantidad de registros de ventaja sin convertirla en tiempo.",
        "16": "Suma las tasas de los equipos. La ventaja depende de su diferencia."
      }
    },
    {
      "id": "PR-T2",
      "objectiveIds": [
        "PR-02"
      ],
      "title": "El dibujo de una pasarela",
      "prompt": "El dibujo original de una pasarela usa la escala 1:240. Una copia se amplía al 160 % del tamaño original. En esa copia, la pasarela mide 18 cm. ¿Cuántos metros mide la pasarela en realidad?",
      "options": [
        "43.2",
        "69.12",
        "27",
        "1.5"
      ],
      "answer": "27",
      "explanation": "Los 18 cm de la copia equivalen a 18 ÷ 1,6 = 11,25 cm del dibujo original. A escala 1:240 representan 2.700 cm reales, es decir, 27 m.",
      "errors": {
        "43.2": "Aplica la escala original directamente a la copia ampliada.",
        "69.12": "Multiplica por 1,6 cuando debe recuperar la longitud dibujada antes de la ampliación.",
        "1.5": "Calcula los metros reales por centímetro de la copia, pero omite los 18 cm que mide la pasarela."
      }
    },
    {
      "id": "PR-T3",
      "objectiveIds": [
        "PR-03"
      ],
      "title": "Cambio de equipos",
      "prompt": "Ocho equipos iguales completarían una tarea en 15 horas. Tras 3 horas se retiran dos equipos. A ritmo constante y sin interferencias, ¿cuántas horas adicionales necesitan los seis restantes?",
      "options": [
        "16",
        "12",
        "19",
        "20"
      ],
      "answer": "16",
      "explanation": "8 × (15 − 3) = 96 horas-equipo pendientes; 96 ÷ 6 = 16.",
      "errors": {
        "12": "Ignora los equipos retirados.",
        "19": "Incluye las tres horas transcurridas.",
        "20": "Divide el trabajo original sin descontar lo realizado."
      }
    },
    {
      "id": "PR-T4",
      "objectiveIds": [
        "PR-04"
      ],
      "title": "Piezas de una colección",
      "prompt": "Una colección contiene 45 piezas azules y 75 verdes, razón 3:5. Se agregan 12 azules. ¿Cuántas verdes deben añadirse para mantener la razón?",
      "options": [
        "12",
        "4",
        "95",
        "20"
      ],
      "answer": "20",
      "explanation": "12 ÷ 3 = 4 grupos adicionales; 4 × 5 = 20 verdes.",
      "errors": {
        "4": "Calcula el número de grupos, no las piezas verdes.",
        "12": "Agrega igual cantidad sin respetar la razón.",
        "95": "Da el total verde final, no el incremento."
      }
    },
    {
      "id": "PR-T5",
      "objectiveIds": [
        "PR-05"
      ],
      "title": "Un encargo de impresión",
      "prompt": "Una máquina imprime 14 páginas por minuto durante 5 minutos y luego 9 páginas por minuto. Si debe imprimir 142 páginas en total, ¿cuántos minutos dura la segunda etapa?",
      "options": [
        "72",
        "16",
        "8",
        "13"
      ],
      "answer": "8",
      "explanation": "(142 − 14 × 5) ÷ 9 = 8 minutos.",
      "errors": {
        "13": "Incluye la primera etapa.",
        "16": "Divide las 72 páginas pendientes por 4.5 páginas/minuto, la mitad de la tasa indicada.",
        "72": "Da las páginas pendientes, no el tiempo."
      }
    },
    {
      "id": "PR-T6",
      "objectiveIds": [
        "PR-06"
      ],
      "title": "Dos recipientes de colorante",
      "prompt": "Se juntan 32 litros de colorante y agua en razón 1:3 con 18 litros de otra mezcla de colorante y agua en razón 2:7. ¿Qué porcentaje del volumen combinado es colorante?",
      "options": [
        "12",
        "8",
        "76",
        "24"
      ],
      "answer": "24",
      "explanation": "La primera mezcla aporta 32 × 1/4 = 8 L de colorante y la segunda, 18 × 2/9 = 4 L. Son 12 L de colorante en 50 L de mezcla, es decir, 24 %.",
      "errors": {
        "12": "Da los litros de colorante, pero no su porcentaje en la mezcla final.",
        "8": "Cuenta solo los litros de colorante de la primera mezcla.",
        "76": "Calcula el porcentaje de agua, que es el complemento del colorante."
      }
    },
    {
      "id": "PR-T7",
      "objectiveIds": [
        "PR-07"
      ],
      "title": "Una promoción de marcadores",
      "prompt": "Seis marcadores cuestan L 150 al mismo precio. En una promoción se entregan 14 marcadores y 3 son gratuitos. Se aplica una rebaja del 12% al precio unitario original de los marcadores que sí se cobran. ¿Cuántos lempiras se pagan?",
      "options": [
        "242",
        "275",
        "308",
        "33"
      ],
      "answer": "242",
      "explanation": "El precio original es L 150 ÷ 6 = L 25. Se cobran 14 − 3 = 11 marcadores a L 25 × 0.88 = L 22 cada uno: se pagan L 242.",
      "errors": {
        "33": "Calcula solo la rebaja de los 11 marcadores cobrados, no el pago final.",
        "275": "Resta las unidades gratuitas pero conserva el precio original.",
        "308": "Aplica la rebaja pero cobra los 14 marcadores entregados."
      }
    }
  ],
  "summary": [
    {
      "label": "Directa",
      "text": "Conserva el cociente o tasa."
    },
    {
      "label": "Inversa",
      "text": "Conserva el producto para un trabajo fijo."
    },
    {
      "label": "Parte y todo",
      "text": "Distingue las partes de una razón del total."
    },
    {
      "label": "Condiciones",
      "text": "Separa cambios de tasa, recursos, tiempo o cantidad."
    }
  ]
};

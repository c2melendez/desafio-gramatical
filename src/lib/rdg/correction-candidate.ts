import type { ReviewRoute } from "@/components/review/SharedReview";
export const CORRECTION_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Redacción",
  "title": "Corrección",
  "intro": "Revisa el verbo y las referencias sin alterar los hechos del texto.",
  "lessons": [
    {
      "id": "CO-A1",
      "objectiveIds": [
        "CO-01"
      ],
      "title": "La palabra que rige el verbo",
      "prompt": "En el aviso «La caja de pinturas ___ abierta», ¿qué forma de estar concuerda con el sujeto?",
      "options": [
        "están",
        "está",
        "estamos",
        "estoy"
      ],
      "answer": "está",
      "explanation": "El núcleo es «caja», singular. Las pinturas están dentro de la caja y no determinan el número del verbo.",
      "errors": {
        "están": "Has hecho concordar el verbo con el complemento «pinturas».",
        "estamos": "La primera persona plural incluiría a quien habla.",
        "estoy": "El sujeto no es quien habla en primera persona."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "El verbo concuerda en número y persona con el núcleo del sujeto."
        },
        {
          "label": "Ejemplo",
          "text": "La llave de los armarios está aquí. El núcleo «llave» es singular."
        }
      ],
      "hint": "Aparta el complemento introducido por «de» y vuelve a leer el sujeto."
    },
    {
      "id": "CO-A2",
      "objectiveIds": [
        "CO-02"
      ],
      "title": "Existencia o tiempo compuesto",
      "prompt": "El informe dice «En el salón habían tres pupitres vacíos». ¿Qué revisión expresa existencia en el mismo tiempo verbal?",
      "options": [
        "En el salón habían tres pupitres vacíos.",
        "En el salón habría tres pupitres vacíos.",
        "En el salón había tres pupitres vacíos.",
        "En el salón hay tres pupitres vacíos."
      ],
      "answer": "En el salón había tres pupitres vacíos.",
      "explanation": "Para expresar existencia, haber es impersonal. El imperfecto singular conserva el tiempo del informe.",
      "errors": {
        "En el salón habían tres pupitres vacíos.": "Los pupitres no funcionan como sujeto de haber impersonal.",
        "En el salón habría tres pupitres vacíos.": "El condicional presenta la situación como hipotética.",
        "En el salón hay tres pupitres vacíos.": "Hay sitúa la descripción en el presente."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "Haber existencial se mantiene en singular. Como auxiliar concuerda con el sujeto."
        },
        {
          "label": "Ejemplo",
          "text": "Había dudas. Las alumnas habían preguntado. El segundo verbo acompaña al participio «preguntado»."
        }
      ],
      "hint": "Comprueba si el verbo indica que algo existe o acompaña a un participio."
    },
    {
      "id": "CO-A3",
      "objectiveIds": [
        "CO-03"
      ],
      "title": "Un referente inequívoco",
      "prompt": "Diana presentó a Ana su ensayo. Ana lo escribió sola. ¿Qué revisión aclara la autoría sin cambiar quién hizo la presentación?",
      "options": [
        "Diana presentó a Ana el ensayo de Ana.",
        "Ana presentó a Diana el ensayo de Ana.",
        "Diana presentó a Ana el ensayo de ambas.",
        "Diana presentó a Ana su ensayo."
      ],
      "answer": "Diana presentó a Ana el ensayo de Ana.",
      "explanation": "Diana presenta el trabajo y Ana lo escribe. El complemento «de Ana» identifica a la autora sin invertir los papeles.",
      "errors": {
        "Ana presentó a Diana el ensayo de Ana.": "Se intercambian la presentadora y la destinataria.",
        "Diana presentó a Ana el ensayo de ambas.": "El texto atribuye la autoría solo a Ana.",
        "Diana presentó a Ana su ensayo.": "Su conserva la ambigüedad original."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "Un posesivo puede remitir a más de una persona. La revisión debe nombrar al referente documentado y conservar las acciones."
        },
        {
          "label": "Ejemplo",
          "text": "Lina leyó a Ruth su poema. Si Ruth es la autora, precisa «el poema de Ruth»."
        }
      ],
      "hint": "Distingue a quien presenta el texto de quien lo escribió."
    }
  ],
  "summary": [
    {
      "label": "La palabra que rige el verbo",
      "text": "El verbo concuerda en número y persona con el núcleo del sujeto."
    },
    {
      "label": "Existencia o tiempo compuesto",
      "text": "Haber existencial se mantiene en singular. Como auxiliar concuerda con el sujeto."
    },
    {
      "label": "Un referente inequívoco",
      "text": "Un posesivo puede remitir a más de una persona. La revisión debe nombrar al referente documentado y conservar las acciones."
    }
  ],
  "transfer": [
    {
      "id": "CO-T1",
      "objectiveIds": [
        "CO-01"
      ],
      "title": "Señales del cruce",
      "prompt": "Un parte describe varias señales dañadas. ¿Qué versión concuerda con el sujeto sin alterar la cantidad?",
      "options": [
        "Las señales del cruce necesita pintura.",
        "La señal del cruce necesita pintura.",
        "Las señales del cruce necesitamos pintura.",
        "Las señales del cruce necesitan pintura."
      ],
      "answer": "Las señales del cruce necesitan pintura.",
      "explanation": "«Señales» sigue en plural y exige «necesitan». El sustantivo «cruce» forma parte del complemento.",
      "errors": {
        "Las señales del cruce necesita pintura.": "Necesita está en singular y el núcleo está en plural.",
        "La señal del cruce necesita pintura.": "Reducir varias señales a una altera la información.",
        "Las señales del cruce necesitamos pintura.": "Necesitamos incluye a los hablantes como sujeto."
      }
    },
    {
      "id": "CO-T2",
      "objectiveIds": [
        "CO-02"
      ],
      "title": "Un parte con dos usos de haber",
      "prompt": "El parte anterior registra dos demoras y afirma que las técnicas ya las habían explicado. ¿Qué opción conserva ambas afirmaciones en pasado?",
      "options": [
        "Habían dos demoras y las técnicas las había explicado.",
        "Había dos demoras y las técnicas las habían explicado.",
        "Había dos demoras y las técnicas las había explicado.",
        "Hay dos demoras y las técnicas las han explicado."
      ],
      "answer": "Había dos demoras y las técnicas las habían explicado.",
      "explanation": "«Había» indica existencia. En «habían explicado» hay un sujeto plural, las técnicas, y un participio.",
      "errors": {
        "Habían dos demoras y las técnicas las había explicado.": "Se pluraliza el impersonal y se deja el auxiliar en singular.",
        "Había dos demoras y las técnicas las había explicado.": "El auxiliar debe concordar con las técnicas.",
        "Hay dos demoras y las técnicas las han explicado.": "Hay traslada la existencia al presente."
      }
    },
    {
      "id": "CO-T3",
      "objectiveIds": [
        "CO-03"
      ],
      "title": "La firma del boceto",
      "prompt": "Nora envió a Eva su boceto. La firma pertenece únicamente a quien lo envió y acredita su autoría. ¿Qué versión elimina la ambigüedad y conserva la dirección del envío?",
      "options": [
        "Eva envió a Nora el boceto de Nora.",
        "Nora envió a Eva el boceto de Eva.",
        "Nora envió a Eva el boceto de Nora.",
        "Nora envió a Eva el boceto de las dos."
      ],
      "answer": "Nora envió a Eva el boceto de Nora.",
      "explanation": "Nora es la remitente y, según la firma, también la autora. Eva recibe el boceto.",
      "errors": {
        "Eva envió a Nora el boceto de Nora.": "La destinataria aparece como remitente.",
        "Nora envió a Eva el boceto de Eva.": "Se adjudica la obra a quien la recibe.",
        "Nora envió a Eva el boceto de las dos.": "La firma acredita una única autora."
      }
    }
  ]
};

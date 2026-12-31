// Only explicitly selected teacher-review scopes. A new scope reuses the existing
// native bank and card, without changing admissions, student rotation or scoring.
export const teacherGameScopes = [
 {name:"MCD y MCM",route:"matematicas",kind:"math",topic:"Aritmética"},
 {name:"Potencias",route:"matematicas",kind:"math",topic:"Aritmética"},
 {name:"Tablas y gráficas",route:"matematicas",kind:"math",topic:"Estadística y probabilidad"},
 {name:"Dispersión de datos",route:"matematicas",kind:"math",topic:"Estadística y probabilidad"},
 {name:"Probabilidad",route:"matematicas",kind:"math",topic:"Estadística y probabilidad"},
 {name:"Promedios",route:"matematicas",kind:"math",topic:"Estadística y probabilidad"},
 {name:"Operaciones",route:"matematicas",kind:"math",topic:"Aritmética"},
 {name:"Célula",route:"naturales",kind:"science",topic:"Biología"},
 {name:"Biomoléculas",route:"naturales",kind:"science",topic:"Biología"},
 {name:"Genética",route:"naturales",kind:"science",topic:"Biología"},
 {name:"Independencia",route:"sociales",kind:"science",topic:"Historia de Honduras"},
 {name:"Proporciones",route:"matematicas",kind:"math",topic:"Aritmética"},
 {name:"Corrección",route:"redaccion",kind:"writing",topic:"Redacción"},
 {name:"Generalización e integración",route:"redaccion",kind:"writing",topic:"Redacción"},
 {name:"Elisión y adición",route:"redaccion",kind:"writing",topic:"Redacción"},
 {name:"Organización textual",route:"redaccion",kind:"writing",topic:"Redacción"},
 {name:"Conectores",route:"redaccion",kind:"writing",topic:"Redacción"},
] as const;
export type TeacherGameScope = typeof teacherGameScopes[number]["name"];

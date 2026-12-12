import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pin = "372cce2ff1d16cc8c06756ad954c654c74bf1dcf";
const activeReader =
  "https://github.com/c2melendez/desafio-gramatical/blob/7f4b7e4932e95d7505c4b4c1f5fa949fbb219dd0/PROMPT_EJECUTOR_REPOSITORIO.md";
const requiredPaths = [
  "sistema-maestro/stem/v2/PROMPT_MAESTRO.md",
  "sistema-maestro/stem/v2/PROMPT_ADM.md",
  "sistema-maestro/stem/pace.py",
  "sistema-maestro/stem/v2/PROMPT_UNI.md",
];

const guard = "Esta rama prepara la sustitución, no activa mandatos.";
const authority = "Hasta la activación expresa por ámbito, aplica el";
const receipt = "contratos, consumidores, casos positivos/negativos y autorización conforme §10";

function hasCandidatePrecedence(prompt: string) {
  const refs = [
    ...prompt.matchAll(
      /Academia_Play\/blob\/([^\s)]+?)\/(sistema-maestro\/stem\/(?:v2\/PROMPT_(?:MAESTRO|ADM|UNI)\.md|pace\.py))(?=\))/g,
    ),
  ];

  return (
    prompt.startsWith("**CANDIDATO DE MIGRACIÓN") &&
    prompt.includes(guard) &&
    prompt.includes(
      `${authority} [ejecutor operativo ADM y sus enmiendas vigentes](${activeReader}).`,
    ) &&
    prompt.includes(receipt) &&
    requiredPaths.every((path) => {
      const matches = refs.filter((ref) => ref[2] === path);
      return matches.length === 1 && matches[0][1] === pin;
    })
  );
}

const prompt = readFileSync("PROMPT_EJECUTOR_REPOSITORIO.md", "utf8");

describe("STEM ADM v2.1 · precedencia del lector candidato", () => {
  it("conserva el ejecutor operativo inmutable y la guardia de activación", () => {
    expect(hasCandidatePrecedence(prompt)).toBe(true);
  });

  it.each([
    [
      "autoridad móvil",
      prompt.replace(activeReader, activeReader.replace(/blob\/[\da-f]{40}\//, "blob/main/")),
    ],
    [
      "autorreferencia",
      prompt.replace(
        activeReader,
        activeReader.replace(/blob\/[\da-f]{40}\//, "blob/governance/stem-2-1-multilateral/"),
      ),
    ],
    [
      "predecesor candidato",
      prompt.replace(
        activeReader,
        activeReader.replace(
          /blob\/[\da-f]{40}\//,
          "blob/8b5dd50dd38a5e9f141d9ebbc5306534982d1dec/",
        ),
      ),
    ],
    ["pin coordinador incorrecto", prompt.replace(pin, "0".repeat(40))],
    [
      "pin adicional en conflicto",
      prompt +
        "\n(https://github.com/c2melendez/Academia_Play/blob/main/sistema-maestro/stem/v2/PROMPT_ADM.md)",
    ],
    ["guardia borrada", prompt.replace(guard, "")],
    ["autorización borrada", prompt.replace(receipt, "contratos y consumidores")],
    [
      "autoridad degradada a antecedente",
      prompt.replace(authority, "Como antecedente, consulta el"),
    ],
  ])("rechaza %s", (_name, changed) => {
    expect(changed).not.toBe(prompt);
    expect(hasCandidatePrecedence(changed)).toBe(false);
  });
});

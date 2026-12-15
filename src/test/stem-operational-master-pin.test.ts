import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const baseSha = "7f4b7e4932e95d7505c4b4c1f5fa949fbb219dd0";
const path = "docs/Sistema_modulos_Academia_PHUMA_Play_v7_6.md";
const mobileMaster =
  `https://github.com/c2melendez/desafio-gramatical/blob/main/${path}`;
const pinnedMaster =
  `https://github.com/c2melendez/desafio-gramatical/blob/${baseSha}/${path}`;
const prompt = readFileSync("PROMPT_EJECUTOR_REPOSITORIO.md", "utf8");

function hasImmutableOperationalMaster(text: string) {
  const matches = [
    ...text.matchAll(
      /https:\/\/github\.com\/c2melendez\/desafio-gramatical\/blob\/([^/]+)\/docs\/Sistema_modulos_Academia_PHUMA_Play_v7_6\.md/g,
    ),
  ];

  return (
    matches.length === 1 &&
    matches[0][1] === baseSha &&
    text.includes(pinnedMaster) &&
    !text.includes(mobileMaster)
  );
}

describe("STEM ADM · dependencia inmutable del Sistema Maestro operativo", () => {
  it("demuestra base roja y candidato verde con los mismos bytes salvo el enlace", () => {
    const observedBase = prompt.replace(pinnedMaster, mobileMaster);
    expect(observedBase).not.toBe(prompt);
    expect(hasImmutableOperationalMaster(observedBase)).toBe(false);
    expect(hasImmutableOperationalMaster(prompt)).toBe(true);
  });

  it.each([
    ["rama móvil main", prompt.replace(pinnedMaster, mobileMaster)],
    [
      "rama de intervención",
      prompt.replace(
        pinnedMaster,
        pinnedMaster.replace(
          `blob/${baseSha}/`,
          "blob/stem/adm-operational-master-pin-20261212/",
        ),
      ),
    ],
    [
      "commit distinto",
      prompt.replace(pinnedMaster, pinnedMaster.replace(baseSha, "0".repeat(40))),
    ],
    ["dependencia ausente", prompt.replace(pinnedMaster, "")],
    ["dependencia duplicada", `${prompt}\n${pinnedMaster}`],
  ])("rechaza %s", (_name, changed) => {
    expect(changed).not.toBe(prompt);
    expect(hasImmutableOperationalMaster(changed)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { QUESTIONS, scoreAnswers } from "@/lib/quiz";

const answers = (ids: string) =>
  Object.fromEntries(QUESTIONS.map((q, i) => [q.id, ids[i] ?? "a"]));

describe("Penghitungan hasil kuesioner jenis kulit", () => {
  it("jawaban seimbang menghasilkan Normal Skin", () => {
    expect(scoreAnswers(answers("aabbbaa")).result).toBe("normal");
  });
  it("jawaban berminyak di seluruh wajah menghasilkan Oily Skin", () => {
    expect(scoreAnswers(answers("cbdadac")).result).toBe("oily");
  });
  it("jawaban kering dan tertarik menghasilkan Dry Skin", () => {
    expect(scoreAnswers(answers("bcadaad")).result).toBe("dry");
  });
  it("T-zone berminyak dengan pipi kering menghasilkan Combination Skin", () => {
    expect(scoreAnswers(answers("ddcccab")).result).toBe("combination");
  });
  it("kulit mudah kemerahan dan iritasi menghasilkan Sensitive Skin", () => {
    expect(scoreAnswers(answers("eebbbde")).result).toBe("sensitive");
  });
  it("menjumlahkan skor setiap jawaban", () => {
    expect(scoreAnswers(answers("cbdadac")).scores.oily).toBe(11);
  });
});

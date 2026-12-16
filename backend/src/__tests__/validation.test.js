import { isValidEmail, isNonEmptyString, isPositiveInt } from "../validation.js";

describe("isValidEmail", () => {
  test("accepts valid email", () => {
    expect(isValidEmail("user@example.com")).toBe(true);
  });

  test("rejects email without @", () => {
    expect(isValidEmail("userexample.com")).toBe(false);
  });

  test("rejects empty string", () => {
    expect(isValidEmail("")).toBe(false);
  });

  test("rejects non-string", () => {
    expect(isValidEmail(123)).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });
});

describe("isNonEmptyString", () => {
  test("accepts normal string", () => {
    expect(isNonEmptyString("hello")).toBe(true);
  });

  test("rejects empty string", () => {
    expect(isNonEmptyString("")).toBe(false);
  });

  test("rejects whitespace only", () => {
    expect(isNonEmptyString("   ")).toBe(false);
  });

  test("rejects non-string", () => {
    expect(isNonEmptyString(42)).toBe(false);
    expect(isNonEmptyString(undefined)).toBe(false);
  });
});

describe("isPositiveInt", () => {
  test("accepts positive integer", () => {
    expect(isPositiveInt(5)).toBe(true);
  });

  test("accepts string number", () => {
    expect(isPositiveInt("3")).toBe(true);
  });

  test("rejects zero", () => {
    expect(isPositiveInt(0)).toBe(false);
  });

  test("rejects negative", () => {
    expect(isPositiveInt(-1)).toBe(false);
  });

  test("rejects float", () => {
    expect(isPositiveInt(1.5)).toBe(false);
  });
});

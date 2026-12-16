import { hashPassword, comparePassword } from "../passwords.js";

describe("passwords", () => {
  test("hashed password does not match plain text", async () => {
    const hashed = await hashPassword("mypassword");
    expect(hashed).not.toBe("mypassword");
  });

  test("comparePassword returns true for correct password", async () => {
    const hashed = await hashPassword("secret123");
    const result = await comparePassword("secret123", hashed);
    expect(result).toBe(true);
  });

  test("comparePassword returns false for wrong password", async () => {
    const hashed = await hashPassword("secret123");
    const result = await comparePassword("wrongpass", hashed);
    expect(result).toBe(false);
  });
});

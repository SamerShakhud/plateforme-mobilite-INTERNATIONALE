import { jest } from "@jest/globals";

const mockQuery = jest.fn();
jest.unstable_mockModule("../../db.js", () => ({
  default: { query: mockQuery },
}));

const { default: router } = await import("../configurations.js");

function findHandler(method, path) {
  for (const layer of router.stack) {
    if (layer.route && layer.route.path === path && layer.route.methods[method]) {
      const handlers = layer.route.stack.map((s) => s.handle);
      return handlers[handlers.length - 1];
    }
  }
  return null;
}

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("POST /configurations", () => {
  const handler = findHandler("post", "/");

  test("rejects missing name", async () => {
    const req = { body: { criteria: {} }, session: { user: { id: 1, role: "admin" } } };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("rejects missing criteria", async () => {
    const req = { body: { name: "test" }, session: { user: { id: 1, role: "admin" } } };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("accepts valid input", async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 1, name: "test", criteria: {}, tie_breaker: "random" }],
    });
    const req = {
      body: { name: "test", criteria: { gpa: { weight: 1 } } },
      session: { user: { id: 1, role: "admin" } },
    };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

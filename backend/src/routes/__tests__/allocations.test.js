import { jest } from "@jest/globals";

const mockQuery = jest.fn();
jest.unstable_mockModule("../../db.js", () => ({
  default: { query: mockQuery },
}));

const { default: router } = await import("../allocations.js");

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

describe("POST /allocations", () => {
  const handler = findHandler("post", "/");

  test("rejects missing configurationId", async () => {
    const req = {
      body: { algorithm: "gale-shapley", seed: "abc" },
      session: { user: { id: 1, role: "admin" } },
    };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("rejects invalid algorithm", async () => {
    const req = {
      body: { configurationId: 1, algorithm: "bogus", seed: "abc" },
      session: { user: { id: 1, role: "admin" } },
    };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("rejects missing seed", async () => {
    const req = {
      body: { configurationId: 1, algorithm: "gale-shapley" },
      session: { user: { id: 1, role: "admin" } },
    };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("returns 404 for missing configuration", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    const req = {
      body: { configurationId: 999, algorithm: "gale-shapley", seed: "abc" },
      session: { user: { id: 1, role: "admin" } },
    };
    const res = mockRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
});

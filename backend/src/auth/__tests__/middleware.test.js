import { jest } from "@jest/globals";
import { requireAuth, requireAdmin, requireOwnerOrAdmin } from "../middleware.js";

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("requireAuth", () => {
  test("returns 401 when no session", () => {
    const req = {};
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("returns 401 when session has no user", () => {
    const req = { session: {} };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("calls next when session has user", () => {
    const req = { session: { user: { id: 1, role: "student" } } };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe("requireAdmin", () => {
  test("returns 401 when not logged in", () => {
    const req = {};
    const res = mockRes();
    const next = jest.fn();
    requireAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("returns 403 when user is student", () => {
    const req = { session: { user: { id: 1, role: "student" } } };
    const res = mockRes();
    const next = jest.fn();
    requireAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("calls next when user is admin", () => {
    const req = { session: { user: { id: 1, role: "admin" } } };
    const res = mockRes();
    const next = jest.fn();
    requireAdmin(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe("requireOwnerOrAdmin", () => {
  test("returns 401 when not logged in", () => {
    const req = { params: { id: "1" } };
    const res = mockRes();
    const next = jest.fn();
    requireOwnerOrAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("returns 403 when student accesses another student", () => {
    const req = {
      params: { id: "2" },
      session: { user: { id: 1, role: "student" } },
    };
    const res = mockRes();
    const next = jest.fn();
    requireOwnerOrAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("calls next when student accesses own data", () => {
    const req = {
      params: { id: "1" },
      session: { user: { id: 1, role: "student" } },
    };
    const res = mockRes();
    const next = jest.fn();
    requireOwnerOrAdmin(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  test("calls next when admin accesses any student", () => {
    const req = {
      params: { id: "99" },
      session: { user: { id: 1, role: "admin" } },
    };
    const res = mockRes();
    const next = jest.fn();
    requireOwnerOrAdmin(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});

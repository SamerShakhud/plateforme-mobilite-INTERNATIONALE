import { jest } from "@jest/globals";
import { notFound, errorHandler } from "../errors.js";

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("notFound", () => {
  test("returns 404 with error message", () => {
    const res = mockRes();
    notFound({}, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Route not found" });
  });
});

describe("errorHandler", () => {
  test("returns 500 by default", () => {
    const res = mockRes();
    errorHandler(new Error("something broke"), {}, res, () => {});
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "something broke" });
  });

  test("uses error status if provided", () => {
    const res = mockRes();
    const err = new Error("not allowed");
    err.status = 403;
    errorHandler(err, {}, res, () => {});
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: "not allowed" });
  });
});

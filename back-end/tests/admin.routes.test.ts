import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("admin routes", () => {
  it("rejeita usuario nao autenticado", async () => {
    const response = await request(app).get("/api/v1/admin/sales");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Token de autenticacao ausente.");
  });
});

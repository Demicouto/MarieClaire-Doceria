import { beforeEach, describe, expect, it, vi } from "vitest";

const usersRepositoryMock = vi.hoisted(() => ({
  findByEmail: vi.fn(),
  create: vi.fn()
}));

vi.mock("../src/modules/users/users.repository.js", () => ({
  usersRepository: usersRepositoryMock
}));

const { authService } = await import("../src/modules/auth/auth.service.js");

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("nao cadastra email duplicado", async () => {
    usersRepositoryMock.findByEmail.mockResolvedValueOnce({
      id: "user-id",
      email: "cliente@teste.com"
    });

    await expect(
      authService.register({
        email: "cliente@teste.com",
        password: "12345678"
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("rejeita login com senha invalida", async () => {
    usersRepositoryMock.findByEmail.mockResolvedValueOnce({
      id: "user-id",
      email: "cliente@teste.com",
      passwordHash: "$2a$12$invalidhashinvalidhashinvalidhashinvalidhashinvalidhash",
      role: "CUSTOMER",
      name: null,
      createdAt: new Date()
    });

    await expect(
      authService.login({
        email: "cliente@teste.com",
        password: "senha-incorreta"
      })
    ).rejects.toMatchObject({ statusCode: 401 });
  });
});

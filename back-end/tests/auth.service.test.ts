import { beforeEach, describe, expect, it, vi } from "vitest";

const usersRepositoryMock = vi.hoisted(() => ({
  findByEmail: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  updateProfile: vi.fn()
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

  it("atualiza perfil do usuario autenticado", async () => {
    usersRepositoryMock.findById.mockResolvedValueOnce({
      id: "user-id",
      email: "cliente@teste.com",
      name: null,
      role: "CUSTOMER",
      createdAt: new Date()
    });
    usersRepositoryMock.updateProfile.mockResolvedValueOnce({
      id: "user-id",
      email: "cliente@teste.com",
      name: "Cliente Teste",
      phone: "(81) 99999-9999",
      birthday: new Date("2000-01-01T00:00:00.000Z"),
      favorite: "brownie",
      notes: null,
      newsletter: true,
      whatsapp: true,
      role: "CUSTOMER",
      createdAt: new Date()
    });

    const result = await authService.updateProfile("user-id", {
      name: "Cliente Teste",
      phone: "(81) 99999-9999",
      birthday: "2000-01-01",
      favorite: "brownie",
      newsletter: true,
      whatsapp: true
    });

    expect(usersRepositoryMock.updateProfile).toHaveBeenCalledWith("user-id", {
      name: "Cliente Teste",
      phone: "(81) 99999-9999",
      birthday: new Date("2000-01-01T00:00:00.000Z"),
      favorite: "brownie",
      notes: undefined,
      newsletter: true,
      whatsapp: true
    });
    expect(result.name).toBe("Cliente Teste");
  });
});

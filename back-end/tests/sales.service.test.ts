import { beforeEach, describe, expect, it, vi } from "vitest";

const usersRepositoryMock = vi.hoisted(() => ({
  findById: vi.fn()
}));

const salesRepositoryMock = vi.hoisted(() => ({
  list: vi.fn(),
  listByUser: vi.fn(),
  findById: vi.fn(),
  updateStatus: vi.fn(),
  create: vi.fn()
}));

const prismaMock = vi.hoisted(() => ({
  product: {
    findMany: vi.fn()
  }
}));

vi.mock("../src/modules/users/users.repository.js", () => ({
  usersRepository: usersRepositoryMock
}));

vi.mock("../src/modules/sales/sales.repository.js", () => ({
  salesRepository: salesRepositoryMock
}));

vi.mock("../src/database/prisma.js", () => ({
  prisma: prismaMock
}));

const { salesService } = await import("../src/modules/sales/sales.service.js");

describe("salesService checkout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejeita pedido quando o perfil nao tem nome e telefone validos", async () => {
    usersRepositoryMock.findById.mockResolvedValueOnce({
      id: "user-id",
      name: null,
      phone: "123"
    });

    await expect(
      salesService.checkout("user-id", {
        customerName: "Nome enviado pelo cliente",
        customerPhone: "81999999999",
        items: [{ productId: "product-id", quantity: 1 }]
      })
    ).rejects.toMatchObject({
      statusCode: 422,
      message: "Cadastre seu nome e telefone no perfil antes de realizar um pedido."
    });

    expect(salesRepositoryMock.create).not.toHaveBeenCalled();
  });

  it("usa nome e telefone cadastrados no perfil ao criar o pedido", async () => {
    usersRepositoryMock.findById.mockResolvedValueOnce({
      id: "user-id",
      name: "Cliente Cadastrado",
      phone: "(81) 99999-9999"
    });
    prismaMock.product.findMany.mockResolvedValueOnce([
      {
        id: "product-id",
        price: 10,
        costPrice: 4
      }
    ]);
    salesRepositoryMock.create.mockImplementationOnce((data) => Promise.resolve(data));

    await salesService.checkout("user-id", {
      customerName: "Nome adulterado",
      customerPhone: "00000000000",
      items: [{ productId: "product-id", quantity: 2 }]
    });

    expect(salesRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-id",
        customerName: "Cliente Cadastrado",
        customerPhone: "(81) 99999-9999",
        status: "PENDING"
      })
    );
  });
});

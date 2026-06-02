import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@12345", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@marieclaire.local" },
    update: {},
    create: {
      email: "admin@marieclaire.local",
      name: "Administradora Marie Claire",
      passwordHash,
      role: "ADMIN"
    }
  });

  const brownies = await prisma.category.upsert({
    where: { slug: "brownies" },
    update: {},
    create: { name: "Brownies", slug: "brownies" }
  });

  const cookies = await prisma.category.upsert({
    where: { slug: "cookies" },
    update: {},
    create: { name: "Cookies", slug: "cookies" }
  });

  const productSeeds = [
    {
      name: "Brownie recheado",
      slug: "brownie-recheado",
      description: "Brownie artesanal com recheio cremoso.",
      price: 8,
      promotionalPrice: 7.2,
      costPrice: 3.2,
      imageUrl: "/figma/catalogo/review-1.png",
      categoryId: brownies.id,
      featured: true,
      displayOrder: 1
    },
    {
      name: "Brownie com gotas",
      slug: "brownie-com-gotas",
      description: "Brownie macio com gotas de chocolate.",
      price: 6,
      promotionalPrice: 5.4,
      costPrice: 2.4,
      imageUrl: "/figma/catalogo/review-2.png",
      categoryId: brownies.id,
      featured: true,
      displayOrder: 2
    },
    {
      name: "Cookie recheado com nutella",
      slug: "cookie-recheado-com-nutella",
      description: "Cookie artesanal com recheio de nutella.",
      price: 8,
      promotionalPrice: 7.2,
      costPrice: 3,
      imageUrl: "/figma/catalogo/review-3-75bce8.png",
      categoryId: cookies.id,
      featured: true,
      displayOrder: 3
    },
    {
      name: "Brownie tradicional",
      slug: "brownie-tradicional",
      description: "Brownie classico da casa.",
      price: 5,
      promotionalPrice: 4.5,
      costPrice: 2,
      imageUrl: "/figma/catalogo/review-4.png",
      categoryId: brownies.id,
      featured: true,
      displayOrder: 4
    }
  ];

  const products = await Promise.all(
    productSeeds.map((product) =>
      prisma.product.upsert({
        where: { slug: product.slug },
        update: product,
        create: product
      })
    )
  );

  await prisma.review.createMany({
    data: products.map((product, index) => ({
      productId: product.id,
      customerName: ["Ana", "Julia", "Clara", "Marina"][index] ?? "Cliente",
      rating: 5,
      comment: [
        "Simplesmente perfeito! O melhor brownie que comemos na faculdade.",
        "Tudo da Marie Claire e perfeito.",
        "Excelente, chegou muito bem embalado.",
        "Maravilhoso. O melhor brownie que ja provei."
      ][index] ?? "Delicioso.",
      imageUrl: product.imageUrl,
      published: true
    })),
    skipDuplicates: true
  });

  await prisma.ingredient.createMany({
    data: [
      { name: "Chocolate", unit: "kg", availableQuantity: 5, unitCost: 38 },
      { name: "Farinha de trigo", unit: "kg", availableQuantity: 10, unitCost: 6 },
      { name: "Ovos", unit: "un", availableQuantity: 60, unitCost: 0.8 }
    ],
    skipDuplicates: true
  });

  const existingSales = await prisma.sale.count();

  if (existingSales === 0) {
    const brownie = products.find((product) => product.slug === "brownie-recheado") ?? products[0];
    const cookie = products.find((product) => product.slug === "cookie-recheado-com-nutella") ?? products[1];

    await prisma.sale.create({
      data: {
        customerName: "Cliente exemplo",
        customerPhone: "81999999999",
        totalAmount: 22.4,
        totalCost: 9.4,
        profit: 13,
        status: "CONFIRMED",
        notes: "Venda inicial criada pelo seed.",
        items: {
          create: [
            {
              productId: brownie.id,
              quantity: 2,
              unitPrice: 7.2,
              unitCost: 3.2,
              subtotal: 14.4
            },
            {
              productId: cookie.id,
              quantity: 1,
              unitPrice: 8,
              unitCost: 3,
              subtotal: 8
            }
          ]
        }
      }
    });
  }

  console.log(`Seed finalizado. Admin: ${admin.email} / Admin@12345`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { prisma } from "../../database/prisma.js";

export const categoriesRepository = {
  list() {
    return prisma.category.findMany({ orderBy: { name: "asc" } });
  },

  findById(id: string) {
    return prisma.category.findUnique({ where: { id } });
  },

  findBySlug(slug: string) {
    return prisma.category.findUnique({ where: { slug } });
  },

  create(data: { name: string; slug: string }) {
    return prisma.category.create({ data });
  },

  update(id: string, data: { name?: string; slug?: string }) {
    return prisma.category.update({ where: { id }, data });
  },

  remove(id: string) {
    return prisma.category.delete({ where: { id } });
  }
};

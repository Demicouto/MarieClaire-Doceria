import { prisma } from "../../database/prisma.js";

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  birthday: true,
  favorite: true,
  notes: true,
  newsletter: true,
  whatsapp: true,
  role: true,
  createdAt: true
} as const;

export const usersRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: publicUserSelect
    });
  },

  create(data: { email: string; passwordHash: string; name?: string }) {
    return prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        name: data.name,
        role: "CUSTOMER"
      },
      select: publicUserSelect
    });
  },

  updateProfile(
    id: string,
    data: {
      name?: string | null;
      phone?: string | null;
      birthday?: Date | null;
      favorite?: string | null;
      notes?: string | null;
      newsletter?: boolean;
      whatsapp?: boolean;
    }
  ) {
    return prisma.user.update({
      where: { id },
      data,
      select: publicUserSelect
    });
  }
};

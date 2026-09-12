import prisma from "../config/database.js";

export const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    include: {
      roles: true,
    },
  });
};

export const findUserById = async (userId) => {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: true,
    },
  });
};

export const createUser = async ({
  name,
  email,
  passwordHash,
}) => {
  return prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      roles: {
        create: {
          role: "PLAYER",
        },
      },
    },
    include: {
      roles: true,
    },
  });
};

export const createRefreshToken = async ({
  tokenHash,
  userId,
  expiresAt,
}) => {
  return prisma.refreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });
};

export const findRefreshToken = async (tokenHash) => {
  return prisma.refreshToken.findUnique({
    where: {
      tokenHash,
    },
    include: {
      user: {
        include: {
          roles: true,
        },
      },
    },
  });
};

export const revokeRefreshToken = async (tokenId) => {
  return prisma.refreshToken.update({
    where: {
      id: tokenId,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};
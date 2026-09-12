import bcrypt from "bcrypt";

import ApiError from "../utils/ApiError.js";

import {
  findUserByEmail,
  findUserById,
  createUser,
  createRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
} from "../repositories/user.repository.js";

import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/token.js";

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await createUser({
    name,
    email,
    passwordHash,
  });

  return user;
};

export const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);

  // User doesn't exist
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Check password
  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Generate access token
  const accessToken = generateAccessToken(user);

  // Generate refresh token
  const refreshToken = generateRefreshToken();

  // Hash refresh token before storing it
  const tokenHash = hashToken(refreshToken);

  // Refresh token expires in 7 days
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  // Store hashed refresh token
  await createRefreshToken({
    tokenHash,
    userId: user.id,
    expiresAt,
  });

  return {
    user,
    accessToken,
    refreshToken,
  };
};
export const getCurrentUser = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

export const refreshAccessToken = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);

  const storedToken = await findRefreshToken(tokenHash);

  if (!storedToken) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (storedToken.revokedAt) {
    throw new ApiError(401, "Refresh token has already been revoked");
  }

  if (storedToken.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token has expired");
  }

  // Revoke old refresh token
  await revokeRefreshToken(storedToken.id);

  // Generate new refresh token
  const newRefreshToken = generateRefreshToken();
  const newRefreshTokenHash = hashToken(newRefreshToken);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await createRefreshToken({
    tokenHash: newRefreshTokenHash,
    userId: storedToken.userId,
    expiresAt,
  });

  // Generate new access token
  const accessToken = generateAccessToken(storedToken.user);

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const logoutUser = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);

  const storedToken = await findRefreshToken(tokenHash);

  if (!storedToken) {
    return;
  }

  await revokeRefreshToken(storedToken.id);
};

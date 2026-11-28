
import bcrypt from "bcryptjs";

import crypto from "crypto";

import prisma from "../config/database.js";
import transporter from "../config/mail.js";
import { env } from "../config/env.js";

import ApiError from "../utils/ApiError.js";
import { generateOtp, hashOtp } from "../utils/otp.js";

import{ generateAccessToken, generateRefreshToken, hashToken } from "../utils/token.js";

import { createRefreshToken,findRefreshToken, revokeRefreshToken } from "../repositories/user.repository.js";

export const registerUser = async ({ name, email, password }) => {
  // 1. Validate input
  if (!name?.trim() || !email?.trim() || !password) {
    throw new ApiError(
      400,
      "Name, email and password are required"
    );
  }

  if (password.length < 8) {
    throw new ApiError(
      400,
      "Password must be at least 8 characters long"
    );
  }

  // 2. Normalize email
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();

  // 3. Check existing user
  const existingUser = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
  });

  if (existingUser?.emailVerifiedAt) {
    throw new ApiError(409, "Email is already registered");
  }

  // 4. Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // 5. Generate OTP
  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // 6. Create or update unverified user and OTP
  const user = await prisma.$transaction(async (tx) => {
    let registeredUser;

    if (existingUser) {
      registeredUser = await tx.user.update({
        where: {
          id: existingUser.id,
        },
        data: {
          name: normalizedName,
          passwordHash: existingUser.passwordHash || passwordHash,
        },
      });
    } else {
      registeredUser = await tx.user.create({
        data: {
          name: normalizedName,
          email: normalizedEmail,
          passwordHash,
        },
      });
    }

    // Remove previous unused OTPs
    await tx.emailVerificationOtp.deleteMany({
      where: {
        userId: registeredUser.id,
        verifiedAt: null,
      },
    });

    // Save the new OTP hash
    await tx.emailVerificationOtp.create({
      data: {
        email: normalizedEmail,
        otpHash,
        expiresAt,
        userId: registeredUser.id,
      },
    });

    return registeredUser;
  });

  // 7. Send verification email
  try {
    await transporter.sendMail({
      from: `"Worthday" <${env.emailUser}>`,
      to: normalizedEmail,
      subject: "Verify your Worthday account",
      text: `Your verification code is ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Welcome to Worthday</h2>
          <p>Use this code to verify your email address:</p>
          <h1>${otp}</h1>
          <p>This code expires in 10 minutes.</p>
        </div>
      `,
    });
  } catch (error) {
  console.error("Email sending failed:", error);

  await prisma.emailVerificationOtp.deleteMany({
    where: {
      userId: user.id,
      verifiedAt: null,
    },
  });

  throw new ApiError(
    503,
    "Unable to send verification email. Please try again."
  );
}

  // 8. Return safe response
  return {
    message: "Verification code sent to your email",
    userId: user.id,
  };
};


export const verifyEmail = async ({ email, otp }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Find the unverified user
  const user = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
  });

  if (!user) {
    throw new ApiError(404, "Account not found");
  }

  if (user.emailVerifiedAt) {
    throw new ApiError(409, "Email is already verified");
  }

  // 2. Get the latest unused OTP
  const otpRecord = await prisma.emailVerificationOtp.findFirst({
    where: {
      userId: user.id,
      email: normalizedEmail,
      verifiedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!otpRecord) {
    throw new ApiError(
      400,
      "Verification code not found. Please request a new code."
    );
  }

  // 3. Check expiry
  if (otpRecord.expiresAt < new Date()) {
    throw new ApiError(
      400,
      "Verification code has expired. Please request a new one."
    );
  }

  // 4. Limit attempts
  const MAX_ATTEMPTS = 5;

  if (otpRecord.attempts >= MAX_ATTEMPTS) {
    throw new ApiError(
      429,
      "Too many incorrect attempts. Request a new code."
    );
  }

  // 5. Compare OTP hashes safely
  const submittedHash = hashOtp(otp);
  const storedHash = otpRecord.otpHash;

  const isValid =
    submittedHash.length === storedHash.length &&
    crypto.timingSafeEqual(
      Buffer.from(submittedHash, "hex"),
      Buffer.from(storedHash, "hex")
    );

  if (!isValid) {
    await prisma.emailVerificationOtp.update({
      where: {
        id: otpRecord.id,
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new ApiError(400, "Invalid verification code");
  }

  // 6. Verify email and create initial workspace
  const result = await prisma.$transaction(async (tx) => {
    await tx.emailVerificationOtp.update({
      where: {
        id: otpRecord.id,
      },
      data: {
        verifiedAt: new Date(),
      },
    });

    const verifiedUser = await tx.user.update({
      where: {
        id: user.id,
      },
      data: {
        emailVerifiedAt: new Date(),
      },
    });

    const workspace = await tx.workspace.create({
      data: {
        name: `${verifiedUser.name}'s Workspace`,
        type: "FREELANCER",
        creatorId: verifiedUser.id,
        members: {
          create: {
            userId: verifiedUser.id,
            role: "OWNER",
          },
        },
      },
    });

    return {
      user: verifiedUser,
      workspace,
    };
  });

  // 7. Return safe response
  return {
    message: "Email verified successfully",
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      emailVerifiedAt: result.user.emailVerifiedAt,
    },
    workspace: result.workspace,
  };
};


export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Find user
  const user = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
    include: {
      memberships: {
        include: {
          workspace: true,
        },
      },
    },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // 2. Check email verification
  if (!user.emailVerifiedAt) {
    throw new ApiError(403, "Please verify your email first");
  }

  // 3. Check password
  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  // 4. Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken();

  const refreshTokenHash = hashToken(refreshToken);

  const refreshExpiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  // 5. Store hashed refresh token
  await createRefreshToken({
    tokenHash: refreshTokenHash,
    userId: user.id,
    expiresAt: refreshExpiresAt,
  });

  // 6. Return safe user data and tokens
  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      memberships: user.memberships,
    },
  };
};


export const refreshUser = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  // 1. Hash incoming token and find it in DB
  const tokenHash = hashToken(rawRefreshToken);

  const storedToken = await findRefreshToken(tokenHash);

  if (!storedToken) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const now = new Date();

  // 2. Validate token
  if (storedToken.revokedAt) {
    throw new ApiError(401, "Refresh token has been revoked");
  }

  if (storedToken.expiresAt <= now) {
    throw new ApiError(401, "Refresh token has expired");
  }

  if (!storedToken.user.emailVerifiedAt) {
    throw new ApiError(403, "Email is not verified");
  }

  // 3. Generate replacement token
  const newRefreshToken = generateRefreshToken();
  const newRefreshTokenHash = hashToken(newRefreshToken);

  const newExpiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  // 4. Atomically revoke old token and save new token
  await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
        expiresAt: {
          gt: now,
        },
      },
      data: {
        revokedAt: now,
      },
    });

    if (revoked.count !== 1) {
      throw new ApiError(
        401,
        "Refresh token is invalid or already used"
      );
    }

    await tx.refreshToken.create({
      data: {
        tokenHash: newRefreshTokenHash,
        userId: storedToken.userId,
        expiresAt: newExpiresAt,
      },
    });
  });

  // 5. Generate new access token
  const accessToken = generateAccessToken(storedToken.user);

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};


export const logoutUser = async (rawRefreshToken) => {
  if (rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken);

    const storedToken = await findRefreshToken(tokenHash);

    if (storedToken && !storedToken.revokedAt) {
      await revokeRefreshToken(storedToken.id);
    }
  }

  return {
    message: "Logged out successfully",
  };
};

export const forgotPasswordUser = async ({ email }) => {
  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Always return the same message for unknown or unverified accounts.
  const genericMessage =
    "If an account exists with this email, a reset code has been sent.";

  const user = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
  });

  if (!user || !user.emailVerifiedAt) {
    return {
      message: genericMessage,
    };
  }

  // Generate and hash OTP
  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // Remove previous reset codes for this email
  await prisma.passwordResetOtp.deleteMany({
    where: {
      email: normalizedEmail,
    },
  });

  // Store the new reset OTP
  const otpRecord = await prisma.passwordResetOtp.create({
    data: {
      email: normalizedEmail,
      otpHash,
      expiresAt,
    },
  });

  try {
    await transporter.sendMail({
      from: `"Worthday" <${env.emailUser}>`,
      to: normalizedEmail,
      subject: "Reset your Worthday password",
      text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Reset your Worthday password</h2>
          <p>Use this code to reset your password:</p>
          <h1>${otp}</h1>
          <p>This code expires in 10 minutes.</p>
          <p>If you didn't request this, you can ignore this email.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Password reset email failed:", error);

    // Remove the unusable OTP if email delivery fails
    await prisma.passwordResetOtp.delete({
      where: {
        id: otpRecord.id,
      },
    });
  }

  return {
    message: genericMessage,
  };
};

export const verifyResetOtpUser = async ({ email, otp }) => {
  if (!email?.trim() || !otp?.trim()) {
    throw new ApiError(400, "Email and OTP are required");
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^\d{6}$/.test(otp)) {
    throw new ApiError(400, "Invalid verification code");
  }

  // Find the latest reset OTP
  const otpRecord = await prisma.passwordResetOtp.findFirst({
    where: {
      email: normalizedEmail,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!otpRecord) {
    throw new ApiError(
      400,
      "Reset code not found. Please request a new code."
    );
  }

  // Reject expired OTP
  if (otpRecord.expiresAt <= new Date()) {
    throw new ApiError(
      400,
      "Reset code has expired. Please request a new one."
    );
  }

  // Reject already verified OTP
  if (otpRecord.verifiedAt) {
    throw new ApiError(
      400,
      "Reset code has already been verified"
    );
  }

  // Limit incorrect attempts
  const MAX_ATTEMPTS = 5;

  if (otpRecord.attempts >= MAX_ATTEMPTS) {
    throw new ApiError(
      429,
      "Too many incorrect attempts. Request a new code."
    );
  }

  // Compare hashed OTP safely
  const submittedHash = hashOtp(otp);
  const storedHash = otpRecord.otpHash;

  const isValid =
    submittedHash.length === storedHash.length &&
    crypto.timingSafeEqual(
      Buffer.from(submittedHash, "hex"),
      Buffer.from(storedHash, "hex")
    );

  if (!isValid) {
    await prisma.passwordResetOtp.update({
      where: {
        id: otpRecord.id,
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new ApiError(400, "Invalid verification code");
  }

  // Mark OTP as verified
  await prisma.passwordResetOtp.update({
    where: {
      id: otpRecord.id,
    },
    data: {
      verifiedAt: new Date(),
    },
  });

  return {
    message: "Reset code verified successfully",
  };
};

export const resetPasswordUser = async ({
  email,
  otp,
  newPassword,
}) => {
  // Validate input
  if (!email?.trim() || !otp?.trim() || !newPassword) {
    throw new ApiError(
      400,
      "Email, OTP and new password are required"
    );
  }

  if (!/^\d{6}$/.test(otp)) {
    throw new ApiError(400, "Invalid reset code");
  }

  if (newPassword.length < 8) {
    throw new ApiError(
      400,
      "Password must be at least 8 characters long"
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Find latest reset OTP
  const otpRecord = await prisma.passwordResetOtp.findFirst({
    where: {
      email: normalizedEmail,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!otpRecord) {
    throw new ApiError(
      400,
      "Reset code not found. Please request a new code."
    );
  }

  // Check expiry
  if (otpRecord.expiresAt <= new Date()) {
    throw new ApiError(
      400,
      "Reset code has expired. Please request a new one."
    );
  }

  // OTP must already be verified
  if (!otpRecord.verifiedAt) {
    throw new ApiError(
      400,
      "Please verify the reset code first"
    );
  }

  // Find account
  const user = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
  });

  if (!user) {
    throw new ApiError(400, "Unable to reset password");
  }

  // Hash new password
  const passwordHash = await bcrypt.hash(newPassword, 12);

  // Update password, consume OTP and revoke sessions atomically
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: {
        id: user.id,
      },
      data: {
        passwordHash,
      },
    });

    await tx.passwordResetOtp.delete({
      where: {
        id: otpRecord.id,
      },
    });

    await tx.refreshToken.updateMany({
      where: {
        userId: user.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  });

  return {
    message: "Password reset successfully. Please log in again.",
  };
};



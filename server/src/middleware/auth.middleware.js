
import prisma from "../config/database.js";
import { verifyAccessToken } from "../utils/token.js";

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const token = authHeader.slice(7);

  let payload;

  // 1. Verify JWT
  try {
    payload = verifyAccessToken(token);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }

  if (!payload.sub) {
    return res.status(401).json({
      success: false,
      message: "Invalid access token payload",
    });
  }

  // 2. Check user still exists
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: payload.sub,
      },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerifiedAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    if (!user.emailVerifiedAt) {
      return res.status(403).json({
        success: false,
        message: "Email verification required",
      });
    }

    // 3. Attach authenticated user
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

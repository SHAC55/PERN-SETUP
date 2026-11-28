import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";

export const authorizeWorkspace = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user.id;

    if (!workspaceId) {
      throw new ApiError(400, "Workspace ID is required");
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
      include: {
        workspace: true,
      },
    });

    if (!membership) {
      throw new ApiError(403, "You do not have access to this workspace");
    }

    req.workspace = membership.workspace;
    req.membership = membership;

    next();
  } catch (error) {
    next(error);
  }
};
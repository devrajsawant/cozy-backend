import {
  getAllUsersService,
  getUserByIdService,
  updateUserStatusService,
} from "./admin.service.js";

export const getAllUsers = async (req, res) => {
  try {
    const { page, limit, search, status } = req.query;

    const result = await getAllUsersService({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      status,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await getUserByIdService(req.params.id);

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return res.status(error.message === "User not found" ? 404 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const user = await updateUserStatusService(req.params.id, status);

    return res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: user,
    });
  } catch (error) {
    return res
      .status(
        error.message === "User not found"
          ? 404
          : error.message === "Invalid user status"
            ? 400
            : 500,
      )
      .json({
        success: false,
        message: error.message,
      });
  }
};

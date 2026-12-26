import { Op } from "sequelize";
import User from "../../database/models/user.js";
import Role from "../../database/models/roles.js";

export const getAllUsersService = async ({
  page = 1,
  limit = 10,
  search,
  status,
}) => {
  const offset = (page - 1) * limit;

  const where = {};

  if (search) {
    where[Op.or] = [
      { first_name: { [Op.iLike]: `%${search}%` } },
      { last_name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { phone: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (status) {
    where.status = status;
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ["password_hash"] },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["id", "name"],
      },
    ],
    limit: Number(limit),
    offset,
    order: [["created_at", "DESC"]],
    distinct: true,
  });

  return {
    users: rows,
    pagination: {
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / limit),
    },
  };
};

export const getUserByIdService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: {
      exclude: ["password_hash"],
    },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["id", "name"],
      },
    ],
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

export const updateUserStatusService = async (userId, status) => {
  const allowedStatuses = ["active", "blocked"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid user status");
  }

  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error("User not found");
  }

  await user.update({ status });

  return user;
};
import User from "../../database/models/user.js";
import bcrypt from "bcrypt";

export const getUserProfileService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: [
      "id",
      "first_name",
      "last_name",
      "email",
      "phone",
    ],
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

export const updateUserProfileService = async (userId, updateData) => {
  const allowedFields = [
    "first_name",
    "last_name",
    "email",
    "phone",
  ];

  const updates = {};

  console.log("User ID:", userId);


  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      updates[field] = updateData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    const error = new Error("No valid fields provided for update");
    error.statusCode = 400;
    throw error;
  }

  if (updates.email) {
    updates.email = updates.email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: updates.email },
    });

    if (existingUser && existingUser.id !== userId) {
      const error = new Error("Email already registered");
      error.statusCode = 409;
      throw error;
    }

    const currentUser = await User.findByPk(userId);

    if (currentUser.email !== updates.email) {
      updates.email_verified_at = null;
    }
  }

  await User.update(updates, {
    where: { id: userId },
  });


  return getUserProfileService(userId);
};

export const changePasswordService = async (
  userId,
  oldPassword,
  newPassword
) => {
  const user = await User.findByPk(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    oldPassword,
    user.password_hash
  );

  if (!isPasswordValid) {
    const error = new Error("Incorrect old password");
    error.statusCode = 400;
    throw error;
  }

  const isSamePassword = await bcrypt.compare(
    newPassword,
    user.password_hash
  );

  if (isSamePassword) {
    const error = new Error("New password must be different from old password");
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await user.update({
    password_hash: hashedPassword,
  });

  return true;
};

export const deleteUserAccountService = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error("User not found");
  }

  await user.destroy();

  return {
    message: "Account deactivated successfully",
  };
};
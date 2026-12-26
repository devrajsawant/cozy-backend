import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User, Role } from "../../database/models/index.js";

const SALT_ROUNDS = 12;

// Common login logic
const loginService = async (credentials, expectedRole) => {
  const { email, password } = credentials;

  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({
    where: { email: email.trim().toLowerCase() },
    include: [{ model: Role, as: "role" }],
  });

  if (!user || user.role?.name !== expectedRole) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Customers can log in before email verification.
  if (
    user.status === "blocked" ||
    (expectedRole !== "customer" && user.status !== "active")
  ) {
    const error = new Error("Your account is not active");
    error.statusCode = 403;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error("JWT secret is not configured");
  }

  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role.name,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    },
  );

  await user.update({ last_login_at: new Date() });

  return {
    token,
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role.name,
      status: user.status,
      email_verified: Boolean(user.email_verified_at),
    },
  };
};

// Customer registration
export const customerRegisterService = async (data) => {
  const { first_name, last_name, email, phone, password } = data;

  // Validate required fields
  if (!first_name || !email || !password) {
    const error = new Error("First name, email and password are required");
    error.statusCode = 400;
    throw error;
  }

  if (password.length < 8) {
    const error = new Error("Password must be at least 8 characters");
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Check duplicate email
  const existingEmail = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (existingEmail) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // Check duplicate phone if provided
  if (phone) {
    const existingPhone = await User.findOne({
      where: { phone: phone.trim() },
    });

    if (existingPhone) {
      const error = new Error("Phone number is already registered");
      error.statusCode = 409;
      throw error;
    }
  }

  // Find customer role
  const customerRole = await Role.findOne({
    where: { name: "customer" },
  });

  if (!customerRole) {
    throw new Error("Customer role not found in database");
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Create customer
  const user = await User.create({
    first_name: first_name.trim(),
    last_name: last_name?.trim() || null,
    email: normalizedEmail,
    phone: phone?.trim() || null,
    password_hash: passwordHash,
    role_id: customerRole.id,
    status: "pending_verification",
  });

  return {
    id: user.id,
    first_name: user.first_name,
    email: user.email,
    status: user.status,
    email_verified: false,
  };
};

export const createAdminService = async (adminData) => {
  const { first_name, last_name, email, password } = adminData;

  if (!first_name || !last_name || !email || !password) {
    const error = new Error("All fields are required");
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const adminRole = await Role.findOne({
    where: { name: "admin" },
  });

  if (!adminRole) {
    throw new Error("Admin role not found");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await User.create({
    first_name: first_name.trim(),
    last_name: last_name.trim(),
    email: normalizedEmail,
    password_hash: passwordHash,
    role_id: adminRole.id,
    status: "active",
    email_verified_at: null,
  });

  return {
    id: admin.id,
    first_name: admin.first_name,
    last_name: admin.last_name,
    email: admin.email,
    role: "admin",
    status: admin.status,
  };
};

// Login services
export const customerLoginService = (credentials) =>
  loginService(credentials, "customer");

export const adminLoginService = (credentials) =>
  loginService(credentials, "admin");

export const superAdminLoginService = (credentials) =>
  loginService(credentials, "super_admin");

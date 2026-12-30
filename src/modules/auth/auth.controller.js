import {
  adminLoginService,
  superAdminLoginService,
  customerRegisterService,
  customerLoginService,
  createAdminService,
  refreshTokenService,
  logoutService
} from "./auth.service.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/auth/v1",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const adminLogin = async (req, res) => {
  try {
    const result = await adminLoginService(req.body);

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const superAdminLogin = async (req, res) => {
  try {
    const result = await superAdminLoginService(req.body);

    return res.status(200).json({
      success: true,
      message: "Super admin login successful",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const customerRegister = async (req, res) => {
  try {
    const result = await customerRegisterService(req.body);

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const customerLogin = async (req, res) => {
  try {
    const result = await customerLoginService(req.body);

    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Customer login successful",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "User authenticated successfully",
    data: {
      id: req.user.id,
      first_name: req.user.first_name,
      last_name: req.user.last_name,
      email: req.user.email,
      role: req.user.role.name,
      status: req.user.status,
      email_verified: Boolean(req.user.email_verified_at),
    },
  });
};

export const createAdmin = async (req, res, next) => {
  try {
    const admin = await createAdminService(req.body);

    return res.status(201).json({
      success: true,
      message: "Admin account created successfully",
      data: admin,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshTokens = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    const result = await refreshTokenService(refreshToken);

    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    res.clearCookie("refreshToken", {
      ...refreshCookieOptions,
      maxAge: undefined,
    });

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    await logoutService(refreshToken);

    res.clearCookie("refreshToken", {
      ...refreshCookieOptions,
      maxAge: undefined,
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
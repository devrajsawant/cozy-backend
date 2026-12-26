import {
  adminLoginService,
  superAdminLoginService,
  customerRegisterService,
  customerLoginService,
  createAdminService,
} from "./auth.service.js";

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

    return res.status(200).json({
      success: true,
      message: "Customer login successful",
      data: result,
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

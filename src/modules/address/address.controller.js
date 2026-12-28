
import {
  getAddressesService,
  getAddressByIdService,
  createAddressService,
  updateAddressService,
  setDefaultAddressService,
  deleteAddressService,
} from "./address.service.js";

// Get all addresses
export const getAddresses = async (req, res) => {
  try {
    const addresses = await getAddressesService(req.user.id);

    return res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get address by ID
export const getAddressById = async (req, res) => {
  try {
    const address = await getAddressByIdService(
      req.user.id,
      req.params.addressId
    );

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Create address
export const createAddress = async (req, res) => {
  try {
    const address = await createAddressService(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Address created successfully.",
      data: address,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update address
export const updateAddress = async (req, res) => {
  try {
    const address = await updateAddressService(
      req.user.id,
      req.params.addressId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      data: address,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Set default address
export const setDefaultAddress = async (req, res) => {
  try {
    const address = await setDefaultAddressService(
      req.user.id,
      req.params.addressId
    );

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully.",
      data: address,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete address
export const deleteAddress = async (req, res) => {
  try {
    const result = await deleteAddressService(
      req.user.id,
      req.params.addressId
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

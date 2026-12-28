
import Address from "../../database/models/address.js"
import sequelize from "../../config/db.js";

// Get all addresses
export const getAddressesService = async (userId) => {
  return await Address.findAll({
    where: { userId },
    order: [
      ["isDefault", "DESC"],
      ["createdAt", "DESC"],
    ],
  });
};

// Get address by ID
export const getAddressByIdService = async (userId, addressId) => {
  const address = await Address.findOne({
    where: {
      id: addressId,
      userId,
    },
  });

  if (!address) {
    throw new Error("Address not found.");
  }

  return address;
};

// Create address
export const createAddressService = async (userId, data) => {
  return await sequelize.transaction(async (transaction) => {
    const existingAddresses = await Address.findAll({
      where: { userId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const shouldBeDefault =
      data.isDefault === true || existingAddresses.length === 0;

    if (shouldBeDefault) {
      await Address.update(
        { isDefault: false },
        {
          where: { userId },
          transaction,
        }
      );
    }

    const address = await Address.create(
      {
        ...data,
        userId,
        isDefault: shouldBeDefault,
      },
      { transaction }
    );

    return address;
  });
};

// Update address
export const updateAddressService = async (
  userId,
  addressId,
  data
) => {
  return await sequelize.transaction(async (transaction) => {
    const address = await Address.findOne({
      where: {
        id: addressId,
        userId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!address) {
      throw new Error("Address not found.");
    }

    const allowedFields = [
      "fullName",
      "phone",
      "addressLine1",
      "addressLine2",
      "landmark",
      "city",
      "state",
      "pincode",
      "addressType",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    await address.update(updateData, { transaction });

    return address;
  });
};

// Set default address
export const setDefaultAddressService = async (
  userId,
  addressId
) => {
  return await sequelize.transaction(async (transaction) => {
    const address = await Address.findOne({
      where: {
        id: addressId,
        userId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!address) {
      throw new Error("Address not found.");
    }

    await Address.update(
      { isDefault: false },
      {
        where: { userId },
        transaction,
      }
    );

    await address.update(
      { isDefault: true },
      { transaction }
    );

    return address;
  });
};

// Delete address
export const deleteAddressService = async (
  userId,
  addressId
) => {
  return await sequelize.transaction(async (transaction) => {
    const address = await Address.findOne({
      where: {
        id: addressId,
        userId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!address) {
      throw new Error("Address not found.");
    }

    const wasDefault = address.isDefault;

    await address.destroy({ transaction });

    if (wasDefault) {
      const nextAddress = await Address.findOne({
        where: { userId },
        order: [["createdAt", "DESC"]],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (nextAddress) {
        await nextAddress.update(
          { isDefault: true },
          { transaction }
        );
      }
    }

    return {
      message: "Address deleted successfully.",
    };
  });
};

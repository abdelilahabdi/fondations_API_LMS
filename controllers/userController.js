const User = require("../models/User");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const publicFields = "_id name email role status createdAt";

function validateUser(body, isCreation) {
  if (typeof body.name !== "string" || body.name.trim().length < 2) {
    return "Le nom doit contenir au moins 2 caractères.";
  }

  if (
    typeof body.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
  ) {
    return "Adresse email invalide.";
  }

  if (!["active", "suspended"].includes(body.status)) {
    return "Statut invalide.";
  }

  if (
    isCreation &&
    (typeof body.password !== "string" || body.password.length < 8)
  ) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }

  const allowedFields = isCreation
    ? ["name", "email", "password", "status"]
    : ["name", "email", "status"];

  const hasUnknownField = Object.keys(body).some(function (field) {
    return !allowedFields.includes(field);
  });

  if (hasUnknownField) {
    return "Un champ non autorisé a été envoyé.";
  }

  return "";
}

function handleUserError(error, res, next) {
  if (error.code === 11000) {
    return res.status(409).json({
      message: "Cette adresse email est déjà utilisée.",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: error.message,
    });
  }

  next(error);
}

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select(publicFields)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const body = req.body || {};
    const validationError = validateUser(body, true);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);

    const user = await User.create({
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      password: passwordHash,
      role: "learner",
      status: body.status,
    });

    const publicUser = await User.findById(user._id).select(publicFields);

    return res.status(201).json({
      message: "Apprenant créé.",
      data: publicUser,
    });
  } catch (error) {
    handleUserError(error, res, next);
  }
};

const updateUser = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ message: "Identifiant invalide." });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    if (user.role !== "learner") {
      return res.status(403).json({
        message: "Seuls les comptes apprenants sont modifiables ici.",
      });
    }

    const body = req.body || {};
    const validationError = validateUser(body, false);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    user.name = body.name.trim();
    user.email = body.email.trim().toLowerCase();
    user.status = body.status;

    await user.save();

    const publicUser = await User.findById(user._id).select(publicFields);

    return res.status(200).json({
      message: "Apprenant modifié.",
      data: publicUser,
    });
  } catch (error) {
    handleUserError(error, res, next);
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
};
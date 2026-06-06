const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../middleware/errorHandler');

/**
 * Générer un token JWT
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Inscription utilisateur
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const { nom, prenom, email, password, role } = req.body;

    const allowedRoles = ['utilisateur', 'psychologue', 'coach', 'animateur'];
    const safeRole = allowedRoles.includes(role) ? role : 'utilisateur';

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(createError('Email déjà utilisé.', 400));
    }

    // Créer l'utilisateur
    const user = await User.create({
      nom,
      prenom,
      email,
      password,
      role: safeRole,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Inscription réussie.',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Connexion utilisateur
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError('Email et mot de passe requis.', 400));
    }

    // Récupérer l'utilisateur avec le password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(createError('Email ou mot de passe incorrect.', 401));
    }

    // Vérifier le mot de passe
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(createError('Email ou mot de passe incorrect.', 401));
    }

    if (!user.isActive) {
      return next(createError('Compte désactivé. Contactez l\'administrateur.', 403));
    }

    const token = generateToken(user._id);

    // Retirer le password de la réponse
    user.password = undefined;

    res.status(200).json({
      success: true,
      message: 'Connexion réussie.',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Récupérer le profil de l'utilisateur connecté
 * @access  Private
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/profile
 * @desc    Mettre à jour le profil utilisateur
 * @access  Private
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'nom',
      'prenom',
      'age',
      'sexe',
      'statut_civil',
      'situation_pro',
      'infos_sociales',
      'antecedents',
      'localisation',
    ];

    const updates = {};
    Object.keys(req.body).forEach((key) => {
      if (allowedFields.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profil mis à jour.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/admission
 * @desc    Compléter le formulaire d'admission
 * @access  Private
 */
exports.completeAdmission = async (req, res, next) => {
  try {
    const {
      age,
      sexe,
      statut_civil,
      situation_pro,
      infos_sociales,
      antecedents,
      localisation,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        age,
        sexe,
        statut_civil,
        situation_pro,
        infos_sociales,
        antecedents,
        localisation,
        admissionComplete: true,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Formulaire d\'admission complété.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

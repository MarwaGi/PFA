const Specialiste = require('../models/Specialiste');
const User = require('../models/User');
const { createError } = require('../middleware/errorHandler');

/**
 * @route   POST /api/specialistes/profil
 * @desc    Créer ou mettre à jour le profil spécialiste
 * @access  Private (psychologue, coach, animateur)
 */
exports.createOrUpdateProfil = async (req, res, next) => {
  try {
    const {
      type,
      specialite,
      biographie,
      localisation,
      disponibilites,
      tarif,
      diplomes,
      langues,
    } = req.body;

    const data = {
      userId: req.user._id,
      type: type || req.user.role,
      specialite,
      biographie,
      localisation,
      disponibilites,
      tarif,
      diplomes,
      langues,
    };

    const specialiste = await Specialiste.findOneAndUpdate(
      { userId: req.user._id },
      data,
      { new: true, upsert: true, runValidators: true }
    ).populate('userId', 'nom prenom email');

    res.status(200).json({
      success: true,
      message: 'Profil spécialiste enregistré. En attente de validation admin.',
      specialiste,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/specialistes
 * @desc    Lister tous les spécialistes validés (avec filtres)
 * @access  Public
 */
exports.getSpecialistes = async (req, res, next) => {
  try {
    const { type, specialite, page = 1, limit = 10 } = req.query;

    const filter = { valide_admin: true };
    if (type) filter.type = type;
    if (specialite) filter.specialite = new RegExp(specialite, 'i');

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [specialistes, total] = await Promise.all([
      Specialiste.find(filter)
        .populate('userId', 'nom prenom email')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ note: -1 }),
      Specialiste.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      specialistes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/specialistes/proches
 * @desc    Trouver les spécialistes proches par géolocalisation
 * @access  Public
 */
exports.getSpecialistesProches = async (req, res, next) => {
  try {
    const { lng, lat, rayon = 20000, type } = req.query; // rayon en mètres (défaut 20km)

    if (!lng || !lat) {
      return next(createError('Longitude et latitude requises.', 400));
    }

    const filter = {
      valide_admin: true,
      localisation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(rayon),
        },
      },
    };

    if (type) filter.type = type;

    const specialistes = await Specialiste.find(filter)
      .populate('userId', 'nom prenom email')
      .limit(20);

    res.status(200).json({
      success: true,
      count: specialistes.length,
      specialistes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/specialistes/:id
 * @desc    Récupérer le profil complet d'un spécialiste
 * @access  Public
 */
exports.getSpecialiste = async (req, res, next) => {
  try {
    const specialiste = await Specialiste.findById(req.params.id).populate(
      'userId',
      'nom prenom email'
    );

    if (!specialiste) {
      return next(createError('Spécialiste introuvable.', 404));
    }

    if (!specialiste.valide_admin) {
      return next(createError('Profil non encore validé.', 403));
    }

    res.status(200).json({
      success: true,
      specialiste,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/specialistes/mon-profil
 * @desc    Récupérer son propre profil spécialiste
 * @access  Private (spécialiste)
 */
exports.getMonProfil = async (req, res, next) => {
  try {
    const specialiste = await Specialiste.findOne({
      userId: req.user._id,
    }).populate('userId', 'nom prenom email');

    if (!specialiste) {
      return next(createError('Profil spécialiste non trouvé.', 404));
    }

    res.status(200).json({
      success: true,
      specialiste,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/specialistes/disponibilites
 * @desc    Mettre à jour les disponibilités
 * @access  Private (spécialiste)
 */
exports.updateDisponibilites = async (req, res, next) => {
  try {
    const { disponibilites } = req.body;

    const specialiste = await Specialiste.findOneAndUpdate(
      { userId: req.user._id },
      { disponibilites },
      { new: true }
    );

    if (!specialiste) {
      return next(createError('Profil spécialiste introuvable.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Disponibilités mises à jour.',
      specialiste,
    });
  } catch (error) {
    next(error);
  }
};

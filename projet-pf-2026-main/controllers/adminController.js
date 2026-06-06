const User = require('../models/User');
const Specialiste = require('../models/Specialiste');
const SessionChat = require('../models/SessionChat');
const Rdv = require('../models/Rdv');
const Groupe = require('../models/Groupe');
const { createError } = require('../middleware/errorHandler');

/**
 * @route   GET /api/admin/stats
 * @desc    Statistiques globales de la plateforme
 * @access  Private (admin)
 */
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalSpecialistes,
      totalSessions,
      totalRdv,
      totalGroupes,
      scoreDistribution,
      orientationDistribution,
      rdvStatusDistribution,
    ] = await Promise.all([
      User.countDocuments({ role: 'utilisateur' }),
      Specialiste.countDocuments({ valide_admin: true }),
      SessionChat.countDocuments(),
      Rdv.countDocuments(),
      Groupe.countDocuments({ actif: true }),
      // Distribution des scores de risque
      SessionChat.aggregate([
        { $group: { _id: '$score_risque', count: { $sum: 1 } } },
      ]),
      // Distribution des orientations
      SessionChat.aggregate([
        { $group: { _id: '$orientation', count: { $sum: 1 } } },
      ]),
      // Distribution des statuts RDV
      Rdv.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalSpecialistes,
        totalSessions,
        totalRdv,
        totalGroupes,
        scoreDistribution,
        orientationDistribution,
        rdvStatusDistribution,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/specialistes/en-attente
 * @desc    Lister les spécialistes en attente de validation
 * @access  Private (admin)
 */
exports.getSpecialistesEnAttente = async (req, res, next) => {
  try {
    const specialistes = await Specialiste.find({ valide_admin: false })
      .populate('userId', 'nom prenom email createdAt')
      .sort({ createdAt: -1 });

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
 * @route   PUT /api/admin/specialistes/:id/valider
 * @desc    Valider un profil spécialiste
 * @access  Private (admin)
 */
exports.validerSpecialiste = async (req, res, next) => {
  try {
    const specialiste = await Specialiste.findByIdAndUpdate(
      req.params.id,
      { valide_admin: true },
      { new: true }
    ).populate('userId', 'nom prenom email');

    if (!specialiste) {
      return next(createError('Spécialiste introuvable.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Profil spécialiste validé.',
      specialiste,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/specialistes/:id/suspendre
 * @desc    Suspendre un profil spécialiste
 * @access  Private (admin)
 */
exports.suspendreProfil = async (req, res, next) => {
  try {
    const specialiste = await Specialiste.findByIdAndUpdate(
      req.params.id,
      { valide_admin: false },
      { new: true }
    ).populate('userId', 'nom prenom email');

    if (!specialiste) {
      return next(createError('Spécialiste introuvable.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Profil spécialiste suspendu.',
      specialiste,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/users
 * @desc    Lister tous les utilisateurs
 * @access  Private (admin)
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/users/:id/toggle
 * @desc    Activer / désactiver un compte utilisateur
 * @access  Private (admin)
 */
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(createError('Utilisateur introuvable.', 404));
    }

    // Empêcher de désactiver un admin
    if (user.role === 'admin') {
      return next(createError('Impossible de désactiver un compte admin.', 403));
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Compte ${user.isActive ? 'activé' : 'désactivé'}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/sos-events
 * @desc    Récupérer tous les événements SOS
 * @access  Private (admin)
 */
/**
 * @route   GET /api/admin/groupes
 * @desc    Lister tous les groupes de support (admin)
 * @access  Private (admin)
 */
exports.getGroupes = async (req, res, next) => {
  try {
    const groupes = await Groupe.find()
      .populate('animateurId', 'nom prenom email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: groupes.length,
      groupes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/admin/groupes/:id/toggle
 * @desc    Activer / désactiver un groupe
 * @access  Private (admin)
 */
exports.toggleGroupe = async (req, res, next) => {
  try {
    const groupe = await Groupe.findById(req.params.id);

    if (!groupe) {
      return next(createError('Groupe introuvable.', 404));
    }

    groupe.actif = !groupe.actif;
    await groupe.save();

    res.status(200).json({
      success: true,
      message: `Groupe ${groupe.actif ? 'activé' : 'désactivé'}.`,
      groupe,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSosEvents = async (req, res, next) => {
  try {
    const sosSessions = await SessionChat.find({
      score_risque: 'CRITICAL',
    })
      .populate('userId', 'nom prenom email')
      .select('userId score_risque etat_detecte resume_llm createdAt')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: sosSessions.length,
      sosSessions,
    });
  } catch (error) {
    next(error);
  }
};

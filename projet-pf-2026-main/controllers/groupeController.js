const Groupe = require('../models/Groupe');
const { createError } = require('../middleware/errorHandler');

/**
 * @route   POST /api/groupes
 * @desc    Créer un groupe de support
 * @access  Private (animateur, admin)
 */
exports.createGroupe = async (req, res, next) => {
  try {
    const { titre, description, theme, capacite_max, sessions, photo_url } = req.body;

    const groupe = await Groupe.create({
      titre,
      description,
      theme,
      animateurId: req.user._id,
      capacite_max: capacite_max || 20,
      sessions,
      photo_url,
    });

    res.status(201).json({
      success: true,
      message: 'Groupe créé.',
      groupe,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/groupes
 * @desc    Lister tous les groupes actifs
 * @access  Public
 */
exports.getGroupes = async (req, res, next) => {
  try {
    const { theme } = req.query;
    const filter = { actif: true };
    if (theme) filter.theme = theme;

    const groupes = await Groupe.find(filter)
      .populate('animateurId', 'nom prenom')
      .select('-messages') // ne pas charger tous les messages dans la liste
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
 * @route   GET /api/groupes/:id
 * @desc    Récupérer un groupe avec ses messages
 * @access  Private (membre du groupe)
 */
exports.getGroupe = async (req, res, next) => {
  try {
    const groupe = await Groupe.findById(req.params.id)
      .populate('animateurId', 'nom prenom')
      .populate('membres', 'nom prenom')
      .populate('messages.userId', 'nom prenom');

    if (!groupe) {
      return next(createError('Groupe introuvable.', 404));
    }

    // Vérifier que l'utilisateur est membre ou animateur
    const isMembre = groupe.membres.some(
      (m) => m._id.toString() === req.user._id.toString()
    );
    const isAnimateur =
      groupe.animateurId._id.toString() === req.user._id.toString();

    if (!isMembre && !isAnimateur && req.user.role !== 'admin') {
      return next(createError('Vous devez rejoindre ce groupe pour voir les messages.', 403));
    }

    // Filtrer les messages supprimés
    groupe.messages = groupe.messages.filter((m) => !m.supprime);

    res.status(200).json({
      success: true,
      groupe,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/groupes/:id/rejoindre
 * @desc    Rejoindre un groupe de support
 * @access  Private (utilisateur)
 */
exports.rejoindreGroupe = async (req, res, next) => {
  try {
    const groupe = await Groupe.findById(req.params.id);

    if (!groupe) {
      return next(createError('Groupe introuvable.', 404));
    }

    if (!groupe.actif) {
      return next(createError('Ce groupe n\'est plus actif.', 400));
    }

    // Vérifier si déjà membre
    if (groupe.membres.includes(req.user._id)) {
      return next(createError('Vous êtes déjà membre de ce groupe.', 400));
    }

    // Vérifier la capacité
    if (groupe.membres.length >= groupe.capacite_max) {
      return next(createError('Ce groupe est complet.', 400));
    }

    groupe.membres.push(req.user._id);
    await groupe.save();

    res.status(200).json({
      success: true,
      message: 'Vous avez rejoint le groupe.',
      groupe_id: groupe._id,
      titre: groupe.titre,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/groupes/:id/quitter
 * @desc    Quitter un groupe
 * @access  Private
 */
exports.quitterGroupe = async (req, res, next) => {
  try {
    const groupe = await Groupe.findById(req.params.id);

    if (!groupe) {
      return next(createError('Groupe introuvable.', 404));
    }

    groupe.membres = groupe.membres.filter(
      (m) => m.toString() !== req.user._id.toString()
    );
    await groupe.save();

    res.status(200).json({
      success: true,
      message: 'Vous avez quitté le groupe.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/groupes/:id/messages
 * @desc    Envoyer un message dans un groupe
 * @access  Private (membre)
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const { contenu } = req.body;

    if (!contenu || !contenu.trim()) {
      return next(createError('Le message ne peut pas être vide.', 400));
    }

    const groupe = await Groupe.findById(req.params.id);

    if (!groupe) {
      return next(createError('Groupe introuvable.', 404));
    }

    // Vérifier que l'utilisateur est membre ou animateur
    const isMembre = groupe.membres.some(
      (m) => m.toString() === req.user._id.toString()
    );
    const isAnimateur =
      groupe.animateurId.toString() === req.user._id.toString();

    if (!isMembre && !isAnimateur) {
      return next(createError('Rejoignez le groupe pour envoyer des messages.', 403));
    }

    groupe.messages.push({
      userId: req.user._id,
      contenu: contenu.trim(),
    });

    await groupe.save();

    const newMessage = groupe.messages[groupe.messages.length - 1];

    res.status(201).json({
      success: true,
      message: newMessage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/groupes/:id/messages/:messageId
 * @desc    Supprimer un message (modération par animateur/admin)
 * @access  Private (animateur, admin)
 */
exports.deleteMessage = async (req, res, next) => {
  try {
    const groupe = await Groupe.findById(req.params.id);

    if (!groupe) {
      return next(createError('Groupe introuvable.', 404));
    }

    const isAnimateur =
      groupe.animateurId.toString() === req.user._id.toString();

    if (!isAnimateur && req.user.role !== 'admin') {
      return next(createError('Seul l\'animateur peut supprimer des messages.', 403));
    }

    const msg = groupe.messages.id(req.params.messageId);
    if (!msg) {
      return next(createError('Message introuvable.', 404));
    }

    msg.supprime = true;
    await groupe.save();

    res.status(200).json({
      success: true,
      message: 'Message supprimé.',
    });
  } catch (error) {
    next(error);
  }
};

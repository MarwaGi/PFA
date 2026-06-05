const Rdv = require('../models/Rdv');
const Specialiste = require('../models/Specialiste');
const SessionChat = require('../models/SessionChat');
const User = require('../models/User');
const { createError } = require('../middleware/errorHandler');

/**
 * @route   POST /api/rdv
 * @desc    Prendre un rendez-vous avec un spécialiste
 * @access  Private (utilisateur)
 */
exports.createRdv = async (req, res, next) => {
  try {
    const { specialisteId, date_rdv, type_consultation, motif } = req.body;

    // Vérifier que le spécialiste existe et est validé
    const specialiste = await Specialiste.findById(specialisteId);
    if (!specialiste || !specialiste.valide_admin) {
      return next(createError('Spécialiste introuvable ou non validé.', 404));
    }

    // Vérifier qu'il n'y a pas déjà un RDV à cette date
    const conflictRdv = await Rdv.findOne({
      specialisteId,
      date_rdv: new Date(date_rdv),
      status: { $in: ['EN_ATTENTE', 'CONFIRME'] },
    });

    if (conflictRdv) {
      return next(createError('Ce créneau est déjà réservé.', 409));
    }

    const rdv = await Rdv.create({
      userId: req.user._id,
      specialisteId,
      date_rdv,
      type_consultation: type_consultation || 'video',
      motif,
      logs: [{ action: 'CREATION', par: req.user._id }],
    });

    res.status(201).json({
      success: true,
      message: 'Rendez-vous créé. En attente de confirmation du spécialiste.',
      rdv,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/rdv/mes-rdv
 * @desc    Récupérer les RDV de l'utilisateur connecté
 * @access  Private
 */
exports.getMesRdv = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;

    const rdvs = await Rdv.find(filter)
      .populate({
        path: 'specialisteId',
        populate: { path: 'userId', select: 'nom prenom email' },
      })
      .sort({ date_rdv: 1 });

    res.status(200).json({
      success: true,
      count: rdvs.length,
      rdvs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/rdv/specialiste
 * @desc    Récupérer les RDV du spécialiste connecté
 * @access  Private (spécialiste)
 */
exports.getRdvSpecialiste = async (req, res, next) => {
  try {
    const specialiste = await Specialiste.findOne({ userId: req.user._id });
    if (!specialiste) {
      return next(createError('Profil spécialiste introuvable.', 404));
    }

    const { status } = req.query;
    const filter = { specialisteId: specialiste._id };
    if (status) filter.status = status;

    const rdvs = await Rdv.find(filter)
      .populate('userId', 'nom prenom email age sexe')
      .sort({ date_rdv: 1 });

    res.status(200).json({
      success: true,
      count: rdvs.length,
      rdvs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/rdv/:id/confirmer
 * @desc    Confirmer un RDV et transférer le dossier patient
 * @access  Private (spécialiste)
 */
exports.confirmerRdv = async (req, res, next) => {
  try {
    const rdv = await Rdv.findById(req.params.id);
    if (!rdv) {
      return next(createError('RDV introuvable.', 404));
    }

    // Vérifier que c'est bien le spécialiste concerné
    const specialiste = await Specialiste.findOne({ userId: req.user._id });
    if (!specialiste || rdv.specialisteId.toString() !== specialiste._id.toString()) {
      return next(createError('Accès non autorisé.', 403));
    }

    if (rdv.status !== 'EN_ATTENTE') {
      return next(createError('Ce RDV ne peut plus être confirmé.', 400));
    }

    // Récupérer le dossier patient complet
    const patient = await User.findById(rdv.userId);
    const sessions = await SessionChat.find({ userId: rdv.userId })
      .select('score_risque etat_detecte resume_llm orientation createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const derniereSession = sessions[0];

    // Transférer le dossier
    rdv.status = 'CONFIRME';
    rdv.dossier_transfere = true;
    rdv.dossier = {
      profil_utilisateur: {
        nom: patient.nom,
        prenom: patient.prenom,
        age: patient.age,
        sexe: patient.sexe,
        statut_civil: patient.statut_civil,
        situation_pro: patient.situation_pro,
        infos_sociales: patient.infos_sociales,
        antecedents: patient.antecedents,
      },
      resume_llm: derniereSession?.resume_llm || '',
      score_risque: derniereSession?.score_risque || '',
      etat_detecte: derniereSession?.etat_detecte || '',
      historique_sessions: sessions,
    };

    rdv.logs.push({ action: 'CONFIRMATION', par: req.user._id });
    await rdv.save();

    res.status(200).json({
      success: true,
      message: 'RDV confirmé. Dossier patient transféré.',
      rdv,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/rdv/:id/annuler
 * @desc    Annuler un RDV
 * @access  Private (utilisateur ou spécialiste)
 */
exports.annulerRdv = async (req, res, next) => {
  try {
    const rdv = await Rdv.findById(req.params.id);
    if (!rdv) {
      return next(createError('RDV introuvable.', 404));
    }

    // Vérifier les droits
    const isPatient = rdv.userId.toString() === req.user._id.toString();
    const specialiste = await Specialiste.findOne({ userId: req.user._id });
    const isSpecialiste =
      specialiste && rdv.specialisteId.toString() === specialiste._id.toString();

    if (!isPatient && !isSpecialiste && req.user.role !== 'admin') {
      return next(createError('Accès non autorisé.', 403));
    }

    if (['ANNULE', 'TERMINE'].includes(rdv.status)) {
      return next(createError('Ce RDV ne peut plus être annulé.', 400));
    }

    rdv.status = 'ANNULE';
    rdv.logs.push({ action: 'ANNULATION', par: req.user._id });
    await rdv.save();

    res.status(200).json({
      success: true,
      message: 'RDV annulé.',
      rdv,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/rdv/:id/dossier
 * @desc    Accéder au dossier patient (spécialiste uniquement, après confirmation)
 * @access  Private (spécialiste)
 */
exports.getDossierPatient = async (req, res, next) => {
  try {
    const rdv = await Rdv.findById(req.params.id);
    if (!rdv) {
      return next(createError('RDV introuvable.', 404));
    }

    const specialiste = await Specialiste.findOne({ userId: req.user._id });
    if (!specialiste || rdv.specialisteId.toString() !== specialiste._id.toString()) {
      return next(createError('Accès non autorisé.', 403));
    }

    if (!rdv.dossier_transfere) {
      return next(createError('Dossier non encore transféré. Confirmez le RDV d\'abord.', 403));
    }

    res.status(200).json({
      success: true,
      dossier: rdv.dossier,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/rdv/:id/notes
 * @desc    Ajouter des notes de consultation (spécialiste)
 * @access  Private (spécialiste)
 */
exports.addNotes = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const rdv = await Rdv.findById(req.params.id);

    if (!rdv) {
      return next(createError('RDV introuvable.', 404));
    }

    const specialiste = await Specialiste.findOne({ userId: req.user._id });
    if (!specialiste || rdv.specialisteId.toString() !== specialiste._id.toString()) {
      return next(createError('Accès non autorisé.', 403));
    }

    rdv.notes_specialiste = notes;
    rdv.status = 'TERMINE';
    rdv.logs.push({ action: 'NOTES_AJOUTEES', par: req.user._id });
    await rdv.save();

    res.status(200).json({
      success: true,
      message: 'Notes enregistrées. RDV terminé.',
      rdv,
    });
  } catch (error) {
    next(error);
  }
};

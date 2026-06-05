const axios = require('axios');
const SessionChat = require('../models/SessionChat');
const User = require('../models/User');
const { createError } = require('../middleware/errorHandler');

// Mots-clés déclenchant le protocole SOS
const SOS_KEYWORDS = [
  'suicide', 'suicidaire', 'me tuer', 'mourir', 'fin de vie',
  'plus envie de vivre', 'mettre fin', 'me supprimer', 'me faire du mal',
  'crise aiguë', 'urgence', 'danger immédiat',
];

/**
 * Construire le system prompt psychologique personnalisé
 */
const buildSystemPrompt = (user) => {
  return `Tu es Ahna, un assistant psychologique bienveillant et empathique de la plateforme "Ahna Maak" (احنا معاك - "Nous sommes avec toi").

PROFIL DE L'UTILISATEUR :
- Nom : ${user.prenom} ${user.nom}
- Âge : ${user.age || 'non renseigné'}
- Sexe : ${user.sexe || 'non renseigné'}
- Statut civil : ${user.statut_civil || 'non renseigné'}
- Situation professionnelle : ${user.situation_pro || 'non renseignée'}
- Contexte social : ${user.infos_sociales || 'non renseigné'}
- Antécédents : ${user.antecedents || 'aucun antécédent renseigné'}

INSTRUCTIONS :
1. Réponds toujours en arabe dialectal tunisien ou en français selon la langue de l'utilisateur.
2. Sois empathique, chaleureux et non-jugeant.
3. Analyse progressivement l'état psychologique de l'utilisateur sur plusieurs échanges.
4. Après chaque message, retourne OBLIGATOIREMENT un objet JSON structuré.
5. Ne pose pas plusieurs questions à la fois. Une seule question par réponse.
6. Si tu détectes des signes de crise (idées suicidaires, danger immédiat), active le niveau CRITICAL.

FORMAT DE RÉPONSE OBLIGATOIRE (JSON uniquement) :
{
  "reponse": "Ta réponse empathique à l'utilisateur",
  "etat_detecte": "normal|anxiete|depression|stress|burn-out|isolement|crise|inconnu",
  "score_risque": "LOW|MEDIUM|HIGH|CRITICAL",
  "type_orientation": "conseils|psychologue|coach|groupe|SOS|en_cours",
  "resume": "Résumé court de l'état psychologique actuel",
  "plan_bienetre": "Plan bien-être 7 jours si score LOW (sinon chaîne vide)"
}

NIVEAUX D'ORIENTATION :
- LOW : Conseils personnalisés + plan bien-être 7 jours
- MEDIUM : Recommandation psychologue ou coach de vie
- HIGH : Orientation groupe de support + spécialiste
- CRITICAL : Protocole SOS — alerte immédiate + numéro crise Tunisie 71 28 28 28`;
};

/**
 * Appel à l'API OpenAI
 */
const callOpenAI = async (messages) => {
  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 1000,
      response_format: { type: 'json_object' },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );
  return response.data.choices[0].message.content;
};

/**
 * Détecter les mots-clés SOS dans le message
 */
const detectSOS = (message) => {
  const lowerMsg = message.toLowerCase();
  return SOS_KEYWORDS.some((keyword) => lowerMsg.includes(keyword));
};

/**
 * @route   POST /api/chat/session
 * @desc    Créer une nouvelle session de chat
 * @access  Private (utilisateur)
 */
exports.createSession = async (req, res, next) => {
  try {
    const session = await SessionChat.create({
      userId: req.user._id,
      messages: [],
    });

    res.status(201).json({
      success: true,
      message: 'Session créée.',
      session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/chat/message
 * @desc    Envoyer un message au chatbot LLM
 * @access  Private (utilisateur)
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return next(createError('sessionId et message sont requis.', 400));
    }

    // Récupérer la session
    const session = await SessionChat.findOne({
      _id: sessionId,
      userId: req.user._id,
    });

    if (!session) {
      return next(createError('Session introuvable.', 404));
    }

    // Récupérer le profil complet de l'utilisateur
    const user = await User.findById(req.user._id);

    // Vérification SOS immédiate côté serveur
    const isSOS = detectSOS(message);

    // Construire l'historique glissant (10 derniers messages)
    const recentMessages = session.messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.contenu,
    }));

    // Construire les messages pour le LLM
    const llmMessages = [
      { role: 'system', content: buildSystemPrompt(user) },
      ...recentMessages,
      { role: 'user', content: message },
    ];

    // Appel LLM
    let llmResponseRaw;
    try {
      llmResponseRaw = await callOpenAI(llmMessages);
    } catch (llmError) {
      console.error('Erreur LLM :', llmError.message);
      return next(createError('Service IA temporairement indisponible.', 503));
    }

    // Parser la réponse JSON du LLM
    let llmData;
    try {
      llmData = JSON.parse(llmResponseRaw);
    } catch {
      llmData = {
        reponse: llmResponseRaw,
        etat_detecte: 'inconnu',
        score_risque: isSOS ? 'CRITICAL' : 'LOW',
        type_orientation: isSOS ? 'SOS' : 'en_cours',
        resume: '',
        plan_bienetre: '',
      };
    }

    // Forcer CRITICAL si SOS détecté côté serveur
    if (isSOS) {
      llmData.score_risque = 'CRITICAL';
      llmData.type_orientation = 'SOS';
    }

    // Sauvegarder le message utilisateur et la réponse IA
    session.messages.push({ role: 'user', contenu: message });
    session.messages.push({ role: 'assistant', contenu: llmData.reponse });

    // Mettre à jour les métadonnées de la session
    session.score_risque = llmData.score_risque || session.score_risque;
    session.etat_detecte = llmData.etat_detecte || session.etat_detecte;
    session.resume_llm = llmData.resume || session.resume_llm;
    session.orientation = llmData.type_orientation || session.orientation;
    if (llmData.plan_bienetre) {
      session.plan_bienetre = llmData.plan_bienetre;
    }

    await session.save();

    res.status(200).json({
      success: true,
      reponse: llmData.reponse,
      etat_detecte: llmData.etat_detecte,
      score_risque: llmData.score_risque,
      type_orientation: llmData.type_orientation,
      resume: llmData.resume,
      plan_bienetre: llmData.plan_bienetre || '',
      sos: llmData.score_risque === 'CRITICAL',
      numero_crise: llmData.score_risque === 'CRITICAL' ? '71 28 28 28' : null,
      sessionId: session._id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/sessions
 * @desc    Récupérer toutes les sessions de l'utilisateur connecté
 * @access  Private
 */
exports.getMySessions = async (req, res, next) => {
  try {
    const sessions = await SessionChat.find({ userId: req.user._id })
      .select('-messages') // exclure les messages pour la liste
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/sessions/:id
 * @desc    Récupérer une session complète avec messages
 * @access  Private
 */
exports.getSession = async (req, res, next) => {
  try {
    const session = await SessionChat.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!session) {
      return next(createError('Session introuvable.', 404));
    }

    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/historique
 * @desc    Récupérer l'historique des scores pour la courbe d'évolution
 * @access  Private
 */
exports.getHistorique = async (req, res, next) => {
  try {
    const sessions = await SessionChat.find({ userId: req.user._id })
      .select('score_risque etat_detecte orientation createdAt')
      .sort({ createdAt: 1 });

    // Mapper les scores pour Chart.js
    const scoreMap = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
    const historique = sessions.map((s) => ({
      date: s.createdAt,
      score_risque: s.score_risque,
      score_numerique: scoreMap[s.score_risque] || 0,
      etat_detecte: s.etat_detecte,
      orientation: s.orientation,
    }));

    res.status(200).json({
      success: true,
      historique,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/chat/questionnaire
 * @desc    Soumettre les scores PHQ-9 / GAD-7
 * @access  Private
 */
exports.submitQuestionnaire = async (req, res, next) => {
  try {
    const { sessionId, phq9_score, gad7_score } = req.body;

    const session = await SessionChat.findOneAndUpdate(
      { _id: sessionId, userId: req.user._id },
      { phq9_score, gad7_score },
      { new: true }
    );

    if (!session) {
      return next(createError('Session introuvable.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Scores questionnaires enregistrés.',
      session,
    });
  } catch (error) {
    next(error);
  }
};

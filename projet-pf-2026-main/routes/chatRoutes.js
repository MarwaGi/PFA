const express = require('express');
const router = express.Router();
const {
  createSession,
  sendMessage,
  getMySessions,
  getSession,
  getHistorique,
  submitQuestionnaire,
} = require('../controllers/chatController');
const { protect, authorize } = require('../middleware/auth');

// Toutes les routes chat nécessitent une authentification
router.use(protect);

// POST /api/chat/session — créer une nouvelle session
router.post('/session', createSession);

// POST /api/chat/message — envoyer un message au chatbot
router.post('/message', sendMessage);

// GET /api/chat/sessions — lister ses sessions
router.get('/sessions', getMySessions);

// GET /api/chat/historique — courbe d'évolution des scores
router.get('/historique', getHistorique);

// GET /api/chat/sessions/:id — détail d'une session
router.get('/sessions/:id', getSession);

// POST /api/chat/questionnaire — soumettre PHQ-9 / GAD-7
router.post('/questionnaire', submitQuestionnaire);

module.exports = router;

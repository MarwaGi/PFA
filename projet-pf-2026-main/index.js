require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');

// Import des routes
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const specialisteRoutes = require('./routes/specialisteRoutes');
const rdvRoutes = require('./routes/rdvRoutes');
const groupeRoutes = require('./routes/groupeRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Connexion à MongoDB
connectDB();

// ─── Middlewares globaux ───────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4200',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/specialistes', specialisteRoutes);
app.use('/api/rdv', rdvRoutes);
app.use('/api/groupes', groupeRoutes);
app.use('/api/admin', adminRoutes);

// Route de santé
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ahna Maak API — Opérationnelle ✅',
    version: '2.0',
    timestamp: new Date().toISOString(),
  });
});

// Route 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} introuvable.`,
  });
});

// ─── Gestionnaire d'erreurs global ────────────────────────────────────────────
app.use(errorHandler);

// ─── Démarrage du serveur ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur Ahna Maak démarré sur le port ${PORT}`);
  console.log(`📡 Environnement : ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;

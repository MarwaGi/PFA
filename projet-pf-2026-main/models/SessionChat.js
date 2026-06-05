const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    contenu: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const sessionChatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    messages: [messageSchema],
    score_risque: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'LOW',
    },
    etat_detecte: {
      type: String,
      enum: ['normal', 'anxiete', 'depression', 'stress', 'burn-out', 'isolement', 'crise', 'inconnu'],
      default: 'inconnu',
    },
    resume_llm: {
      type: String,
      default: '',
    },
    orientation: {
      type: String,
      enum: ['conseils', 'psychologue', 'coach', 'groupe', 'SOS', 'en_cours'],
      default: 'en_cours',
    },
    // Plan bien-être 7 jours généré par le LLM (cas LOW)
    plan_bienetre: {
      type: String,
      default: '',
    },
    // Questionnaires cliniques
    phq9_score: {
      type: Number,
      min: 0,
      max: 27,
    },
    gad7_score: {
      type: Number,
      min: 0,
      max: 21,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour récupérer rapidement les sessions d'un utilisateur
sessionChatSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('SessionChat', sessionChatSchema);

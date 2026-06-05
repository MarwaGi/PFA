const mongoose = require('mongoose');

const rdvSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    specialisteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Specialiste',
      required: true,
    },
    date_rdv: {
      type: Date,
      required: [true, 'La date du rendez-vous est obligatoire'],
    },
    status: {
      type: String,
      enum: ['EN_ATTENTE', 'CONFIRME', 'ANNULE', 'TERMINE'],
      default: 'EN_ATTENTE',
    },
    // Dossier patient transféré après confirmation RDV
    dossier_transfere: {
      type: Boolean,
      default: false,
    },
    // Contenu du dossier transféré (snapshot au moment du transfert)
    dossier: {
      profil_utilisateur: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
      },
      resume_llm: {
        type: String,
        default: '',
      },
      score_risque: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', ''],
        default: '',
      },
      etat_detecte: {
        type: String,
        default: '',
      },
      historique_sessions: {
        type: mongoose.Schema.Types.Mixed,
        default: [],
      },
    },
    notes_specialiste: {
      type: String,
      default: '',
    },
    // Type de consultation
    type_consultation: {
      type: String,
      enum: ['chat', 'audio', 'video'],
      default: 'video',
    },
    // Motif de la demande
    motif: {
      type: String,
      trim: true,
    },
    // Log des actions sur ce RDV
    logs: [
      {
        action: String,
        par: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

rdvSchema.index({ userId: 1, status: 1 });
rdvSchema.index({ specialisteId: 1, date_rdv: 1 });

module.exports = mongoose.model('Rdv', rdvSchema);

const mongoose = require('mongoose');

const groupeMessageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    contenu: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    // Message supprimé par le modérateur
    supprime: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const groupeSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, 'Le titre du groupe est obligatoire'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    theme: {
      type: String,
      enum: ['anxiete', 'depression', 'burn-out', 'isolement', 'stress', 'deuil', 'autre'],
      required: true,
    },
    animateurId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    membres: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    messages: [groupeMessageSchema],
    actif: {
      type: Boolean,
      default: true,
    },
    // Capacité maximale du groupe
    capacite_max: {
      type: Number,
      default: 20,
    },
    // Sessions planifiées du groupe
    sessions: [
      {
        date: Date,
        duree_minutes: { type: Number, default: 60 },
        sujet: String,
      },
    ],
    photo_url: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

groupeSchema.index({ theme: 1, actif: 1 });

module.exports = mongoose.model('Groupe', groupeSchema);

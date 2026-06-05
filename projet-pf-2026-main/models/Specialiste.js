const mongoose = require('mongoose');

const disponibiliteSchema = new mongoose.Schema(
  {
    jour: {
      type: String,
      enum: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
      required: true,
    },
    heure_debut: {
      type: String, // format "HH:MM"
      required: true,
    },
    heure_fin: {
      type: String, // format "HH:MM"
      required: true,
    },
  },
  { _id: false }
);

const specialisteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    type: {
      type: String,
      enum: ['psychologue', 'coach', 'animateur'],
      required: true,
    },
    specialite: {
      type: String,
      required: [true, 'La spécialité est obligatoire'],
      trim: true,
    },
    biographie: {
      type: String,
      trim: true,
    },
    photo_url: {
      type: String,
      default: '',
    },
    localisation: {
      adresse: {
        type: String,
        trim: true,
      },
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },
    disponibilites: [disponibiliteSchema],
    tarif: {
      type: Number,
      min: 0,
      default: 0,
    },
    note: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    nombre_avis: {
      type: Number,
      default: 0,
    },
    valide_admin: {
      type: Boolean,
      default: false,
    },
    diplomes: [
      {
        titre: String,
        institution: String,
        annee: Number,
      },
    ],
    langues: {
      type: [String],
      default: ['arabe', 'français'],
    },
    // Spécialiste de garde pour les urgences SOS
    garde_sos: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index géospatial pour la recherche par proximité
specialisteSchema.index({ 'localisation': '2dsphere' });
specialisteSchema.index({ type: 1, valide_admin: 1 });

module.exports = mongoose.model('Specialiste', specialisteSchema);

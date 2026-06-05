const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est obligatoire'],
      trim: true,
    },
    prenom: {
      type: String,
      required: [true, 'Le prénom est obligatoire'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est obligatoire'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
      select: false, // ne pas retourner le password par défaut
    },
    age: {
      type: Number,
      min: [13, 'Âge minimum 13 ans'],
      max: [120, 'Âge invalide'],
    },
    sexe: {
      type: String,
      enum: ['homme', 'femme', 'autre'],
    },
    statut_civil: {
      type: String,
      enum: ['celibataire', 'marie', 'divorce', 'veuf'],
    },
    situation_pro: {
      type: String,
      enum: ['employe', 'chomeur', 'etudiant', 'retraite', 'autre'],
    },
    infos_sociales: {
      type: String,
      trim: true,
    },
    antecedents: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['utilisateur', 'psychologue', 'coach', 'animateur', 'admin'],
      default: 'utilisateur',
    },
    localisation: {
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
    isActive: {
      type: Boolean,
      default: true,
    },
    // Formulaire d'admission rempli ?
    admissionComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index géospatial pour la géolocalisation
userSchema.index({ localisation: '2dsphere' });

// Hash du mot de passe avant sauvegarde
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Supprimer le password de la réponse JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);

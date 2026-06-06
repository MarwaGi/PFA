/**
 * Script de seed - Ahna Maak
 * Lance avec : node seed.js
 * Crée les collections : users, specialistes, groupes
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User       = require('./models/User');
const Specialiste = require('./models/Specialiste');
const Groupe     = require('./models/Groupe');

// ─── Connexion ────────────────────────────────────────────────────────────────
async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB connecté');
}

// ─── Nettoyage ────────────────────────────────────────────────────────────────
async function clean() {
  await User.deleteMany({});
  await Specialiste.deleteMany({});
  await Groupe.deleteMany({});
  console.log('🧹 Collections nettoyées');
}

// ─── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
  // 1. USERS ──────────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password123', 12);

  const users = await User.insertMany([
    // Admin
    {
      nom: 'Admin',
      prenom: 'Super',
      email: 'admin@ahnamaak.com',
      password: passwordHash,
      role: 'admin',
      isActive: true,
      admissionComplete: true,
      age: 35,
      sexe: 'homme',
    },
    // Psychologue
    {
      nom: 'Ben Ali',
      prenom: 'Sonia',
      email: 'sonia.psycho@ahnamaak.com',
      password: passwordHash,
      role: 'psychologue',
      isActive: true,
      admissionComplete: true,
      age: 42,
      sexe: 'femme',
    },
    // Coach
    {
      nom: 'Trabelsi',
      prenom: 'Karim',
      email: 'karim.coach@ahnamaak.com',
      password: passwordHash,
      role: 'coach',
      isActive: true,
      admissionComplete: true,
      age: 38,
      sexe: 'homme',
    },
    // Animateur
    {
      nom: 'Mansouri',
      prenom: 'Leila',
      email: 'leila.anim@ahnamaak.com',
      password: passwordHash,
      role: 'animateur',
      isActive: true,
      admissionComplete: true,
      age: 30,
      sexe: 'femme',
    },
    // Utilisateurs normaux
    {
      nom: 'Gharbi',
      prenom: 'Ahmed',
      email: 'ahmed@test.com',
      password: passwordHash,
      role: 'utilisateur',
      isActive: true,
      admissionComplete: true,
      age: 25,
      sexe: 'homme',
      statut_civil: 'celibataire',
      situation_pro: 'etudiant',
    },
    {
      nom: 'Jebali',
      prenom: 'Mariem',
      email: 'mariem@test.com',
      password: passwordHash,
      role: 'utilisateur',
      isActive: true,
      admissionComplete: false,
      age: 28,
      sexe: 'femme',
      statut_civil: 'celibataire',
      situation_pro: 'employe',
    },
    // Compte de test rapide
    {
      nom: 'Test',
      prenom: 'User',
      email: 'test@test.com',
      password: passwordHash,
      role: 'utilisateur',
      isActive: true,
      admissionComplete: true,
      age: 22,
      sexe: 'homme',
    },
  ]);

  console.log(`👥 ${users.length} utilisateurs créés`);

  // Références utiles
  const psychoUser   = users.find(u => u.role === 'psychologue');
  const coachUser    = users.find(u => u.role === 'coach');
  const animUser     = users.find(u => u.role === 'animateur');

  // 2. SPECIALISTES ───────────────────────────────────────────────────────────
  const specialistes = await Specialiste.insertMany([
    {
      userId: psychoUser._id,
      type: 'psychologue',
      specialite: 'Thérapie cognitive et comportementale (TCC)',
      biographie: 'Psychologue clinicienne avec 15 ans d\'expérience. Spécialisée dans les troubles anxieux, la dépression et le burn-out. Approche bienveillante et centrée sur la personne.',
      photo_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
      tarif: 80,
      note: 4.8,
      nombre_avis: 47,
      valide_admin: true,
      garde_sos: true,
      langues: ['arabe', 'français', 'anglais'],
      diplomes: [
        { titre: 'Doctorat en Psychologie Clinique', institution: 'Université de Tunis', annee: 2008 },
      ],
      disponibilites: [
        { jour: 'lundi',    heure_debut: '09:00', heure_fin: '17:00' },
        { jour: 'mercredi', heure_debut: '09:00', heure_fin: '17:00' },
        { jour: 'vendredi', heure_debut: '09:00', heure_fin: '13:00' },
      ],
      localisation: {
        adresse: 'Av. de la Liberté, Tunis',
        type: 'Point',
        coordinates: [10.1815, 36.8065],
      },
    },
    {
      userId: coachUser._id,
      type: 'coach',
      specialite: 'Coaching de vie et gestion du stress',
      biographie: 'Coach certifié ICF. Accompagne les professionnels en reconversion et les personnes en quête de sens.',
      tarif: 60,
      note: 4.6,
      nombre_avis: 32,
      valide_admin: true,
      garde_sos: false,
      langues: ['arabe', 'français'],
      diplomes: [
        { titre: 'Certification ICF - Life Coach', institution: 'Institut de Coaching International', annee: 2015 },
      ],
      disponibilites: [
        { jour: 'mardi',   heure_debut: '10:00', heure_fin: '18:00' },
        { jour: 'jeudi',   heure_debut: '10:00', heure_fin: '18:00' },
        { jour: 'samedi',  heure_debut: '09:00', heure_fin: '13:00' },
      ],
      localisation: {
        adresse: 'Rue de Marseille, Tunis',
        type: 'Point',
        coordinates: [10.1700, 36.8100],
      },
    },
    {
      userId: animUser._id,
      type: 'animateur',
      specialite: 'Animation de groupes de soutien',
      biographie: 'Animatrice spécialisée dans la dynamique de groupe et l\'accompagnement collectif des personnes en isolement.',
      tarif: 0,
      note: 4.9,
      nombre_avis: 18,
      valide_admin: true,
      garde_sos: false,
      langues: ['arabe', 'français'],
      diplomes: [
        { titre: 'Master en Psychologie Sociale', institution: 'Université de Sfax', annee: 2018 },
      ],
      disponibilites: [
        { jour: 'lundi',    heure_debut: '14:00', heure_fin: '19:00' },
        { jour: 'jeudi',    heure_debut: '14:00', heure_fin: '19:00' },
      ],
      localisation: {
        adresse: 'Centre Culturel, Sfax',
        type: 'Point',
        coordinates: [10.7600, 34.7400],
      },
    },
  ]);

  console.log(`🩺 ${specialistes.length} spécialistes créés`);

  // 3. GROUPES ────────────────────────────────────────────────────────────────
  const groupes = await Groupe.insertMany([
    {
      titre: 'Vaincre l\'anxiété ensemble',
      description: 'Un espace bienveillant pour partager vos expériences avec l\'anxiété et découvrir des techniques de gestion.',
      theme: 'anxiete',
      animateurId: animUser._id,
      membres: [animUser._id, users.find(u => u.email === 'ahmed@test.com')._id],
      actif: true,
      capacite_max: 15,
      sessions: [
        { date: new Date('2026-06-10T18:00:00'), duree_minutes: 60, sujet: 'Présentation et règles du groupe' },
        { date: new Date('2026-06-17T18:00:00'), duree_minutes: 60, sujet: 'Techniques de respiration' },
      ],
    },
    {
      titre: 'Espace bien-être : burn-out',
      description: 'Groupe de soutien pour les personnes souffrant d\'épuisement professionnel.',
      theme: 'burn-out',
      animateurId: animUser._id,
      membres: [animUser._id],
      actif: true,
      capacite_max: 12,
      sessions: [
        { date: new Date('2026-06-12T17:00:00'), duree_minutes: 90, sujet: 'Reconnaitre les signes du burn-out' },
      ],
    },
    {
      titre: 'Sortir de l\'isolement',
      description: 'Un groupe pour rompre la solitude et tisser des liens dans un cadre sécurisé.',
      theme: 'isolement',
      animateurId: animUser._id,
      membres: [animUser._id],
      actif: true,
      capacite_max: 20,
      sessions: [],
    },
  ]);

  console.log(`👨‍👩‍👧‍👦 ${groupes.length} groupes créés`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  try {
    await connect();
    await clean();
    await seed();

    console.log('\n🎉 Base de données peuplée avec succès !\n');
    console.log('──────────────────────────────────────────');
    console.log('  Comptes disponibles (mot de passe : password123)');
    console.log('──────────────────────────────────────────');
    console.log('  👑 Admin       : admin@ahnamaak.com');
    console.log('  🧠 Psychologue : sonia.psycho@ahnamaak.com');
    console.log('  💪 Coach       : karim.coach@ahnamaak.com');
    console.log('  🎭 Animateur   : leila.anim@ahnamaak.com');
    console.log('  👤 Utilisateur : test@test.com');
    console.log('──────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur seed :', err.message);
    process.exit(1);
  }
}

main();

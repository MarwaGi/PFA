import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface Activite {
  id: string;
  titre: string;
  description: string;
  categorie: 'relaxation' | 'physique' | 'creativite' | 'social' | 'developpement';
  emoji: string;
  duree: string;
  niveau: 'Débutant' | 'Intermédiaire' | 'Tous niveaux';
  format: 'En ligne' | 'Présentiel' | 'Hybride';
  animateur: string;
  places: number;
  maxPlaces: number;
  date: string;
  couleur: string;
  photo: string;
  tags: string[];
}

export interface Evenement {
  id: string;
  titre: string;
  description: string;
  type: 'conference' | 'atelier' | 'meditation' | 'challenge' | 'journee';
  date: string;
  heure: string;
  lieu: string;
  animateur: string;
  places: number;
  maxPlaces: number;
  couleur: string;
  photo: string;
  gratuit: boolean;
}

export interface OrientationRow {
  situation: string;
  orientation: 'Psychologue' | 'Coach de vie';
  route: string;
  couleur: string;
}

@Injectable({ providedIn: 'root' })
export class BienetreService {
  readonly orientationGuide: OrientationRow[] = [
    { situation: 'Anxiété sévère', orientation: 'Psychologue', route: '/psychologues', couleur: '#6366f1' },
    { situation: 'Dépression', orientation: 'Psychologue', route: '/psychologues', couleur: '#6366f1' },
    { situation: 'Burn-out', orientation: 'Psychologue', route: '/psychologues', couleur: '#6366f1' },
    { situation: 'Motivation', orientation: 'Coach de vie', route: '/coaches', couleur: '#f59e0b' },
    { situation: 'Organisation', orientation: 'Coach de vie', route: '/coaches', couleur: '#f59e0b' },
    { situation: 'Carrière', orientation: 'Coach de vie', route: '/coaches', couleur: '#f59e0b' },
    { situation: 'Objectifs personnels', orientation: 'Coach de vie', route: '/coaches', couleur: '#f59e0b' },
  ];

  private activites: Activite[] = [
    { id: '1', titre: 'Méditation guidée du soir', description: 'Apaisez votre esprit avant le coucher avec une séance de 20 minutes guidée par une experte.', categorie: 'relaxation', emoji: '🧘', duree: '20 min', niveau: 'Débutant', format: 'En ligne', animateur: 'Dr. Amira Ben Salah', places: 18, maxPlaces: 30, date: '2026-06-10', couleur: '#23b7ad', photo: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', tags: ['Méditation', 'Sommeil'] },
    { id: '2', titre: 'Yoga doux anti-stress', description: 'Postures accessibles pour relâcher les tensions musculaires et calmer le système nerveux.', categorie: 'relaxation', emoji: '🧘', duree: '45 min', niveau: 'Tous niveaux', format: 'Hybride', animateur: 'Nadia Trabelsi', places: 12, maxPlaces: 20, date: '2026-06-12', couleur: '#0d9488', photo: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', tags: ['Yoga', 'Stress'] },
    { id: '3', titre: 'Respiration 4-7-8', description: 'Technique de respiration validée pour réduire l\'anxiété en quelques minutes.', categorie: 'relaxation', emoji: '🧘', duree: '15 min', niveau: 'Débutant', format: 'En ligne', animateur: 'Ahna IA + Coach', places: 50, maxPlaces: 100, date: '2026-06-08', couleur: '#14b8a6', photo: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=600&q=80', tags: ['Respiration', 'Anxiété'] },
    { id: '4', titre: 'Running collectif du dimanche', description: 'Course en groupe dans un cadre bienveillant, tous rythmes acceptés.', categorie: 'physique', emoji: '🏃', duree: '1h', niveau: 'Intermédiaire', format: 'Présentiel', animateur: 'Karim Jebali', places: 8, maxPlaces: 15, date: '2026-06-15', couleur: '#f97316', photo: 'https://images.unsplash.com/photo-1476480862126-209bfaa8eba5?auto=format&fit=crop&w=600&q=80', tags: ['Running', 'Groupe'] },
    { id: '5', titre: 'Marche en groupe — Lac de Tunis', description: 'Balade conviviale pour briser l\'isolement et profiter de la nature.', categorie: 'physique', emoji: '🏃', duree: '1h30', niveau: 'Tous niveaux', format: 'Présentiel', animateur: 'Sonia M\'rad', places: 14, maxPlaces: 25, date: '2026-06-14', couleur: '#ea580c', photo: 'https://images.unsplash.com/photo-1551632811-534633396474?auto=format&fit=crop&w=600&q=80', tags: ['Marche', 'Nature'] },
    { id: '6', titre: 'Art-thérapie expressive', description: 'Exprimez vos émotions par le dessin et la couleur, sans jugement.', categorie: 'creativite', emoji: '🎨', duree: '1h', niveau: 'Tous niveaux', format: 'Hybride', animateur: 'Leila Gharbi', places: 6, maxPlaces: 12, date: '2026-06-18', couleur: '#ec4899', photo: 'https://images.unsplash.com/photo-1460661419341-7d8a4a4b8b8b?auto=format&fit=crop&w=600&q=80', tags: ['Art', 'Émotions'] },
    { id: '7', titre: 'Cercle musique & bien-être', description: 'Partagez, écoutez et créez ensemble dans une ambiance apaisante.', categorie: 'creativite', emoji: '🎨', duree: '1h30', niveau: 'Tous niveaux', format: 'Présentiel', animateur: 'Youssef Hammami', places: 10, maxPlaces: 16, date: '2026-06-20', couleur: '#db2777', photo: 'https://images.unsplash.com/photo-1511379938545-c1f69419868d?auto=format&fit=crop&w=600&q=80', tags: ['Musique', 'Créativité'] },
    { id: '8', titre: 'Café discussion bien-être', description: 'Rencontre informelle pour échanger sur le stress, le sommeil et la motivation.', categorie: 'social', emoji: '🤝', duree: '1h', niveau: 'Tous niveaux', format: 'Présentiel', animateur: 'Animateur certifié', places: 11, maxPlaces: 20, date: '2026-06-11', couleur: '#8b5cf6', photo: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80', tags: ['Social', 'Discussion'] },
    { id: '9', titre: 'Atelier confiance en soi', description: 'Exercices pratiques pour renforcer l\'estime de soi et l\'affirmation.', categorie: 'social', emoji: '🤝', duree: '2h', niveau: 'Intermédiaire', format: 'Hybride', animateur: 'Coach certifié', places: 9, maxPlaces: 15, date: '2026-06-22', couleur: '#6366f1', photo: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80', tags: ['Confiance', 'Estime'] },
    { id: '10', titre: 'Gestion du stress — méthode pratique', description: 'Outils concrets pour gérer la pression au quotidien.', categorie: 'developpement', emoji: '📚', duree: '1h30', niveau: 'Tous niveaux', format: 'En ligne', animateur: 'Dr. Fares Khelifi', places: 22, maxPlaces: 40, date: '2026-06-13', couleur: '#23b7ad', photo: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80', tags: ['Stress', 'Outils'] },
    { id: '11', titre: 'Gestion du temps & priorités', description: 'Organisez votre semaine sans vous épuiser.', categorie: 'developpement', emoji: '📚', duree: '1h', niveau: 'Tous niveaux', format: 'En ligne', animateur: 'Coach de vie', places: 16, maxPlaces: 30, date: '2026-06-17', couleur: '#f59e0b', photo: 'https://images.unsplash.com/photo-1484486578847-6697ff62a051?auto=format&fit=crop&w=600&q=80', tags: ['Organisation', 'Productivité'] },
    { id: '12', titre: 'Communication bienveillante', description: 'Apprenez à exprimer vos besoins et poser des limites saines.', categorie: 'developpement', emoji: '📚', duree: '1h30', niveau: 'Intermédiaire', format: 'Hybride', animateur: 'Psychologue', places: 7, maxPlaces: 14, date: '2026-06-25', couleur: '#0d9488', photo: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80', tags: ['Communication', 'Relations'] },
  ];

  private evenements: Evenement[] = [
    { id: '1', titre: 'Journée Santé Mentale 2026', description: 'Conférences, ateliers et stands gratuits pour sensibiliser au bien-être psychologique.', type: 'journee', date: '2026-06-28', heure: '09:00', lieu: 'Centre culturel, Tunis', animateur: 'Équipe Ahna Maak', places: 87, maxPlaces: 200, couleur: '#23b7ad', photo: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', gratuit: true },
    { id: '2', titre: 'Conférence : Anxiété et résilience', description: 'Intervention d\'un psychologue clinicien sur les stratégies de coping.', type: 'conference', date: '2026-06-16', heure: '18:30', lieu: 'En ligne (Zoom)', animateur: 'Dr. Amira Ben Salah', places: 45, maxPlaces: 100, couleur: '#6366f1', photo: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80', gratuit: true },
    { id: '3', titre: 'Atelier anti-stress express', description: '45 minutes d\'exercices pratiques pour relâcher la pression immédiatement.', type: 'atelier', date: '2026-06-12', heure: '17:00', lieu: 'Espace Ahna Maak', animateur: 'Coach certifié', places: 12, maxPlaces: 20, couleur: '#f59e0b', photo: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', gratuit: false },
    { id: '4', titre: 'Séance méditation collective', description: 'Méditation de pleine conscience en groupe, ouverte à tous.', type: 'meditation', date: '2026-06-14', heure: '08:00', lieu: 'En ligne', animateur: 'Nadia Trabelsi', places: 62, maxPlaces: 80, couleur: '#0d9488', photo: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=600&q=80', gratuit: true },
    { id: '5', titre: 'Challenge bien-être 30 jours', description: 'Un défi quotidien guidé : gratitude, mouvement, respiration et connexion sociale.', type: 'challenge', date: '2026-07-01', heure: '00:00', lieu: 'Application Ahna Maak', animateur: 'Ahna IA + Coaches', places: 134, maxPlaces: 500, couleur: '#ec4899', photo: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80', gratuit: true },
    { id: '6', titre: 'Atelier parents : gérer le stress familial', description: 'Outils concrets pour les parents célibataires et familles monoparentales.', type: 'atelier', date: '2026-06-21', heure: '10:00', lieu: 'Hybride', animateur: 'Psychologue spécialisée', places: 8, maxPlaces: 18, couleur: '#8b5cf6', photo: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=600&q=80', gratuit: false },
  ];

  getActivites(): Observable<Activite[]> {
    return of([...this.activites]).pipe(delay(400));
  }

  getEvenements(): Observable<Evenement[]> {
    return of([...this.evenements]).pipe(delay(400));
  }

  inscrireActivite(id: string): Observable<{ success: boolean }> {
    const a = this.activites.find(x => x.id === id);
    if (a && a.places < a.maxPlaces) a.places++;
    return of({ success: true }).pipe(delay(300));
  }

  inscrireEvenement(id: string): Observable<{ success: boolean }> {
    const e = this.evenements.find(x => x.id === id);
    if (e && e.places < e.maxPlaces) e.places++;
    return of({ success: true }).pipe(delay(300));
  }
}

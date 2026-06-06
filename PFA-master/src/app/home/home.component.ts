import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  therapyTypes = [
    {
      title: 'Chat IA Ahna',
      subtitle: 'Conversation · DASS-21 · PHQ-9 · GAD-7',
      route: '/chatbot',
      photo: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=400&q=80',
      overlay: 'linear-gradient(135deg, rgba(35,183,173,0.55), rgba(13,110,104,0.4))'
    },
    {
      title: 'Psychologues',
      subtitle: 'Consultation · RDV · Dossier IA',
      route: '/psychologues',
      photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
      overlay: 'linear-gradient(135deg, rgba(99,102,241,0.55), rgba(139,92,246,0.4))'
    },
    {
      title: 'Coaches de vie',
      subtitle: 'Motivation · Carrière · Organisation',
      route: '/coaches',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      overlay: 'linear-gradient(135deg, rgba(245,158,11,0.55), rgba(249,115,22,0.4))'
    },
    {
      title: 'Groupes de support',
      subtitle: 'Anxiété · Dépression · Burn-out',
      route: '/groupes',
      photo: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=400&q=80',
      overlay: 'linear-gradient(135deg, rgba(236,72,153,0.55), rgba(244,63,94,0.4))'
    },
    {
      title: 'Activités bien-être',
      subtitle: 'Yoga · Méditation · Art-thérapie',
      route: '/activites',
      photo: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80',
      overlay: 'linear-gradient(135deg, rgba(20,184,166,0.55), rgba(13,148,136,0.4))'
    },
    {
      title: 'Événements',
      subtitle: 'Conférences · Ateliers · Challenges',
      route: '/evenements',
      photo: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80',
      overlay: 'linear-gradient(135deg, rgba(99,102,241,0.55), rgba(35,183,173,0.4))'
    }
  ];

  howSteps = [
    {
      icon: 'quiz',
      title: 'Répondez au quiz',
      description: 'Quelques questions pour cerner vos besoins, vos préférences et votre disponibilité.'
    },
    {
      icon: 'match',
      title: 'Obtenez votre match',
      description: 'Notre algorithme vous propose le thérapeute le plus adapté à votre profil.'
    },
    {
      icon: 'chat',
      title: 'Commencez la thérapie',
      description: 'Échangez par message, audio ou vidéo — quand et où vous le souhaitez.'
    }
  ];

  splitFeatures = [
    { title: 'Thérapeutes vérifiés', desc: 'Diplômes et accréditations contrôlés avant toute inscription.' },
    { title: 'Disponible 24h/24', desc: 'Envoyez un message à votre thérapeute à tout moment.' },
    { title: 'Multi-format', desc: 'Texte, chat en direct, audio ou vidéo selon votre confort.' },
    { title: 'Confidentiel', desc: 'Chiffrement de bout en bout sur toutes vos communications.' },
    { title: 'Sans engagement', desc: 'Changez de thérapeute ou annulez à tout moment.' }
  ];

  compareRows: { feature: string; desc: string; us: boolean | string; other: boolean | string }[] = [
    { feature: 'Thérapeute qualifié',      desc: 'Diplômé et accrédité',                    us: true,       other: true       },
    { feature: 'Séances en cabinet',        desc: 'Déplacement requis',                      us: false,      other: true       },
    { feature: 'Messagerie illimitée',      desc: 'Sans rendez-vous',                        us: true,       other: false      },
    { feature: 'Vidéo & audio',             desc: 'Séances live flexibles',                  us: true,       other: true       },
    { feature: 'Disponibilité immédiate',   desc: 'Commencer en moins de 24h',               us: true,       other: false      },
    { feature: 'Tarif accessible',          desc: 'Moins cher qu\'un cabinet',               us: true,       other: false      },
    { feature: 'Changer de thérapeute',     desc: 'Sans frais ni justification',             us: true,       other: false      }
  ];

  therapistCards = [
    {
      name: 'Dr. Leila H.',
      specialty: 'Anxiété & gestion du stress',
      experience: '12 ans d\'expérience',
      rating: '4.9',
      photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Dr. Samir B.',
      specialty: 'Thérapie de couple',
      experience: '8 ans d\'expérience',
      rating: '4.8',
      photo: 'https://images.unsplash.com/photo-1612276529731-4b21494e6d71?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Dr. Nadia K.',
      specialty: 'Soutien ados & famille',
      experience: '10 ans d\'expérience',
      rating: '5.0',
      photo: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Dr. Karim M.',
      specialty: 'Dépression & trauma',
      experience: '15 ans d\'expérience',
      rating: '4.9',
      photo: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=600&q=80'
    }
  ];

  testimonials = [
    {
      quote: 'Le parcours est clair et apaisant. Je savais exactement quoi faire à chaque étape. Mon thérapeute est incroyable.',
      author: 'Yasmine R.',
      context: 'Thérapie individuelle',
      initials: 'YR',
      color: 'linear-gradient(135deg, #23b7ad, #1ca79d)'
    },
    {
      quote: 'Le matching m\'a fait gagner beaucoup de temps. En 24h j\'avais déjà échangé avec mon thérapeute.',
      author: 'Anis B.',
      context: 'Gestion du stress',
      initials: 'AB',
      color: 'linear-gradient(135deg, #6366f1, #8b5cf6)'
    },
    {
      quote: 'Sur mobile c\'est très propre. Je peux avancer n\'importe où, même entre deux réunions.',
      author: 'Meryem T.',
      context: 'Anxiété professionnelle',
      initials: 'MT',
      color: 'linear-gradient(135deg, #f59e0b, #ef4444)'
    }
  ];

  trustStats = [
    { value: '470 M+', label: 'messages échangés' },
    { value: '35 000+', label: 'thérapeutes agréés' },
    { value: '4.9 ★', label: 'note moyenne' }
  ];
}

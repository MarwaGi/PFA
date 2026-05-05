import { Component } from '@angular/core';

@Component({
  selector: 'app-sos',
  templateUrl: './sos.component.html',
  styleUrls: ['./sos.component.css']
})
export class SosComponent {
  openTechnique: number | null = null;

  resources = [
    {
      titre: 'Ligne de crise nationale',
      desc: 'Disponible 24h/24, 7j/7. Des professionnels formés pour vous écouter.',
      action: 'tel:71282828',
      actionLabel: '71 28 28 28',
      color: '#ef4444',
      icon: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z'
    },
    {
      titre: 'Urgences médicales',
      desc: 'En cas de danger immédiat pour votre vie ou celle d\'autrui.',
      action: 'tel:190',
      actionLabel: 'Appeler le 190',
      color: '#dc2626',
      icon: 'M22 12h-4l-3 9L9 3l-3 9H2'
    },
    {
      titre: 'Parler à un psychologue',
      desc: 'Consultez un professionnel disponible sur la plateforme.',
      action: '/psychologues',
      actionLabel: 'Voir les disponibles',
      color: '#23b7ad',
      icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
    }
  ];

  techniques = [
    {
      titre: 'Respiration 4-7-8',
      description: 'Cette technique active le système nerveux parasympathique et réduit l\'anxiété en quelques minutes.',
      etapes: [
        'Expirez complètement par la bouche',
        'Inspirez par le nez pendant 4 secondes',
        'Retenez votre souffle pendant 7 secondes',
        'Expirez lentement par la bouche pendant 8 secondes',
        'Répétez 4 fois'
      ]
    },
    {
      titre: 'Technique 5-4-3-2-1 (ancrage)',
      description: 'Cette technique de pleine conscience vous ramène dans le moment présent en mobilisant vos 5 sens.',
      etapes: [
        'Nommez 5 choses que vous voyez',
        'Nommez 4 choses que vous pouvez toucher',
        'Nommez 3 choses que vous entendez',
        'Nommez 2 choses que vous sentez',
        'Nommez 1 chose que vous goûtez'
      ]
    },
    {
      titre: 'Relaxation musculaire progressive',
      description: 'Contractez et relâchez chaque groupe musculaire pour libérer la tension physique liée au stress.',
      etapes: [
        'Allongez-vous ou asseyez-vous confortablement',
        'Contractez les pieds pendant 5 secondes, puis relâchez',
        'Remontez progressivement : mollets, cuisses, abdomen',
        'Continuez avec les mains, bras, épaules, visage',
        'Restez immobile 2 minutes en respirant lentement'
      ]
    }
  ];

  toggleTechnique(i: number): void {
    this.openTechnique = this.openTechnique === i ? null : i;
  }
}

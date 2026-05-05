import {
  trigger,
  transition,
  style,
  animate,
  query,
  group,
} from '@angular/animations';

export const routeAnimations = trigger('routeAnimations', [

  /* ── signup → login : flip vers la gauche ── */
  transition('signup => login', [
    style({ perspective: '1200px' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0, left: 0,
        width: '100%',
        height: '100%',
        backfaceVisibility: 'hidden',
      })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({
          transform: 'rotateY(90deg)',
          opacity: 0,
        }))
      ], { optional: true }),
      query(':enter', [
        style({ transform: 'rotateY(-90deg)', opacity: 0 }),
        animate('600ms 300ms cubic-bezier(0.4, 0, 0.2, 1)', style({
          transform: 'rotateY(0deg)',
          opacity: 1,
        }))
      ], { optional: true }),
    ])
  ]),

  /* ── login → signup : flip vers la droite ── */
  transition('login => signup', [
    style({ perspective: '1200px' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0, left: 0,
        width: '100%',
        height: '100%',
        backfaceVisibility: 'hidden',
      })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({
          transform: 'rotateY(-90deg)',
          opacity: 0,
        }))
      ], { optional: true }),
      query(':enter', [
        style({ transform: 'rotateY(90deg)', opacity: 0 }),
        animate('600ms 300ms cubic-bezier(0.4, 0, 0.2, 1)', style({
          transform: 'rotateY(0deg)',
          opacity: 1,
        }))
      ], { optional: true }),
    ])
  ]),

  /* ── toutes autres transitions : fade simple ── */
  transition('* <=> *', [
    query(':enter, :leave', [
      style({ position: 'absolute', top: 0, left: 0, width: '100%' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('250ms ease', style({ opacity: 0, transform: 'translateY(8px)' }))
      ], { optional: true }),
      query(':enter', [
        style({ opacity: 0, transform: 'translateY(-8px)' }),
        animate('300ms 200ms ease', style({ opacity: 1, transform: 'translateY(0)' }))
      ], { optional: true }),
    ])
  ]),
]);

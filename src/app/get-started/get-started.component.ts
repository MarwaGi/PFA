import { Component } from '@angular/core';

@Component({
  selector: 'app-get-started',
  templateUrl: './get-started.component.html',
  styleUrls: ['./get-started.component.css']
})
export class GetStartedComponent {
  progress = {
    current: 1,
    total: 8
  };

  therapyTypes = [
    {
      icon: 'user',
      title: 'Individual',
      subtitle: 'For myself',
      image:
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80'
    },
    {
      icon: 'heart',
      title: 'Couples',
      subtitle: 'For me and my partner',
      image:
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=80'
    },
    {
      icon: 'spark',
      title: 'Teen',
      subtitle: 'For my child',
      image:
        'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80'
    }
  ];

  journeyPoints = [
    { icon: 'profile', text: 'Basic profile questions' },
    { icon: 'calendar', text: 'Preferences and availability' },
    { icon: 'match', text: 'Matching recommendation' },
    { icon: 'start', text: 'Fast onboarding to first session' }
  ];
}

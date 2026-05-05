import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-historique',
  templateUrl: './historique.component.html',
  styleUrls: ['./historique.component.css']
})
export class HistoriqueComponent implements OnInit {
  sessions: any[] = [];
  filtered: any[] = [];
  filterScore = '';
  selected: any = null;

  private orientationLabels: Record<string, string> = {
    conseils:     'Plan bien-être',
    psychologue:  'Psychologue recommandé',
    coach:        'Coach de vie',
    groupe:       'Groupe de support',
    sos:          'Urgence SOS'
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any[]>('/assets/mock/historique.json').subscribe(data => {
      this.sessions = data;
      this.filtered = data;
    });
  }

  setFilter(score: string): void {
    this.filterScore = score;
    this.filtered = score
      ? this.sessions.filter(s => s.score_risque === score)
      : this.sessions;
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
    });
  }

  getOrientationLabel(key: string): string {
    return this.orientationLabels[key] ?? key;
  }

  openDetail(s: any): void {
    this.selected = s;
  }
}

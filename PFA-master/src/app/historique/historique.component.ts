import { Component, OnInit } from '@angular/core';
import { HistoriqueService } from '../services/historique.service';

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
  isLoading = true;
  errorMsg = '';

  private orientationLabels: Record<string, string> = {
    conseils:    'Plan bien-être',
    psychologue: 'Psychologue recommandé',
    coach:       'Coach de vie',
    groupe:      'Groupe de support',
    SOS:         'Urgence SOS',
    en_cours:    'En cours',
  };

  constructor(private historiqueService: HistoriqueService) {}

  ngOnInit(): void {
    this.historiqueService.getSessions().subscribe({
      next: (res) => {
        this.sessions = res.sessions || res.data || res || [];
        this.filtered = [...this.sessions];
        this.isLoading = false;
      },
      error: () => {
        this.errorMsg = 'Impossible de charger l\'historique.';
        this.isLoading = false;
      }
    });
  }

  setFilter(score: string): void {
    this.filterScore = score;
    this.filtered = score
      ? this.sessions.filter(s => s.score_risque === score)
      : [...this.sessions];
  }

  formatDate(iso: string): string {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
    });
  }

  getOrientationLabel(key: string): string {
    return this.orientationLabels[key] ?? key;
  }

  openDetail(s: any): void {
    this.historiqueService.getSession(s._id).subscribe({
      next: (res) => { this.selected = res.session || res; },
      error: () => { this.selected = s; }
    });
  }
}

import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { RdvService } from '../services/rdv.service';
import { HistoriqueService } from '../services/historique.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  data: any = null;
  isLoading = true;
  user: any = null;
  recentSessions: any[] = [];

  today = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  constructor(
    private authService: AuthService,
    private rdvService: RdvService,
    private historiqueService: HistoriqueService,
  ) {}

  ngOnInit(): void {
    this.user = this.authService.currentUser;

    // Charger le profil à jour
    this.authService.getMe().subscribe({
      next: (res) => { this.user = res.user; }
    });

    // Charger les RDV
    this.rdvService.getMesRdv().subscribe({
      next: (res) => {
        const rdvs = res.rdvs || res.data || [];
        this.buildDashboard(rdvs);
      },
      error: () => { this.buildDashboard([]); }
    });

    // Charger l'historique des scores
    this.historiqueService.getSessions().subscribe({
      next: (res) => {
        const sessions = res.sessions || res.data || [];
        this.recentSessions = sessions.slice(0, 5); // 5 sessions récentes pour le tableau
        this.buildScoreHistory(sessions);
      },
      error: () => {}
    });
  }

  private buildDashboard(rdvs: any[]): void {
    const prochains = rdvs
      .filter((r: any) => r.status === 'EN_ATTENTE' || r.status === 'CONFIRME')
      .slice(0, 3)
      .map((r: any) => ({
        specialiste: r.specialisteId?.userId
          ? `${r.specialisteId.userId.prenom} ${r.specialisteId.userId.nom}`
          : 'Spécialiste',
        type: r.specialisteId?.type || 'consultation',
        mode: r.type_consultation || 'video',
        date: new Date(r.date_rdv).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }),
        heure: new Date(r.date_rdv).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        status: r.status,
      }));

    const totalRdv = rdvs.length;
    const scoreActuel = this.user?.dernierScore || 'LOW';

    this.data = {
      user: {
        nom: this.user ? `${this.user.prenom} ${this.user.nom}` : 'Utilisateur',
        scoreActuel,
        scoreLabel: scoreActuel === 'LOW' ? 'Bien-être stable' : scoreActuel === 'MEDIUM' ? 'Vigilance modérée' : 'Attention requise',
        sessionsTotales: totalRdv,
      },
      stats: [
        { icon: 'chat',     label: 'Sessions chat',     value: 0,        color: '#0d9488' },
        { icon: 'heart',    label: 'Score bien-être',   value: scoreActuel, color: '#8b5cf6' },
        { icon: 'calendar', label: 'Rendez-vous',       value: totalRdv, color: '#6366f1' },
        { icon: 'clock',    label: 'Jours actifs',      value: 0,        color: '#f97316' },
      ],
      rdvProchains: prochains,
      scoreHistory: [],
      planBienEtre: [],
    };

    this.isLoading = false;
  }

  private buildScoreHistory(sessions: any[]): void {
    if (!this.data) return;
    const scoreMap: Record<string, number> = { LOW: 20, MEDIUM: 55, HIGH: 80, CRITICAL: 95 };

    const history = sessions.slice(-7).map((s: any) => ({
      date: new Date(s.createdAt).toLocaleDateString('fr-FR', { weekday: 'short' }),
      score: scoreMap[s.score_risque] || 20,
    }));

    this.data.scoreHistory = history;
    if (this.data.stats) {
      this.data.stats[0].value = sessions.length;
      if (sessions.length > 0) {
        const jours = new Set(sessions.map((s: any) => new Date(s.createdAt).toDateString())).size;
        this.data.stats[3].value = jours;
      }
    }
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  getScoreClass(score: number): string {
    if (score < 40) return 'bar-low';
    if (score < 70) return 'bar-medium';
    return 'bar-high';
  }

  getDoneTasks(): number {
    return this.data?.planBienEtre?.filter((t: any) => t.fait).length ?? 0;
  }

  toggleTask(t: any): void {
    t.fait = !t.fait;
  }
}

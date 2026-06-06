import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RdvService } from '../services/rdv.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-specialiste-dashboard',
  templateUrl: './specialiste-dashboard.component.html',
  styleUrls: ['./specialiste-dashboard.component.css']
})
export class SpecialisteDashboardComponent implements OnInit {
  rdvs: any[] = [];
  isLoading = true;

  // Onglets temporels (comme dans le screenshot)
  activeTab: 'precedents' | 'aujourdhui' | 'demain' = 'aujourdhui';

  selectedRdv: any = null;
  dossier: any = null;
  dossierLoading = false;
  notes = '';
  savingNotes = false;
  actionLoading: string | null = null;

  // Activités récentes
  recentActivities: any[] = [];

  // Sidebar nav
  activeNav = 'dashboard';

  navItems = [
    { key: 'dashboard', label: 'Tableau de bord', icon: 'grid' },
    { key: 'calendar',  label: 'Calendrier',      icon: 'calendar' },
    { key: 'patients',  label: 'Patients',         icon: 'users' },
    { key: 'notes',     label: 'Notes',            icon: 'file' },
    { key: 'profil',    label: 'Mon profil',       icon: 'settings', route: '/mon-profil-specialiste' },
  ];

  constructor(
    private rdvService: RdvService,
    public authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadRdvs();
  }

  loadRdvs(): void {
    this.isLoading = true;
    this.rdvService.getRdvSpecialiste().subscribe({
      next: (res) => {
        this.rdvs = res.rdvs || res.data || [];
        this.buildActivities();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  private buildActivities(): void {
    this.recentActivities = this.rdvs
      .slice(0, 8)
      .map(r => ({
        time: new Date(r.createdAt || r.date_rdv).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        date: new Date(r.createdAt || r.date_rdv).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
        action: r.status === 'EN_ATTENTE' ? 'Nouvelle demande de RDV' : `RDV ${this.getStatusLabel(r.status).toLowerCase()}`,
        patient: this.getNomPatient(r),
        rdvDate: this.formatHeure(r.date_rdv),
        status: r.status,
      }));
  }

  // ── Filtres temporels ──
  get rdvsPrecedents(): any[] {
    const now = new Date();
    return this.rdvs.filter(r => new Date(r.date_rdv) < now && r.status !== 'ANNULE');
  }

  get rdvsAujourdhui(): any[] {
    const today = new Date();
    return this.rdvs.filter(r => {
      const d = new Date(r.date_rdv);
      return d.toDateString() === today.toDateString();
    });
  }

  get rdvsDemain(): any[] {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return this.rdvs.filter(r => {
      const d = new Date(r.date_rdv);
      return d.toDateString() === tomorrow.toDateString();
    });
  }

  get filteredRdvs(): any[] {
    switch (this.activeTab) {
      case 'precedents': return this.rdvsPrecedents;
      case 'demain':     return this.rdvsDemain;
      default:           return this.rdvsAujourdhui;
    }
  }

  openRdv(rdv: any): void {
    this.selectedRdv = rdv;
    this.notes = rdv.notes_specialiste || '';
    this.dossier = null;

    if (rdv.status === 'CONFIRME' || rdv.status === 'TERMINE') {
      this.dossierLoading = true;
      this.rdvService.getDossier(rdv._id).subscribe({
        next: (res) => { this.dossier = res.dossier; this.dossierLoading = false; },
        error: () => { this.dossierLoading = false; }
      });
    }
  }

  confirmer(rdv: any, event?: Event): void {
    event?.stopPropagation();
    this.actionLoading = rdv._id;
    this.rdvService.confirmerRdv(rdv._id).subscribe({
      next: () => {
        rdv.status = 'CONFIRME';
        this.actionLoading = null;
        if (this.selectedRdv?._id === rdv._id) {
          this.selectedRdv.status = 'CONFIRME';
          this.openRdv(this.selectedRdv);
        }
        this.buildActivities();
      },
      error: () => { this.actionLoading = null; }
    });
  }

  annuler(rdv: any, event?: Event): void {
    event?.stopPropagation();
    if (!confirm('Annuler ce rendez-vous ?')) return;
    this.actionLoading = rdv._id;
    this.rdvService.annulerRdv(rdv._id).subscribe({
      next: () => {
        rdv.status = 'ANNULE';
        this.actionLoading = null;
        if (this.selectedRdv?._id === rdv._id) this.selectedRdv.status = 'ANNULE';
        this.buildActivities();
      },
      error: () => { this.actionLoading = null; }
    });
  }

  saveNotes(): void {
    if (!this.selectedRdv || !this.notes.trim()) return;
    this.savingNotes = true;
    this.rdvService.addNotes(this.selectedRdv._id, this.notes).subscribe({
      next: () => {
        this.selectedRdv.notes_specialiste = this.notes;
        this.selectedRdv.status = 'TERMINE';
        this.savingNotes = false;
        this.buildActivities();
      },
      error: () => { this.savingNotes = false; }
    });
  }

  navTo(item: any): void {
    this.activeNav = item.key;
    if (item.route) this.router.navigate([item.route]);
  }

  logout(): void { this.authService.logout(); }

  // ── Helpers ──
  getNomPatient(rdv: any): string {
    const u = rdv.userId;
    if (!u) return 'Patient';
    return `${u.prenom || ''} ${u.nom || ''}`.trim() || 'Patient';
  }

  getInitiales(nom: string): string {
    return nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  formatHeure(d: string): string {
    if (!d) return '';
    return new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  formatDate(d: string): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  formatDateShort(d: string): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  getHeureDebut(d: string): string { return this.formatHeure(d); }

  getHeureFin(d: string): string {
    if (!d) return '';
    const date = new Date(d);
    date.setHours(date.getHours() + 1);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  getStatusLabel(s: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'En attente', CONFIRME: 'Confirmé',
      ANNULE: 'Annulé', TERMINE: 'Terminé',
    };
    return map[s] || s;
  }

  getStatusClass(s: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'status-pending', CONFIRME: 'status-confirmed',
      ANNULE: 'status-cancelled', TERMINE: 'status-done',
    };
    return map[s] || '';
  }

  get userName(): string {
    const u = this.authService.currentUser;
    return u ? `${u.prenom} ${u.nom}` : 'Spécialiste';
  }

  get userRole(): string {
    return this.authService.currentUser?.role || 'spécialiste';
  }
}

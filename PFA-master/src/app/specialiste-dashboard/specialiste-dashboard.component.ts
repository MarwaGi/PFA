import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RdvService } from '../services/rdv.service';
import { GroupeService } from '../services/groupe.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-specialiste-dashboard',
  templateUrl: './specialiste-dashboard.component.html',
  styleUrls: ['./specialiste-dashboard.component.css']
})
export class SpecialisteDashboardComponent implements OnInit {
  rdvs: any[] = [];
  groupes: any[] = [];
  isLoading = true;
  activeTab: 'precedents' | 'aujourdhui' | 'demain' = 'aujourdhui';
  proView = 'rdv';
  searchQuery = '';

  selectedRdv: any = null;
  selectedGroupe: any = null;
  dossier: any = null;
  dossierLoading = false;
  notes = '';
  savingNotes = false;
  actionLoading: string | null = null;
  recentActivities: any[] = [];

  constructor(
    private rdvService: RdvService,
    private groupeService: GroupeService,
    public authService: AuthService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.proView = params['view'] || (this.userRole === 'animateur' ? 'groupes' : 'rdv');
    });
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.rdvService.getRdvSpecialiste().subscribe({
      next: (res) => {
        this.rdvs = res.rdvs || res.data || [];
        this.buildActivities();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
    if (this.userRole === 'animateur') {
      this.groupeService.getGroupes().subscribe({
        next: (res) => {
          const all = res.groupes || res.data || [];
          const uid = this.authService.currentUser?._id;
          this.groupes = uid
            ? all.filter((g: any) => (g.animateurId?._id || g.animateurId) === uid)
            : all.slice(0, 4);
        }
      });
    }
  }

  private buildActivities(): void {
    this.recentActivities = this.rdvs.slice(0, 8).map(r => ({
      time: new Date(r.createdAt || r.date_rdv).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      action: r.status === 'EN_ATTENTE' ? 'Nouvelle demande' : `RDV ${this.getStatusLabel(r.status).toLowerCase()}`,
      patient: this.getNomPatient(r),
    }));
  }

  get rdvsPrecedents(): any[] {
    const now = new Date();
    return this.rdvs.filter(r => new Date(r.date_rdv) < now && r.status !== 'ANNULE');
  }
  get rdvsAujourdhui(): any[] {
    const today = new Date();
    return this.rdvs.filter(r => new Date(r.date_rdv).toDateString() === today.toDateString());
  }
  get rdvsDemain(): any[] {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    return this.rdvs.filter(r => new Date(r.date_rdv).toDateString() === tomorrow.toDateString());
  }
  get filteredRdvs(): any[] {
    let list: any[];
    switch (this.activeTab) {
      case 'precedents': list = this.rdvsPrecedents; break;
      case 'demain': list = this.rdvsDemain; break;
      default: list = this.rdvsAujourdhui;
    }
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(r => this.getNomPatient(r).toLowerCase().includes(q) || (r.motif || '').toLowerCase().includes(q));
  }

  get kpiPending(): number { return this.rdvs.filter(r => r.status === 'EN_ATTENTE').length; }
  get kpiToday(): number { return this.rdvsAujourdhui.length; }
  get kpiDone(): number { return this.rdvs.filter(r => r.status === 'TERMINE').length; }
  get kpiPatients(): number {
    return new Set(this.rdvs.map(r => r.userId?._id || r.userId)).size;
  }

  get spaceTitle(): string {
    if (this.userRole === 'psychologue') return 'Espace Clinique';
    if (this.userRole === 'coach') return 'Espace Coach';
    if (this.userRole === 'animateur') return 'Espace Groupes';
    return 'Tableau de bord Pro';
  }

  get spaceSubtitle(): string {
    if (this.userRole === 'psychologue') return 'Consultations, dossiers IA et suivi patient';
    if (this.userRole === 'coach') return 'Séances, objectifs et développement personnel';
    if (this.userRole === 'animateur') return 'Animation et modération des groupes de support';
    return 'Gérez votre activité professionnelle';
  }

  get showRdvPanel(): boolean {
    return this.userRole !== 'animateur' || this.proView !== 'groupes';
  }

  get showGroupesPanel(): boolean {
    return this.userRole === 'animateur' && this.proView === 'groupes';
  }

  get showDossiersView(): boolean {
    return this.userRole === 'psychologue' && this.proView === 'dossiers';
  }

  openRdv(rdv: any): void {
    this.selectedRdv = rdv;
    this.selectedGroupe = null;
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

  openGroupe(g: any): void {
    this.selectedGroupe = g;
    this.selectedRdv = null;
  }

  confirmer(rdv: any, event?: Event): void {
    event?.stopPropagation();
    this.actionLoading = rdv._id;
    this.rdvService.confirmerRdv(rdv._id).subscribe({
      next: () => {
        rdv.status = 'CONFIRME';
        this.actionLoading = null;
        if (this.selectedRdv?._id === rdv._id) this.openRdv(this.selectedRdv);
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

  getNomPatient(rdv: any): string {
    const u = rdv.userId;
    if (!u) return 'Patient';
    return `${u.prenom || ''} ${u.nom || ''}`.trim() || 'Patient';
  }
  getInitiales(nom: string): string {
    return nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
  formatHeure(d: string): string {
    return d ? new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  }
  formatDate(d: string): string {
    return d ? new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  }
  getHeureFin(d: string): string {
    if (!d) return '';
    const date = new Date(d); date.setHours(date.getHours() + 1);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  getStatusLabel(s: string): string {
    return { EN_ATTENTE: 'En attente', CONFIRME: 'Confirmé', ANNULE: 'Annulé', TERMINE: 'Terminé' }[s] || s;
  }
  getStatusClass(s: string): string {
    return { EN_ATTENTE: 'status-pending', CONFIRME: 'status-confirmed', ANNULE: 'status-cancelled', TERMINE: 'status-done' }[s] || '';
  }
  get userName(): string {
    const u = this.authService.currentUser;
    return u ? `${u.prenom} ${u.nom}` : 'Spécialiste';
  }
  get userRole(): string { return this.authService.currentUser?.role || 'spécialiste'; }
  get todayLabel(): string {
    return new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  get dossiersRdvs(): any[] {
    return this.rdvs.filter(x => x.status === 'CONFIRME' || x.status === 'TERMINE');
  }
}

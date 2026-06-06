import { Component, OnDestroy, OnInit } from '@angular/core';
import { AdminService } from '../services/admin.service';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit, OnDestroy {
  stats: any = null;
  users: any[] = [];
  specialistesEnAttente: any[] = [];
  sosEvents: any[] = [];
  isLoading = true;
  activeTab: 'stats' | 'users' | 'specialistes' | 'groupes' | 'sos' = 'stats';
  groupes: any[] = [];
  searchQuery = '';
  private searchSub?: Subscription;

  constructor(
    private adminService: AdminService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) this.activeTab = params['tab'] as any;
    });
    this.searchSub = this.adminService.searchQuery$.subscribe(q => {
      this.searchQuery = q;
    });
    this.loadAll();
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
    this.adminService.setSearchQuery('');
  }

  loadAll(): void {
    this.adminService.getStats().subscribe({
      next: (res) => { this.stats = res.stats || res; },
      error: () => {}
    });

    this.adminService.getUsers().subscribe({
      next: (res) => { this.users = res.users || res.data || []; },
      error: () => {}
    });

    this.adminService.getSpecialistesEnAttente().subscribe({
      next: (res) => {
        this.specialistesEnAttente = res.specialistes || res.data || [];
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });

    this.adminService.getSosEvents().subscribe({
      next: (res) => { this.sosEvents = res.sosSessions || res.events || res.data || []; },
      error: () => {}
    });

    this.adminService.getGroupes().subscribe({
      next: (res) => { this.groupes = res.groupes || res.data || []; },
      error: () => {}
    });
  }

  toggleGroupe(g: any): void {
    this.adminService.toggleGroupe(g._id || g.id).subscribe({
      next: () => { g.actif = !g.actif; }
    });
  }

  valider(s: any): void {
    this.adminService.validerSpecialiste(s._id || s.id).subscribe({
      next: () => {
        this.specialistesEnAttente = this.specialistesEnAttente.filter(x => x._id !== s._id);
        if (this.stats) this.stats.totalSpecialistes = (this.stats.totalSpecialistes || 0) + 1;
      }
    });
  }

  rejeter(s: any): void {
    this.adminService.suspendreSpecialiste(s._id || s.id).subscribe({
      next: () => {
        this.specialistesEnAttente = this.specialistesEnAttente.filter(x => x._id !== s._id);
      }
    });
  }

  toggleUser(u: any): void {
    this.adminService.toggleUser(u._id || u.id).subscribe({
      next: () => { u.isActive = !u.isActive; }
    });
  }

  getPercent(val: number, total: number): number {
    return total ? Math.round((val / total) * 100) : 0;
  }

  getTotalScores(): number {
    return this.stats?.scoreDistribution?.reduce((a: number, s: any) => a + (s.count || 0), 0) || 1;
  }

  get filteredUsers(): any[] {
    return this.filterList(this.users, u =>
      `${u.prenom} ${u.nom} ${u.email} ${u.role}`.toLowerCase()
    );
  }

  get filteredSpecialistes(): any[] {
    return this.filterList(this.specialistesEnAttente, s =>
      `${s.userId?.prenom} ${s.userId?.nom} ${s.userId?.email} ${s.specialite} ${s.type}`.toLowerCase()
    );
  }

  get filteredGroupes(): any[] {
    return this.filterList(this.groupes, g =>
      `${g.titre} ${g.theme} ${g.animateurId?.prenom} ${g.animateurId?.nom}`.toLowerCase()
    );
  }

  get filteredSosEvents(): any[] {
    return this.filterList(this.sosEvents, e =>
      `${e.userId?.prenom} ${e.userId?.nom} ${e.etat_detecte}`.toLowerCase()
    );
  }

  private filterList<T>(items: T[], toText: (item: T) => string): T[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(item => toText(item).includes(q));
  }
}

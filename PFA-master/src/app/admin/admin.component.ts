import { Component, OnInit } from '@angular/core';
import { AdminService } from '../services/admin.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  stats: any = null;
  users: any[] = [];
  specialistesEnAttente: any[] = [];
  sosEvents: any[] = [];
  isLoading = true;
  activeTab: 'stats' | 'users' | 'specialistes' | 'sos' = 'stats';

  constructor(
    private adminService: AdminService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Lire le tab depuis les queryParams (liens sidebar)
    this.route.queryParams.subscribe(params => {
      if (params['tab']) this.activeTab = params['tab'] as any;
    });
    this.loadAll();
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
}

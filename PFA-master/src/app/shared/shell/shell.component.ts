import { Component, HostListener, OnInit } from '@angular/core';

import { Router, NavigationEnd } from '@angular/router';

import { AuthService } from '../../auth/auth.service';

import { AdminService } from '../../services/admin.service';

import { filter } from 'rxjs/operators';



@Component({

  selector: 'app-shell',

  templateUrl: './shell.component.html',

  styleUrls: ['./shell.component.css']

})

export class ShellComponent implements OnInit {

  searchQuery = '';

  showUserMenu = false;

  currentRoute = '';



  private publicRoutes = ['/', '/login', '/signup', '/get-started', '/about',

    '/services', '/terms', '/privacy', '/forgot-password'];

  private userSidebarRoutes = ['/dashboard', '/historique', '/profil', '/formulaire'];

  private adminSidebarRoutes = ['/admin'];

  private specialisteSidebarRoutes = ['/mes-rdv', '/mon-profil-specialiste'];



  constructor(

    public authService: AuthService,

    public router: Router,

    private adminService: AdminService

  ) {}



  ngOnInit(): void {

    this.router.events.pipe(

      filter(e => e instanceof NavigationEnd)

    ).subscribe((e: any) => {

      this.currentRoute = e.urlAfterRedirects;

      this.showUserMenu = false;

    });

    this.currentRoute = this.router.url;

    this.loadAdminBadges();

  }



  private loadAdminBadges(): void {

    if (!this.isAdmin) return;

    this.adminService.getSpecialistesEnAttente().subscribe({

      next: (res) => { this._specialistesCount = (res.specialistes || []).length; },

      error: () => {}

    });

  }



  private _specialistesCount = 0;



  get showSidebar(): boolean {

    const route = this.currentRoute.split('?')[0];

    if (this.publicRoutes.includes(route)) return false;

    if (!this.authService.isAuthenticated) return false;

    if (this.isUser) {

      return this.userSidebarRoutes.some(r => route.startsWith(r));

    }

    if (this.isAdmin) {

      return this.adminSidebarRoutes.some(r => route.startsWith(r));

    }

    if (this.isSpecialiste) {

      return this.specialisteSidebarRoutes.some(r => route.startsWith(r));

    }

    return false;

  }



  get adminTab(): string {

    if (!this.currentRoute.startsWith('/admin')) return 'stats';

    const query = this.currentRoute.split('?')[1] || '';

    return new URLSearchParams(query).get('tab') || 'stats';

  }



  isAdminTab(tab: string): boolean {

    return this.adminTab === tab;

  }



  get user() { return this.authService.currentUser; }



  get userInitials(): string {

    const u = this.user;

    if (!u) return '?';

    return `${(u.prenom || '')[0]}${(u.nom || '')[0]}`.toUpperCase();

  }



  get userName(): string {

    const u = this.user;

    if (!u) return '';

    return `${u.prenom || ''} ${u.nom || ''}`.trim();

  }



  get userRole(): string { return this.user?.role || 'utilisateur'; }



  get isSpecialiste(): boolean {

    return ['psychologue', 'coach', 'animateur'].includes(this.userRole);

  }

  get isPsychologue(): boolean { return this.userRole === 'psychologue'; }
  get isCoach(): boolean { return this.userRole === 'coach'; }
  get isAnimateur(): boolean { return this.userRole === 'animateur'; }

  get proSpaceTitle(): string {
    if (this.isPsychologue) return 'Espace Clinique';
    if (this.isCoach) return 'Espace Coach';
    if (this.isAnimateur) return 'Espace Groupes';
    return 'Espace Pro';
  }

  get proSpaceSub(): string {
    if (this.isPsychologue) return 'Psychologue certifié';
    if (this.isCoach) return 'Coach de vie certifié';
    if (this.isAnimateur) return 'Animateur de groupes';
    return 'Spécialiste certifié';
  }

  isProView(view: string): boolean {
    const q = new URLSearchParams(this.currentRoute.split('?')[1] || '');
    const v = q.get('view') || (this.isAnimateur ? 'groupes' : 'rdv');
    return v === view;
  }



  get isAdmin(): boolean { return this.userRole === 'admin'; }



  get isUser(): boolean {

    return !this.isAdmin && !this.isSpecialiste && this.authService.isAuthenticated;

  }



  get specialistesCount(): number { return this._specialistesCount; }



  isActive(path: string): boolean {

    return this.currentRoute.split('?')[0].startsWith(path);

  }



  logout(): void {

    this.authService.logout();

    this.showUserMenu = false;

  }



  navigateTo(path: string): void {

    this.router.navigate([path]);

    this.showUserMenu = false;

  }



  @HostListener('document:click', ['$event'])

  onDocumentClick(e: MouseEvent): void {

    const target = e.target as HTMLElement;

    if (!target.closest('.topbar__user')) {

      this.showUserMenu = false;

    }

  }

}


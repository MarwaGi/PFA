import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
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

  // Pages publiques sans sidebar
  private publicRoutes = ['/', '/login', '/signup', '/get-started', '/about',
    '/services', '/terms', '/privacy', '/forgot-password'];

  // Pages utilisateur qui ont la sidebar (Mon espace)
  private userSidebarRoutes = ['/dashboard', '/historique', '/profil', '/formulaire', '/sos', '/chatbot'];

  constructor(
    public authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      this.currentRoute = e.urlAfterRedirects;
      this.showUserMenu = false;
    });
    this.currentRoute = this.router.url;
  }

  // Pages utilisateur qui ont la sidebar (Mon espace uniquement)
  private userSidebarRoutes = ['/dashboard', '/historique', '/profil', '/formulaire', '/sos', '/chatbot'];

  get showSidebar(): boolean {
    if (!this.authService.isAuthenticated) return false;
    const path = this.currentRoute.split('?')[0];
    if (this.publicRoutes.includes(path)) return false;

    // Admin et Spécialiste → sidebar toujours
    if (this.isAdmin || this.isSpecialiste) return true;

    // Utilisateur → sidebar SEULEMENT sur les pages Mon espace
    return this.userSidebarRoutes.some(r => path.startsWith(r));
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

  get isAdmin(): boolean { return this.userRole === 'admin'; }

  get isUser(): boolean {
    return !this.isAdmin && !this.isSpecialiste && this.authService.isAuthenticated;
  }

  get specialistesCount(): number { return 0; } // sera mis à jour depuis admin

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
}

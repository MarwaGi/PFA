import { Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { AdminService } from '../../services/admin.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  mobileMenuOpen = false;
  isDarkMode = false;
  showServicesMenu = false;
  showUserMenu = false;
  currentRoute = '';
  adminSearchQuery = '';

  private monEspaceRoutes = ['/dashboard', '/historique', '/profil', '/formulaire'];

  constructor(
    public authService: AuthService,
    private router: Router,
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.currentRoute = this.router.url;
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      this.currentRoute = e.urlAfterRedirects;
      this.closeMenus();
    });
  }

  get isAuthenticated(): boolean { return this.authService.isAuthenticated; }
  get userName(): string { return this.authService.currentUser?.prenom || ''; }
  get userFullName(): string {
    const u = this.authService.currentUser;
    return u ? `${u.prenom || ''} ${u.nom || ''}`.trim() : '';
  }
  get userInitials(): string {
    const u = this.authService.currentUser;
    if (!u) return 'U';
    return `${(u.prenom||'')[0]}${(u.nom||'')[0]}`.toUpperCase();
  }
  get userRole(): string { return this.authService.currentUser?.role || ''; }
  get isSpecialiste(): boolean { return ['psychologue', 'coach', 'animateur'].includes(this.userRole); }
  get isAdmin(): boolean { return this.userRole === 'admin'; }

  get isMonEspaceActive(): boolean {
    const route = this.currentRoute.split('?')[0];
    return this.monEspaceRoutes.some(r => route.startsWith(r));
  }

  toggleMobileMenu(): void { this.mobileMenuOpen = !this.mobileMenuOpen; }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.classList.toggle('dark', this.isDarkMode);
  }

  toggleServices(): void {
    this.showServicesMenu = !this.showServicesMenu;
    this.showUserMenu = false;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showServicesMenu = false;
  }

  closeMenus(): void {
    this.showServicesMenu = false;
    this.showUserMenu = false;
  }

  goToMonEspace(): void {
    this.navigate('/dashboard');
  }

  onAdminSearchChange(query: string): void {
    this.adminService.setSearchQuery(query);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (!target.closest('.nav-dropdown')) {
      this.closeMenus();
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.mobileMenuOpen = false;
    this.closeMenus();
  }

  navigate(path: string): void {
    this.router.navigate([path]);
    this.closeMenus();
    this.mobileMenuOpen = false;
  }
}
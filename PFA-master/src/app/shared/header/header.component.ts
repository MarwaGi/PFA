import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  mobileMenuOpen = false;
  isDarkMode = false;
  showServicesMenu = false;
  showProfileMenu = false;

  constructor(public authService: AuthService, private router: Router) {}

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

  toggleMobileMenu(): void { this.mobileMenuOpen = !this.mobileMenuOpen; }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.classList.toggle('dark', this.isDarkMode);
  }

  toggleServices(): void {
    this.showServicesMenu = !this.showServicesMenu;
    this.showProfileMenu = false;
  }

  toggleProfile(): void {
    this.showProfileMenu = !this.showProfileMenu;
    this.showServicesMenu = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (!target.closest('.nav-dropdown')) {
      this.showServicesMenu = false;
      this.showProfileMenu = false;
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.mobileMenuOpen = false;
    this.showProfileMenu = false;
  }

  navigate(path: string): void {
    this.router.navigate([path]);
    this.showServicesMenu = false;
    this.showProfileMenu = false;
    this.mobileMenuOpen = false;
  }
}
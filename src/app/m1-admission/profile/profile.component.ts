import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profile: any = null;

  constructor(private profileService: ProfileService, private router: Router) {}

  ngOnInit(): void {
    this.profileService.profile$.subscribe(p => this.profile = p);
    const existing = this.profileService.getProfileSync();
    if (!this.profile && existing) this.profile = existing;
  }

  getInitials(nom: string): string {
    if (!nom) return '?';
    return nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  edit(): void { this.router.navigate(['/formulaire']); }

  clear(): void {
    if (confirm('Supprimer votre profil ?')) {
      this.profileService.clearProfile();
    }
  }
}

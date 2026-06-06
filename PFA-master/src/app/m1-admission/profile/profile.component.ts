import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { ProfileService } from '../../services/profile.service';
import { RdvService } from '../../services/rdv.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profile: any = null;
  rdvs: any[] = [];
  isLoading = true;
  activeTab: 'profil' | 'rdv' = 'profil';

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private rdvService: RdvService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Charger depuis le backend d'abord
    this.profileService.loadProfile().subscribe({
      next: (res) => {
        this.profile = res.user || res;
        this.isLoading = false;
      },
      error: () => {
        // Fallback localStorage
        this.profile = this.profileService.getProfileSync()
          || this.authService.currentUser;
        this.isLoading = false;
      }
    });

    // Charger les RDV
    this.rdvService.getMesRdv().subscribe({
      next: (res) => { this.rdvs = res.rdvs || res.data || []; },
      error: () => {}
    });
  }

  getInitials(nom: string): string {
    if (!nom) return '?';
    return nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getNomComplet(): string {
    if (!this.profile) return '';
    if (this.profile.prenom && this.profile.nom) return `${this.profile.prenom} ${this.profile.nom}`;
    return this.profile.nom || this.profile.prenom || 'Utilisateur';
  }

  getAge(): string {
    return this.profile?.age ? `${this.profile.age} ans` : '';
  }

  getSexe(): string { return this.profile?.sexe || ''; }

  getStatutCivil(): string { return this.profile?.statut_civil || this.profile?.statutCivil || ''; }

  getSituationPro(): string { return this.profile?.situation_pro || this.profile?.situationProfessionnelle || ''; }

  getInfosSociales(): string { return this.profile?.infos_sociales || this.profile?.informationsSociales || ''; }

  getAntecedents(): string { return this.profile?.antecedents || this.profile?.antecedentsPsychologiques || ''; }

  isAdmissionComplete(): boolean { return !!this.profile?.admissionComplete; }

  formatDate(d: string): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  getRdvStatusClass(status: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'status-pending',
      CONFIRME:   'status-confirmed',
      ANNULE:     'status-cancelled',
      TERMINE:    'status-done',
    };
    return map[status] || '';
  }

  annulerRdv(rdv: any): void {
    if (!confirm('Annuler ce rendez-vous ?')) return;
    this.rdvService.annulerRdv(rdv._id).subscribe({
      next: () => { rdv.status = 'ANNULE'; }
    });
  }

  edit(): void { this.router.navigate(['/formulaire']); }

  clear(): void {
    if (confirm('Supprimer votre profil local ?')) {
      this.profileService.clearProfile();
      this.profile = null;
    }
  }
}

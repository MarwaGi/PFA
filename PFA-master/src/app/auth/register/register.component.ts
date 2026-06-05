import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  prenom = '';
  nom = '';
  email = '';
  password = '';
  confirmPassword = '';
  acceptTerms = false;
  showPassword = false;
  showConfirm = false;
  strengthScore = 0;
  strengthLabel = '';
  isLoading = false;
  errorMessage = '';

  perks = [
    { title: 'Thérapeutes vérifiés',   desc: 'Diplômes et accréditations contrôlés.' },
    { title: 'Disponible 24h/24',       desc: 'Messagerie sans rendez-vous.' },
    { title: 'Multi-format',            desc: 'Texte, audio ou vidéo.' },
    { title: '100% confidentiel',       desc: 'Chiffrement de bout en bout.' },
    { title: 'Sans engagement',         desc: 'Annulation à tout moment.' }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  updateStrength(): void {
    const p = this.password;
    let score = 0;
    if (p.length >= 8)               score++;
    if (/[A-Z]/.test(p))             score++;
    if (/[0-9]/.test(p))             score++;
    if (/[^A-Za-z0-9]/.test(p))      score++;
    this.strengthScore = score;
    const labels = ['', 'Faible', 'Moyen', 'Bon', 'Fort'];
    this.strengthLabel = labels[score] ?? '';
  }

  getBarClass(index: number): string {
    if (this.strengthScore < index) return '';
    if (this.strengthScore === 1)   return 'ar-strength__bar--weak';
    if (this.strengthScore <= 3)    return 'ar-strength__bar--medium';
    return 'ar-strength__bar--strong';
  }

  getLabelClass(): string {
    if (this.strengthScore <= 1) return 'ar-strength__label--weak';
    if (this.strengthScore <= 3) return 'ar-strength__label--medium';
    return 'ar-strength__label--strong';
  }

  onSubmit(): void {
    if (this.password !== this.confirmPassword) return;
    if (!this.acceptTerms) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register(this.prenom, this.nom, this.email, this.password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/formulaire']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage =
          err?.error?.message || 'Erreur lors de l\'inscription. Réessayez.';
      },
    });
  }
}

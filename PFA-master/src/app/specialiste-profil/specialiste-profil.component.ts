import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { SpecialisteService } from '../services/specialiste.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-specialiste-profil',
  templateUrl: './specialiste-profil.component.html',
  styleUrls: ['./specialiste-profil.component.css']
})
export class SpecialisteProfilComponent implements OnInit {
  form!: FormGroup;
  saving = false;
  saved = false;
  errorMsg = '';
  isLoading = true;

  jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  langues = ['arabe', 'français', 'anglais', 'allemand', 'espagnol'];
  selectedLangues: string[] = ['arabe', 'français'];

  get dispos(): FormArray { return this.form.get('disponibilites') as FormArray; }
  get diplomes(): FormArray { return this.form.get('diplomes') as FormArray; }

  constructor(
    private fb: FormBuilder,
    private specialisteService: SpecialisteService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      specialite:  ['', Validators.required],
      biographie:  ['', [Validators.required, Validators.minLength(50)]],
      tarif:       [0,  [Validators.required, Validators.min(0)]],
      disponibilites: this.fb.array([]),
      diplomes:    this.fb.array([]),
    });

    // Charger profil existant
    this.specialisteService.getMonProfil().subscribe({
      next: (res) => {
        const s = res.specialiste;
        if (s) {
          this.form.patchValue({ specialite: s.specialite, biographie: s.biographie, tarif: s.tarif });
          this.selectedLangues = s.langues || ['arabe', 'français'];
          (s.disponibilites || []).forEach((d: any) => this.addDispo(d));
          (s.diplomes || []).forEach((d: any) => this.addDiplome(d));
        }
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  addDispo(val?: any): void {
    this.dispos.push(this.fb.group({
      jour:        [val?.jour        || 'lundi',  Validators.required],
      heure_debut: [val?.heure_debut || '09:00',  Validators.required],
      heure_fin:   [val?.heure_fin   || '17:00',  Validators.required],
    }));
  }

  removeDispo(i: number): void { this.dispos.removeAt(i); }

  addDiplome(val?: any): void {
    this.diplomes.push(this.fb.group({
      titre:       [val?.titre       || '', Validators.required],
      institution: [val?.institution || '', Validators.required],
      annee:       [val?.annee       || new Date().getFullYear(), Validators.required],
    }));
  }

  removeDiplome(i: number): void { this.diplomes.removeAt(i); }

  toggleLangue(l: string): void {
    const idx = this.selectedLangues.indexOf(l);
    if (idx > -1) this.selectedLangues.splice(idx, 1);
    else this.selectedLangues.push(l);
  }

  isLangueSelected(l: string): boolean { return this.selectedLangues.includes(l); }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.errorMsg = '';

    const payload = {
      ...this.form.value,
      langues: this.selectedLangues,
      type: this.authService.currentUser?.role || 'psychologue',
    };

    this.specialisteService.createOrUpdateProfil(payload).subscribe({
      next: () => {
        this.saving = false;
        this.saved = true;
        setTimeout(() => this.router.navigate(['/dashboard']), 2000);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Erreur lors de la sauvegarde.';
      }
    });
  }

  get roleLabel(): string {
    const r = this.authService.currentUser?.role;
    if (r === 'psychologue') return 'psychologue';
    if (r === 'coach') return 'coach';
    if (r === 'animateur') return 'animateur';
    return 'professionnel';
  }

  get roleDescription(): string {
    const r = this.authService.currentUser?.role;
    if (r === 'psychologue') return 'Profil clinique visible aux patients — consultations et dossiers IA';
    if (r === 'coach') return 'Profil coaching — séances de développement personnel';
    if (r === 'animateur') return 'Profil animateur — groupes de support et modération';
    return 'Complétez votre profil pour être visible sur la plateforme';
  }
}

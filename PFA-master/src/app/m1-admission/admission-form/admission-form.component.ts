import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-admission-form',
  templateUrl: './admission-form.component.html',
  styleUrls: ['./admission-form.component.css']
})
export class AdmissionFormComponent implements OnInit {
  form!: FormGroup;
  submitted = false;
  saving = false;
  currentStep = 1;
  totalSteps = 3;

  sexes = ['Homme', 'Femme', 'Autre'];
  statuts = ['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)'];
  situationsPro = ['Employé(e)', 'Étudiant(e)', 'Chômeur(se)', 'Retraité(e)', 'Indépendant(e)'];

  get isEmploye(): boolean {
    return this.f['situationProfessionnelle'].value === 'Employé(e)';
  }
  therapieOptions = [
    { value: 'oui',     label: 'Oui'      },
    { value: 'non',     label: 'Non'      },
    { value: 'encours', label: 'En cours' }
  ];

  get progressPercent(): number {
    return ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
  }

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private router: Router
  ) {
    this.form = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      age: [null, [Validators.required, Validators.min(13), Validators.max(120)]],
      sexe: ['', Validators.required],
      statutCivil: ['', Validators.required],
      situationProfessionnelle: ['', Validators.required],
      profession: [''],
      informationsSociales: [''],
      antecedentsPsychologiques: [''],
      dejaSuiviTherapie: ['non']
    });
  }

  ngOnInit(): void {
    const existing = this.profileService.getProfileSync();
    if (existing) this.form.patchValue(existing);

    // Rendre "profession" requis uniquement si Employé(e)
    this.f['situationProfessionnelle'].valueChanges.subscribe(val => {
      const professionCtrl = this.f['profession'];
      if (val === 'Employé(e)') {
        professionCtrl.setValidators([Validators.required]);
      } else {
        professionCtrl.clearValidators();
        professionCtrl.setValue('');
      }
      professionCtrl.updateValueAndValidity();
    });
  }

  get f() { return this.form.controls; }

  nextStep(): void {
    this.submitted = true;
    if (this.currentStep === 1) {
      if (this.f['nom'].errors || this.f['age'].errors || this.f['sexe'].errors || this.f['statutCivil'].errors) return;
    }
    if (this.currentStep === 2) {
      if (this.f['situationProfessionnelle'].errors) return;
      if (this.isEmploye && this.f['profession'].errors) return;
    }
    this.submitted = false;
    this.currentStep++;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  prevStep(): void {
    this.submitted = false;
    this.currentStep--;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async onSubmit(): Promise<void> {
    this.submitted = true;
    if (this.form.invalid) return;
    this.saving = true;
    try {
      await this.profileService.saveProfile(this.form.value);
      this.router.navigate(['/profil']);
    } finally {
      this.saving = false;
    }
  }
}

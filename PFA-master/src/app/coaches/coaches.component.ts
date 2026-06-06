import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SpecialisteService } from '../services/specialiste.service';
import { RdvService } from '../services/rdv.service';
import { BienetreService, OrientationRow } from '../services/bienetre.service';

@Component({
  selector: 'app-coaches',
  templateUrl: './coaches.component.html',
  styleUrls: ['./coaches.component.css']
})
export class CoachesComponent implements OnInit {
  coaches: any[] = [];
  isLoading = true;
  errorMsg = '';

  showRdv = false;
  selectedCoach: any = null;
  rdvDate = '';
  rdvMotif = '';
  rdvLoading = false;
  rdvSuccess = false;
  searchQuery = '';
  filtered: any[] = [];
  orientationGuide: OrientationRow[] = [];

  constructor(
    private specialisteService: SpecialisteService,
    private rdvService: RdvService,
    private router: Router,
    private bienetreService: BienetreService
  ) {}

  ngOnInit(): void {
    this.orientationGuide = this.bienetreService.orientationGuide.filter(o => o.orientation === 'Coach de vie');
    this.specialisteService.getAll('coach').subscribe({
      next: (res) => {
        const data = res.specialistes || res.data || res || [];
        this.coaches = data.map((s: any) => this.mapCoach(s));
        this.filtered = [...this.coaches];
        this.isLoading = false;
      },
      error: () => {
        this.errorMsg = 'Impossible de charger les coaches.';
        this.isLoading = false;
      }
    });
  }

  private mapCoach(s: any): any {
    const user = s.userId || {};
    // Photos coaching/développement personnel — tons chauds
    const coachPhotos = [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    ];
    const idx = s._id ? parseInt(s._id.slice(-1), 16) % coachPhotos.length : 0;
    return {
      _id: s._id,
      nom: `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Coach',
      specialite: s.specialite,
      note: s.note || 4.6,
      avis: s.nombre_avis || 0,
      tarif: s.tarif || 60,
      photo: s.photo_url && s.photo_url !== ''
        ? s.photo_url
        : coachPhotos[idx],
      disponible: (s.disponibilites || []).length > 0,
      bio: s.biographie || '',
      domaines: s.langues || ['français', 'arabe'],
      seances: s.nombre_avis || 0,
      experience: s.diplomes?.[0]?.annee
        ? `${new Date().getFullYear() - s.diplomes[0].annee} ans`
        : '5+ ans',
      prochainRdv: this.getProchainCreneau(s.disponibilites),
    };
  }

  private getProchainCreneau(dispos: any[]): string {
    if (!dispos || dispos.length === 0) return 'Sur demande';
    const d = dispos[0];
    return `${d.jour} ${d.heure_debut}`;
  }

  openChat(c: any): void {
    this.router.navigate(['/chat'], { queryParams: { specialiste: c._id, type: 'coach' } });
  }

  openVideo(c: any): void {
    this.router.navigate(['/chat'], { queryParams: { specialiste: c._id, type: 'coach', mode: 'video' } });
  }

  openRdv(c: any): void {
    this.selectedCoach = c;
    this.rdvDate = '';
    this.rdvMotif = '';
    this.rdvSuccess = false;
    this.showRdv = true;
  }

  filterList(): void {
    const q = this.searchQuery.trim().toLowerCase();
    this.filtered = !q ? [...this.coaches] : this.coaches.filter(c =>
      `${c.nom} ${c.specialite} ${c.bio} ${(c.domaines || []).join(' ')}`.toLowerCase().includes(q)
    );
  }

  confirmRdv(): void {
    if (!this.rdvDate || !this.rdvMotif) return;
    this.rdvLoading = true;
    this.rdvService.creerRdv(this.selectedCoach._id, this.rdvDate, this.rdvMotif).subscribe({
      next: () => {
        this.rdvLoading = false;
        this.rdvSuccess = true;
        setTimeout(() => { this.showRdv = false; this.rdvSuccess = false; }, 2000);
      },
      error: () => {
        this.rdvLoading = false;
        alert('Erreur lors de la réservation.');
      }
    });
  }
}

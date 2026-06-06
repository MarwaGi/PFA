import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SpecialisteService } from '../services/specialiste.service';
import { RdvService } from '../services/rdv.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-psychologues',
  templateUrl: './psychologues.component.html',
  styleUrls: ['./psychologues.component.css']
})
export class PsychologuesComponent implements OnInit {
  psychologues: any[] = [];
  filtered: any[] = [];
  searchQuery = '';
  filterDispo = false;
  selectedTag = '';
  allTags: string[] = [];
  isLoading = true;
  errorMsg = '';

  showRdv = false;
  selectedPsy: any = null;
  selectedSlot = '';
  rdvMotif = '';
  rdvDate = '';
  rdvLoading = false;
  rdvSuccess = false;

  constructor(
    private specialisteService: SpecialisteService,
    private rdvService: RdvService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.specialisteService.getAll('psychologue').subscribe({
      next: (res) => {
        const data = res.specialistes || res.data || res || [];
        this.psychologues = data.map((s: any) => this.mapSpecialiste(s));
        this.filtered = [...this.psychologues];
        const tags = new Set<string>();
        this.psychologues.forEach(p => (p.tags || []).forEach((t: string) => tags.add(t)));
        this.allTags = Array.from(tags);
        this.isLoading = false;
      },
      error: () => {
        this.errorMsg = 'Impossible de charger les psychologues.';
        this.isLoading = false;
      }
    });
  }

  private mapSpecialiste(s: any): any {
    const user = s.userId || {};
    // Photos thématiques psychologie/bien-être — palette teal/violet
    const psychoPhotos = [
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?auto=format&fit=crop&w=400&q=80',
    ];
    const idx = s._id ? parseInt(s._id.slice(-1), 16) % psychoPhotos.length : 0;
    return {
      _id: s._id,
      nom: `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Dr. Spécialiste',
      specialite: s.specialite,
      note: s.note || 4.7,
      avis: s.nombre_avis || 0,
      tarif: s.tarif || 80,
      photo: s.photo_url && s.photo_url !== ''
        ? s.photo_url
        : psychoPhotos[idx],
      disponible: (s.disponibilites || []).length > 0,
      ville: s.localisation?.adresse || 'Tunis',
      distance: '',
      tags: s.langues || ['français', 'arabe'],
      prochainRdv: this.getProchainCreneau(s.disponibilites),
      langues: s.langues || [],
      biographie: s.biographie || '',
      garde_sos: s.garde_sos || false,
      diplomes: s.diplomes || [],
    };
  }

  private getProchainCreneau(dispos: any[]): string {
    if (!dispos || dispos.length === 0) return 'Sur demande';
    const d = dispos[0];
    return `${d.jour} ${d.heure_debut}`;
  }

  filterList(): void {
    const q = this.searchQuery.toLowerCase();
    this.filtered = this.psychologues.filter(p => {
      const matchSearch = !q || p.nom.toLowerCase().includes(q) || p.specialite.toLowerCase().includes(q);
      const matchDispo  = !this.filterDispo || p.disponible;
      const matchTag    = !this.selectedTag || (p.tags || []).includes(this.selectedTag);
      return matchSearch && matchDispo && matchTag;
    });
  }

  toggleDispo(): void {
    this.filterDispo = !this.filterDispo;
    this.filterList();
  }

  selectTag(tag: string): void {
    this.selectedTag = this.selectedTag === tag ? '' : tag;
    this.filterList();
  }

  openProfile(p: any): void {}

  openChat(p: any, e: Event): void {
    e.stopPropagation();
    this.router.navigate(['/chat'], { queryParams: { specialiste: p._id, type: 'psychologue' } });
  }

  openCall(p: any, e: Event): void {
    e.stopPropagation();
    this.router.navigate(['/chat'], { queryParams: { specialiste: p._id, type: 'psychologue', mode: 'video' } });
  }

  openRdv(p: any, e: Event): void {
    e.stopPropagation();
    this.selectedPsy = p;
    this.selectedSlot = '';
    this.rdvMotif = '';
    this.rdvDate = '';
    this.rdvSuccess = false;
    this.showRdv = true;
  }

  confirmRdv(): void {
    if (!this.rdvDate || !this.rdvMotif) return;
    this.rdvLoading = true;
    this.rdvService.creerRdv(this.selectedPsy._id, this.rdvDate, this.rdvMotif).subscribe({
      next: () => {
        this.rdvLoading = false;
        this.rdvSuccess = true;
        setTimeout(() => { this.showRdv = false; this.rdvSuccess = false; }, 2000);
      },
      error: () => {
        this.rdvLoading = false;
        alert('Erreur lors de la prise de RDV.');
      }
    });
  }
}

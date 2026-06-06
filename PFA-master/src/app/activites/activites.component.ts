import { Component, OnInit } from '@angular/core';
import { Activite, BienetreService } from '../services/bienetre.service';

@Component({
  selector: 'app-activites',
  templateUrl: './activites.component.html',
  styleUrls: ['./activites.component.css']
})
export class ActivitesComponent implements OnInit {
  activites: Activite[] = [];
  filtered: Activite[] = [];
  isLoading = true;
  searchQuery = '';
  selectedCategorie = 'all';
  inscritId: string | null = null;

  categories = [
    { id: 'all', label: 'Toutes', emoji: '✨' },
    { id: 'relaxation', label: 'Relaxation', emoji: '🧘' },
    { id: 'physique', label: 'Activité physique', emoji: '🏃' },
    { id: 'creativite', label: 'Créativité', emoji: '🎨' },
    { id: 'social', label: 'Social', emoji: '🤝' },
    { id: 'developpement', label: 'Développement personnel', emoji: '📚' },
  ];

  constructor(private bienetreService: BienetreService) {}

  ngOnInit(): void {
    this.bienetreService.getActivites().subscribe({
      next: (list) => {
        this.activites = list;
        this.filterList();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  selectCategorie(id: string): void {
    this.selectedCategorie = id;
    this.filterList();
  }

  filterList(): void {
    const q = this.searchQuery.trim().toLowerCase();
    this.filtered = this.activites.filter(a => {
      const matchCat = this.selectedCategorie === 'all' || a.categorie === this.selectedCategorie;
      const text = `${a.titre} ${a.description} ${a.tags.join(' ')} ${a.animateur}`.toLowerCase();
      const matchSearch = !q || text.includes(q);
      return matchCat && matchSearch;
    });
  }

  inscrire(a: Activite): void {
    this.bienetreService.inscrireActivite(a.id).subscribe({
      next: () => { this.inscritId = a.id; setTimeout(() => this.inscritId = null, 2500); }
    });
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  }
}

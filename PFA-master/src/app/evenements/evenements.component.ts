import { Component, OnInit } from '@angular/core';
import { BienetreService, Evenement } from '../services/bienetre.service';

@Component({
  selector: 'app-evenements',
  templateUrl: './evenements.component.html',
  styleUrls: ['./evenements.component.css']
})
export class EvenementsComponent implements OnInit {
  evenements: Evenement[] = [];
  filtered: Evenement[] = [];
  isLoading = true;
  searchQuery = '';
  selectedType = 'all';
  inscritId: string | null = null;

  types = [
    { id: 'all', label: 'Tous' },
    { id: 'conference', label: 'Conférences' },
    { id: 'atelier', label: 'Ateliers' },
    { id: 'meditation', label: 'Méditation' },
    { id: 'challenge', label: 'Challenges' },
    { id: 'journee', label: 'Journées thématiques' },
  ];

  constructor(private bienetreService: BienetreService) {}

  ngOnInit(): void {
    this.bienetreService.getEvenements().subscribe({
      next: (list) => {
        this.evenements = list;
        this.filterList();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  selectType(id: string): void {
    this.selectedType = id;
    this.filterList();
  }

  filterList(): void {
    const q = this.searchQuery.trim().toLowerCase();
    this.filtered = this.evenements.filter(e => {
      const matchType = this.selectedType === 'all' || e.type === this.selectedType;
      const text = `${e.titre} ${e.description} ${e.lieu} ${e.animateur}`.toLowerCase();
      return matchType && (!q || text.includes(q));
    });
  }

  inscrire(e: Evenement): void {
    this.bienetreService.inscrireEvenement(e.id).subscribe({
      next: () => { this.inscritId = e.id; setTimeout(() => this.inscritId = null, 2500); }
    });
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  get gratuitCount(): number {
    return this.evenements.filter(e => e.gratuit).length;
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      conference: 'Conférence', atelier: 'Atelier', meditation: 'Méditation',
      challenge: 'Challenge', journee: 'Journée thématique'
    };
    return map[type] || type;
  }
}

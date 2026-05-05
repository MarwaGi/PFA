import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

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

  showRdv = false;
  selectedPsy: any = null;
  selectedSlot = '';
  rdvSlots = ['Aujourd\'hui 15h00', 'Aujourd\'hui 17h30', 'Demain 09h00', 'Demain 11h00', 'Demain 14h00', 'Lundi 10h00'];

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<any[]>('/assets/mock/psychologues.json').subscribe(data => {
      this.psychologues = data;
      this.filtered = data;
      const tags = new Set<string>();
      data.forEach(p => p.tags.forEach((t: string) => tags.add(t)));
      this.allTags = Array.from(tags);
    });
  }

  filterList(): void {
    const q = this.searchQuery.toLowerCase();
    this.filtered = this.psychologues.filter(p => {
      const matchSearch = !q || p.nom.toLowerCase().includes(q) || p.specialite.toLowerCase().includes(q);
      const matchDispo  = !this.filterDispo || p.disponible;
      const matchTag    = !this.selectedTag || p.tags.includes(this.selectedTag);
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

  openProfile(p: any): void {
    // future: navigate to detail page
  }

  openChat(p: any, e: Event): void {
    e.stopPropagation();
    this.router.navigate(['/chat'], { queryParams: { specialiste: p.id, type: 'psychologue' } });
  }

  openCall(p: any, e: Event): void {
    e.stopPropagation();
    this.router.navigate(['/chat'], { queryParams: { specialiste: p.id, type: 'psychologue', mode: 'video' } });
  }

  openRdv(p: any, e: Event): void {
    e.stopPropagation();
    this.selectedPsy = p;
    this.selectedSlot = '';
    this.showRdv = true;
  }

  confirmRdv(): void {
    alert(`RDV confirmé avec ${this.selectedPsy.nom} — ${this.selectedSlot}`);
    this.showRdv = false;
  }
}

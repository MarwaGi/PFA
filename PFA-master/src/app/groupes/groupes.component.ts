import { Component, OnInit } from '@angular/core';
import { GroupeService } from '../services/groupe.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-groupes',
  templateUrl: './groupes.component.html',
  styleUrls: ['./groupes.component.css']
})
export class GroupesComponent implements OnInit {
  groupes: any[] = [];
  isLoading = true;
  errorMsg = '';
  joiningId: string | null = null;

  // Messagerie inline
  activeGroupe: any = null;
  newMessage = '';
  sendingMsg = false;

  // Photos thématiques par groupe (Unsplash — bien-être mental)
  readonly themePhotos: Record<string, string> = {
    anxiete:    'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=600&q=80',
    depression: 'https://images.unsplash.com/photo-1474418397713-7ede21d49118?auto=format&fit=crop&w=600&q=80',
    'burn-out': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=600&q=80',
    isolement:  'https://images.unsplash.com/photo-1509909756405-be0199881695?auto=format&fit=crop&w=600&q=80',
    stress:     'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80',
    deuil:      'https://images.unsplash.com/photo-1516455207683-39eb9ea4d3ae?auto=format&fit=crop&w=600&q=80',
    autre:      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80',
  };

  constructor(
    private groupeService: GroupeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadGroupes();
  }

  loadGroupes(): void {
    this.groupeService.getGroupes().subscribe({
      next: (res) => {
        const data = res.groupes || res.data || res || [];
        this.groupes = data.map((g: any) => this.mapGroupe(g));
        this.isLoading = false;
      },
      error: () => {
        this.errorMsg = 'Impossible de charger les groupes.';
        this.isLoading = false;
      }
    });
  }

  // Couleurs par thème
  readonly themeColors: Record<string, string> = {
    anxiete:    '#6366f1',
    depression: '#8b5cf6',
    'burn-out':   '#f97316',
    isolement:  '#14b8a6',
    stress:     '#ef4444',
    deuil:      '#64748b',
    autre:      '#0d9488',
  };

  private mapGroupe(g: any): any {
    const animateur = g.animateurId || {};
    const theme = g.theme || 'autre';
    return {
      _id: g._id,
      titre: g.titre,
      description: g.description,
      theme,
      couleur: this.themeColors[theme] || '#0d9488',
      photo: this.themePhotos[theme] || this.themePhotos['autre'],
      membres: g.membres?.length || 0,
      maxMembres: g.capacite_max || 20,
      animateur: animateur.prenom ? `${animateur.prenom} ${animateur.nom}` : 'Animateur',
      animateurInitiales: animateur.prenom ? `${animateur.prenom[0]}${(animateur.nom||'')[0]}`.toUpperCase() : 'AN',
      prochainSession: g.sessions?.[0]?.date
        ? new Date(g.sessions[0].date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : 'À définir',
      tags: [theme],
      messages: g.messages || [],
      estMembre: g.membres?.includes(this.authService.currentUser?._id),
    };
  }

  rejoindre(g: any): void {
    this.joiningId = g._id;
    this.groupeService.rejoindre(g._id).subscribe({
      next: () => {
        g.estMembre = true;
        g.membres++;
        this.joiningId = null;
        this.ouvrirChat(g);
      },
      error: (err) => {
        this.joiningId = null;
        if (err?.error?.message?.includes('déjà membre')) {
          this.ouvrirChat(g);
        }
      }
    });
  }

  ouvrirChat(g: any): void {
    this.groupeService.getGroupe(g._id).subscribe({
      next: (res) => {
        const full = res.groupe || res;
        this.activeGroupe = {
          ...g,
          messages: (full.messages || []).filter((m: any) => !m.supprime),
        };
      },
      error: () => { this.activeGroupe = { ...g }; }
    });
  }

  fermerChat(): void {
    this.activeGroupe = null;
    this.newMessage = '';
  }

  envoyerMessage(): void {
    if (!this.newMessage.trim() || !this.activeGroupe) return;
    this.sendingMsg = true;
    this.groupeService.envoyerMessage(this.activeGroupe._id, this.newMessage.trim()).subscribe({
      next: (res) => {
        const msg = res.message || { contenu: this.newMessage, role: 'user', timestamp: new Date() };
        this.activeGroupe.messages = [...(this.activeGroupe.messages || []), msg];
        this.newMessage = '';
        this.sendingMsg = false;
      },
      error: () => { this.sendingMsg = false; }
    });
  }

  getInitiales(nom: string): string {
    if (!nom) return '?';
    return nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  formatTime(ts: any): string {
    return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
}

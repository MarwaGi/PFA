import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly API = 'http://localhost:5000/api/auth';
  private storageKey = 'm1_profile';
  profile$ = new BehaviorSubject<any>(null);

  constructor(private http: HttpClient) {
    const existing = this.getProfileSync();
    if (existing) this.profile$.next(existing);
  }

  /** Charge le profil depuis le backend */
  loadProfile(): Observable<any> {
    return this.http.get<any>(`${this.API}/me`).pipe(
      tap(res => {
        const user = res.user || res;
        localStorage.setItem(this.storageKey, JSON.stringify(user));
        this.profile$.next(user);
      })
    );
  }

  getProfileSync(): any {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  /** Sauvegarde le formulaire d'admission vers le backend */
  async saveProfile(p: any): Promise<any> {
    return new Promise((resolve, reject) => {
      // 1. Envoyer vers /api/auth/admission
      this.http.post<any>(`${this.API}/admission`, {
        age:           p.age,
        sexe:          p.sexe?.toLowerCase(),
        statut_civil:  this.mapStatut(p.statutCivil),
        situation_pro: this.mapSituation(p.situationProfessionnelle),
        infos_sociales: p.informationsSociales || '',
        antecedents:   p.antecedentsPsychologiques || '',
      }).subscribe({
        next: (res) => {
          const user = res.user || p;
          localStorage.setItem(this.storageKey, JSON.stringify(user));
          this.profile$.next(user);
          resolve(user);
        },
        error: (err) => {
          // Fallback localStorage si backend indisponible
          localStorage.setItem(this.storageKey, JSON.stringify(p));
          this.profile$.next(p);
          resolve(p);
        }
      });
    });
  }

  /** Met à jour le profil utilisateur */
  updateProfile(updates: any): Observable<any> {
    return this.http.put<any>(`${this.API}/profile`, updates).pipe(
      tap(res => {
        const user = res.user || res;
        localStorage.setItem(this.storageKey, JSON.stringify(user));
        this.profile$.next(user);
      })
    );
  }

  clearProfile(): void {
    localStorage.removeItem(this.storageKey);
    this.profile$.next(null);
  }

  private mapStatut(s: string): string {
    const m: Record<string, string> = {
      'Célibataire': 'celibataire',
      'Marié(e)':    'marie',
      'Divorcé(e)':  'divorce',
      'Veuf(ve)':    'veuf',
    };
    return m[s] || 'celibataire';
  }

  private mapSituation(s: string): string {
    const m: Record<string, string> = {
      'Employé(e)':     'employe',
      'Étudiant(e)':    'etudiant',
      'Chômeur(se)':    'chomeur',
      'Retraité(e)':    'retraite',
      'Indépendant(e)': 'autre',
    };
    return m[s] || 'autre';
  }
}

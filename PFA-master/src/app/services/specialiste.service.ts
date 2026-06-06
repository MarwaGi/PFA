import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Specialiste {
  _id: string;
  userId: any;
  type: 'psychologue' | 'coach' | 'animateur';
  specialite: string;
  biographie: string;
  photo_url: string;
  tarif: number;
  note: number;
  nombre_avis: number;
  valide_admin: boolean;
  garde_sos: boolean;
  langues: string[];
  disponibilites: { jour: string; heure_debut: string; heure_fin: string }[];
  diplomes: { titre: string; institution: string; annee: number }[];
  localisation: { adresse: string; coordinates: number[] };
}

@Injectable({ providedIn: 'root' })
export class SpecialisteService {
  private readonly API = 'http://localhost:5000/api/specialistes';

  constructor(private http: HttpClient) {}

  getAll(type?: string, page = 1, limit = 20): Observable<any> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (type) params = params.set('type', type);
    return this.http.get<any>(this.API, { params });
  }

  getById(id: string): Observable<any> {
    return this.http.get<any>(`${this.API}/${id}`);
  }

  getMonProfil(): Observable<any> {
    return this.http.get<any>(`${this.API}/mon-profil`);
  }

  createOrUpdateProfil(data: any): Observable<any> {
    return this.http.post<any>(`${this.API}/profil`, data);
  }

  updateDisponibilites(disponibilites: any[]): Observable<any> {
    return this.http.put<any>(`${this.API}/disponibilites`, { disponibilites });
  }
}

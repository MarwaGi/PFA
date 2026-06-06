import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RdvService {
  private readonly API = 'http://localhost:5000/api/rdv';

  constructor(private http: HttpClient) {}

  creerRdv(specialisteId: string, date: string, motif: string, type = 'video'): Observable<any> {
    return this.http.post<any>(this.API, {
      specialisteId,
      date_rdv: date,
      motif,
      type_consultation: type,
    });
  }

  getMesRdv(): Observable<any> {
    return this.http.get<any>(`${this.API}/mes-rdv`);
  }

  getRdvSpecialiste(): Observable<any> {
    return this.http.get<any>(`${this.API}/specialiste`);
  }

  confirmerRdv(id: string): Observable<any> {
    return this.http.put<any>(`${this.API}/${id}/confirmer`, {});
  }

  annulerRdv(id: string): Observable<any> {
    return this.http.put<any>(`${this.API}/${id}/annuler`, {});
  }

  getDossier(id: string): Observable<any> {
    return this.http.get<any>(`${this.API}/${id}/dossier`);
  }

  addNotes(id: string, notes: string): Observable<any> {
    return this.http.put<any>(`${this.API}/${id}/notes`, { notes });
  }
}

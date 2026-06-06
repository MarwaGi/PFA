import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HistoriqueService {
  private readonly API = 'http://localhost:5000/api/chat';

  constructor(private http: HttpClient) {}

  getSessions(): Observable<any> {
    return this.http.get<any>(`${this.API}/sessions`);
  }

  getSession(id: string): Observable<any> {
    return this.http.get<any>(`${this.API}/sessions/${id}`);
  }

  getHistorique(): Observable<any> {
    return this.http.get<any>(`${this.API}/historique`);
  }
}

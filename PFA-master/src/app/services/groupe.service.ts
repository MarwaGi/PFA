import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GroupeService {
  private readonly API = 'http://localhost:5000/api/groupes';

  constructor(private http: HttpClient) {}

  getGroupes(): Observable<any> {
    return this.http.get<any>(this.API);
  }

  getGroupe(id: string): Observable<any> {
    return this.http.get<any>(`${this.API}/${id}`);
  }

  rejoindre(id: string): Observable<any> {
    return this.http.post<any>(`${this.API}/${id}/rejoindre`, {});
  }

  quitter(id: string): Observable<any> {
    return this.http.post<any>(`${this.API}/${id}/quitter`, {});
  }

  envoyerMessage(id: string, contenu: string): Observable<any> {
    return this.http.post<any>(`${this.API}/${id}/messages`, { contenu });
  }

  supprimerMessage(groupeId: string, messageId: string): Observable<any> {
    return this.http.delete<any>(`${this.API}/${groupeId}/messages/${messageId}`);
  }
}

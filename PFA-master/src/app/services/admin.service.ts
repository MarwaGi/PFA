import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly API = 'http://localhost:5000/api/admin';
  private searchQuerySubject = new BehaviorSubject<string>('');
  searchQuery$ = this.searchQuerySubject.asObservable();

  constructor(private http: HttpClient) {}

  setSearchQuery(query: string): void {
    this.searchQuerySubject.next(query.trim());
  }

  getSearchQuery(): string {
    return this.searchQuerySubject.value;
  }

  getStats(): Observable<any> {
    return this.http.get<any>(`${this.API}/stats`);
  }

  getUsers(): Observable<any> {
    return this.http.get<any>(`${this.API}/users`);
  }

  toggleUser(id: string): Observable<any> {
    return this.http.put<any>(`${this.API}/users/${id}/toggle`, {});
  }

  getSpecialistesEnAttente(): Observable<any> {
    return this.http.get<any>(`${this.API}/specialistes/en-attente`);
  }

  validerSpecialiste(id: string): Observable<any> {
    return this.http.put<any>(`${this.API}/specialistes/${id}/valider`, {});
  }

  suspendreSpecialiste(id: string): Observable<any> {
    return this.http.put<any>(`${this.API}/specialistes/${id}/suspendre`, {});
  }

  getSosEvents(): Observable<any> {
    return this.http.get<any>(`${this.API}/sos-events`);
  }

  getGroupes(): Observable<any> {
    return this.http.get<any>(`${this.API}/groupes`);
  }

  toggleGroupe(id: string): Observable<any> {
    return this.http.put<any>(`${this.API}/groupes/${id}/toggle`, {});
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private storageKey = 'm1_profile';
  profile$ = new BehaviorSubject<any>(null);

  constructor(private http: HttpClient) {
    const existing = this.getProfileSync();
    if (existing) this.profile$.next(existing);
  }

  async loadMockProfile() {
    return this.http.get('/assets/mock/profile.json').toPromise();
  }

  getProfileSync() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  async saveProfile(p: any) {
    // simulate server save
    const stored = JSON.stringify(p);
    localStorage.setItem(this.storageKey, stored);
    this.profile$.next(p);
    return Promise.resolve(p);
  }

  clearProfile() {
    localStorage.removeItem(this.storageKey);
    this.profile$.next(null);
  }
}

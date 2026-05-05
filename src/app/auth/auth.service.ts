import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface User {
  prenom: string;
  nom: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();

  get isAuthenticated(): boolean {
    return this.userSubject.value !== null;
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  login(email: string, password: string): void {
    // Simulate login - replace with real API call
    this.userSubject.next({ prenom: 'Utilisateur', nom: '', email });
  }

  register(prenom: string, nom: string, email: string, password: string): void {
    this.userSubject.next({ prenom, nom, email });
  }

  logout(): void {
    this.userSubject.next(null);
  }
}
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-coaches',
  templateUrl: './coaches.component.html',
  styleUrls: ['./coaches.component.css']
})
export class CoachesComponent implements OnInit {
  coaches: any[] = [];

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<any[]>('/assets/mock/coaches.json').subscribe(data => {
      this.coaches = data;
    });
  }

  openChat(c: any): void {
    this.router.navigate(['/chat'], { queryParams: { specialiste: c.id, type: 'coach' } });
  }

  openVideo(c: any): void {
    this.router.navigate(['/chat'], { queryParams: { specialiste: c.id, type: 'coach', mode: 'video' } });
  }

  openRdv(c: any): void {
    alert(`Réservation avec ${c.nom} — fonctionnalité à venir`);
  }
}

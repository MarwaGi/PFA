import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-groupes',
  templateUrl: './groupes.component.html',
  styleUrls: ['./groupes.component.css']
})
export class GroupesComponent implements OnInit {
  groupes: any[] = [];

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<any[]>('/assets/mock/groupes.json').subscribe(data => {
      this.groupes = data;
    });
  }

  rejoindre(g: any): void {
    this.router.navigate(['/chat'], { queryParams: { groupe: g.id } });
  }
}

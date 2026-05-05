import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  data: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get('/assets/mock/admin.json').subscribe(d => this.data = d);
  }

  getPercent(val: number, total: number): number {
    return total ? (val / total) * 100 : 0;
  }

  getTotalScores(): number {
    return this.data?.scoreDistribution?.reduce((a: number, s: any) => a + s.count, 0) ?? 1;
  }

  getTotalOrientations(): number {
    return this.data?.orientationStats?.reduce((a: number, s: any) => a + s.count, 0) ?? 1;
  }

  valider(s: any): void {
    this.data.specialistesEnAttente = this.data.specialistesEnAttente.filter((x: any) => x.id !== s.id);
    this.data.stats.totalSpecialistes++;
  }

  rejeter(s: any): void {
    this.data.specialistesEnAttente = this.data.specialistesEnAttente.filter((x: any) => x.id !== s.id);
  }
}

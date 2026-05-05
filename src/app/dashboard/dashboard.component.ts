import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  data: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get('/assets/mock/dashboard.json').subscribe(d => this.data = d);
  }

  getScoreClass(score: number): string {
    if (score < 40) return 'bar-low';
    if (score < 70) return 'bar-medium';
    return 'bar-high';
  }

  getDoneTasks(): number {
    return this.data?.planBienEtre?.filter((t: any) => t.fait).length ?? 0;
  }

  toggleTask(t: any): void {
    t.fait = !t.fait;
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

// Define the shape of the data for better type safety
interface DashboardStats {
  active: number;
  pending: number;
  completed: number;
}

interface Incident {
  id: string;
  description: string;
  date: string;
  status: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  // Initialize with empty data
  stats: DashboardStats = { active: 0, pending: 0, completed: 0 };
  recentIncidents: Incident[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.fetchDashboardSummary();
  }

  fetchDashboardSummary() {
    // 1. Fetch count statistics for the top cards
    this.api.get<DashboardStats>('dashboard/stats').subscribe({
      next: (data) => this.stats = data,
      error: (err) => console.error('Error fetching stats:', err)
    });

    // 2. Fetch the most recent incidents for the table
    this.api.get<Incident[]>('incidents/').subscribe({
      next: (data) => this.recentIncidents = data,
      error: (err) => console.error('Error fetching recent activity:', err)
    });
  }
}
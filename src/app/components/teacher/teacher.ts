import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';

interface Program {
  id?: number;
  title: string;
  startDate: string;
  endDate: string;
  status: string;
  description: string;
}

interface AssignedModule {
  trainingId: number;
  programId: number;
  status: string;
  completionDate: string;
  displayTitle: string; 
}

@Component({
  selector: 'app-teacher',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teacher.html',
  styleUrl: './teacher.css'
})
export class Teacher implements OnInit {
  studentCount = 0;
  reportsFiled = 0;
  daysToNextDrill = 0;
  pendingTrainingsCount = 0;
  upcomingDrill: Program | null = null;
  programs: Program[] = [];
  myAssignedModules: AssignedModule[] = [];

  constructor(
    private api: ApiService, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {} 

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      console.log("Teacher Component Initialized!");
      this.loadTeacherDashboard();
    }
  }

  loadTeacherDashboard() {
    const userId = localStorage.getItem('userId');
    console.log("Teacher checking UserID:", userId);

    if (!userId || userId === 'undefined') {
      alert("Missing User ID! Redirecting to login. Please log in again.");
      this.router.navigate(['/login']);
      return;
    }

    // 1. Get Stats (Wrapped in error handler so it doesn't crash the page)
    this.api.get<any>(`teacher/stats/${userId}`).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.studentCount = data.studentCount || 0;
      },
      error: (err) => console.warn('Could not load teacher stats:', err.message)
    });

    // 2. Get Incident Count
    this.api.get<any>('incidents/').subscribe({
      next: (res) => {
        const list = res.data || res;
        this.reportsFiled = Array.isArray(list) ? list.length : 0;
      },
      error: (err) => console.warn('Could not load incidents:', err.message)
    });

    // 3. Get Programs & Training
    this.api.get<any>('program/').subscribe({
      next: (res) => {
        const list = res.data || res;
        if (Array.isArray(list)) {
          this.programs = list;
          
          const activeDrills = list.filter(p => 
            p.title && p.title.toLowerCase().includes('drill') && p.status === 'NotStarted'
          );
          this.upcomingDrill = activeDrills.length > 0 ? activeDrills[0] : null;
          this.daysToNextDrill = activeDrills.length;

          this.fetchTrainingData(userId);
        }
      },
      error: (err) => console.warn('Could not load programs:', err.message)
    });
  }

  fetchTrainingData(userId: string) {
    this.api.get<any>(`training/user/${userId}`).subscribe({
      next: (res) => {
        const trainingList = res.data || res;
        if (Array.isArray(trainingList)) {
          this.myAssignedModules = trainingList.map(training => {
            const prog = this.programs.find(p => p.id == training.programId);
            return {
              trainingId: training.trainingId,
              programId: training.programId,
              status: training.status,
              completionDate: training.completionDate,
              displayTitle: prog ? prog.title : `Program #${training.programId}`
            };
          });
          this.pendingTrainingsCount = trainingList.filter(t => t.status === 'Pending').length;
        }
      },
      error: (err) => console.error('Error loading training', err)
    });
  }

  completeTraining(trainingId: number) {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    const updatePayload = {
      trainingId: trainingId,
      userId: parseInt(userId),
      status: 'Completed',
      completionDate: new Date().toISOString().split('T')[0] 
    };

    this.api.post<any>(`training/update/${trainingId}`, updatePayload).subscribe({
      next: (res) => {
        alert('Training marked as Completed!');
        this.fetchTrainingData(userId); 
      },
      error: (err) => alert('Update failed: ' + err.message)
    });
  }
}
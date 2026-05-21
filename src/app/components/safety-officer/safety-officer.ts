import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';

interface Incident {
  id: string | number;
  incidentId?: string | number;
  type: string;
  reporter?: string;
  location: string;
  dateTime?: string;
  severity?: string;
  status?: string;
}

interface Program {
  programId?: number;
  id?: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status?: string;
}

@Component({
  selector: 'app-safety-officer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './safety-officer.html',
  styleUrl: './safety-officer.css'
})
export class SafetyOfficer implements OnInit {
  drillForm!: FormGroup;
  showDrillModal = false;
  showEnrollmentModal = false;
  showResolutionModal = false; 
  
  selectedProgramId: number | string | null = null;
  selectedProgramTitle: string = '';
  selectedIncident: Incident | null = null; 
  selectedIncidentId: string | number | null = null;

  incidents: Incident[] = [];
  drills: Program[] = [];

  constructor(private fb: FormBuilder, private api: ApiService, private notifService: NotificationService) {}

  ngOnInit() {
    this.drillForm = this.fb.group({
      name: ['', Validators.required],
      type: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      participants: ['All Staff & Students']
    });

    this.loadDashboardData();
  }

  loadDashboardData() {
    this.api.get<any>('incidents/').subscribe({
      next: (res) => this.incidents = res.data || res,
      error: (err) => console.error('Incident fetch failed', err)
    });

    this.api.get<any>('program/').subscribe({
      next: (res) => this.drills = res.data || res,
      error: (err) => console.error('Program fetch failed', err)
    });
  }

  // --- RESOLUTION LOGIC ---
  openResolutionModal(inc: any) {
    this.selectedIncident = inc;
    this.selectedIncidentId = inc.incidentId || inc.id; 
    
    console.log("Captured Incident ID:", this.selectedIncidentId);
    
    if (this.selectedIncidentId) {
      this.showResolutionModal = true;
    } else {
      console.error("Data Error: No ID property found on incident object", inc);
      // alert("Could not find the Incident ID in the data.");
    }
  }

  submitResolution(actions: string, status: string) {
    const payload = {
      incidentId: this.selectedIncidentId?.toString(),
      userId: (localStorage.getItem('userId') || "9").toString(),
      actions: actions.trim(),
      date: new Date().toLocaleDateString('en-GB'),
      status: status
    };

    console.log("Final Payload Check:", payload);

    this.api.post<any>('resolution/create', payload).subscribe({
      next: (res) => {
        // alert("Incident Resolved!");
        this.showResolutionModal = false;
        
        // 1. Refresh the table data
        this.loadDashboardData(); 

        // 2. Trigger the notification properly
        if (this.selectedIncidentId) {
          this.notifService.notifyStatusChange(this.selectedIncidentId, status);
        }
      },
      error: (err) => {
        console.error("400 Error Info:", err.error);
        // alert("Submission failed. Error: " + (err.error?.message || "Check Console"));
      }
    });
  }

  // --- ENROLLMENT LOGIC ---
  openEnrollmentModal(drill: any) {
    const foundId = drill.programId || drill.id;
    if (foundId !== undefined && foundId !== null) {
      this.selectedProgramId = foundId;
      this.selectedProgramTitle = drill.title;
      this.showEnrollmentModal = true;
    }
  }

  confirmEnrollment(userId: string) {
    if (!userId.trim()) {
      // alert("Please enter a valid User ID.");
      return;
    }

    const payload = {
      programId: this.selectedProgramId?.toString(),
      userId: userId,
      completionDate: "18/03/2026",
      status: "Pending"
    };

    this.api.post<any>('training/create', payload).subscribe({
      next: (res) => {
        // alert(res.message || 'Enrollment successful!');
        this.showEnrollmentModal = false;
        this.loadDashboardData();
      },
      error: (err) => alert(`Enrollment failed: Status ${err.status}`)
    });
  }

  // --- DRILL SCHEDULING ---
  toggleDrillModal() {
    this.showDrillModal = !this.showDrillModal;
    if (!this.showDrillModal) this.drillForm.reset({ participants: 'All Staff & Students' });
  }

  scheduleDrill() {
    if (this.drillForm.valid) {
      const formattedDate = this.formatDate(this.drillForm.value.date);
      const programData = {
        title: `${this.drillForm.value.type} Drill: ${this.drillForm.value.name}`,
        description: `Participants: ${this.drillForm.value.participants} at ${this.drillForm.value.time}`,
        startDate: formattedDate,
        endDate: formattedDate,
        status: 'NotStarted'
      };

      this.api.post<any>('program/create', programData).subscribe({
        next: () => {
          // alert('Drill Scheduled Successfully!');
          this.loadDashboardData();
          this.toggleDrillModal();
          this.notifService.notifyAdminUpdate('drill', programData.title);
        },
        error: (err) => alert("Failed to schedule. Check date format.")
      });
    }
  }

  private formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
}
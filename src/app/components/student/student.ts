import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';
import { Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface Incident {
  id: string;
  type: string;
  location: string;
  date: string;
  time: string;
  status: 'Active' | 'Pending' | 'Completed';
}

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css'
})
export class Student implements OnInit {
  incidentForm!: FormGroup;
  incidents: Incident[] = []; 

  constructor(
    private api: ApiService, 
    private fb: FormBuilder, 
    private router: Router, 
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.incidentForm = this.fb.group({
      type: ['', Validators.required],
      location: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
    });
    
    if (isPlatformBrowser(this.platformId)) {
      console.log("Student Component Initialized!");
      this.loadIncidents();
    }
  }

  loadIncidents() {
    const savedUserId = localStorage.getItem('userId');
    console.log("Student checking UserID:", savedUserId);
    
    if (!savedUserId || savedUserId === 'undefined') {
      console.warn("User ID missing. Cannot fetch incidents.");
      return;
    }

    this.api.get<any>(`incidents/${savedUserId}`).subscribe({
      next: (res) => {
        console.log("Raw Incidents Data:", res);
        const dataList = res.data ? res.data : res;
        this.incidents = Array.isArray(dataList) ? dataList : [];
      },
      error: (err) => {
        console.error("Could not fetch incidents. Check network tab.", err.message);
      }
    });
  }

  submitReport() {
    if (this.incidentForm.valid) {
      const rawUserId = localStorage.getItem('userId');
      
      if (!rawUserId || rawUserId === 'undefined') {
        
        return;
      }

      const incidentData = {
        userId: Number(rawUserId),
        type: this.incidentForm.value.type,
        location: this.incidentForm.value.location,
        date: this.formatDate(this.incidentForm.value.date),
        time: this.incidentForm.value.time, // Make sure time is sent if Java requires it!
        status: "REPORTED" 
      };

      console.log('Sending Incident Payload:', incidentData);

      this.api.post<any>('incidents/create', incidentData).subscribe({
        next: (response) => {
          // alert('Incident reported successfully!');
          this.incidentForm.reset();
          this.loadIncidents();
        },
        error: (err) => {
          console.error('Backend rejected incident:', err);
          // alert("Error reporting incident. Check console.");
        }
      });
    } else {
      // alert("Please fill all required fields.");
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
}
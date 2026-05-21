import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  targetUserId: string = '9';
  userResolutions: any[] = []; // Using any[] to match the dynamic backend keys
  isLoading = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.fetchResolutionsByUser();
  }

  fetchResolutionsByUser() {
    if (!this.targetUserId) return;

    this.isLoading = true;
    this.api.get<any>(`resolution/get/user/${this.targetUserId}`).subscribe({
      next: (res) => {
        // CRITICAL FIX: Your backend sends data inside a 'data' property
        if (res && res.success && Array.isArray(res.data)) {
          this.userResolutions = res.data;
        } else {
          this.userResolutions = [];
          console.warn('Backend responded but data array was missing:', res);
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Fetch failed:', err);
        this.userResolutions = [];
        this.isLoading = false;
      }
    });
  }
}
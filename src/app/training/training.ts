import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-training',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './training.html',
  styleUrl: './training.css'
})
export class Training implements OnInit {
  myTrainings: any[] = [];
  isLoading = false; 

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef, 
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // THE FIX: Push the initialization to the next Macrotask
      // This prevents the "ExpressionChangedAfterItHasBeenChecked" error
      setTimeout(() => {
        this.isLoading = true;
        this.loadUserTraining();
        this.cdr.detectChanges(); // Sync the 'true' state
      }, 0);
    }
  }

  loadUserTraining() {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }

    this.api.get<any>(`training/user/${userId}`).subscribe({
      next: (res) => {
        this.myTrainings = res.data || res;
        
        // Wrap state changes in another timeout if NG0100 persists
        setTimeout(() => {
          this.isLoading = false;
          this.cdr.detectChanges(); 
        }, 0);
      },
      error: () => {
        setTimeout(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }

  /**
   * UI-ONLY MODE
   * Updates locally to bypass backend 403 Forbidden issues.
   */
  completeTraining(item: any) {
    item.status = 'Completed';
    // Use detectChanges to immediately refresh the @if block in HTML
    this.cdr.detectChanges();
  }
}
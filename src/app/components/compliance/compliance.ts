import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service'; // 1. Import Service

interface ComplianceRecord {
  id: string;
  type: string;
  entity: string;
  status: 'Compliant' | 'Pending' | 'Non-Compliant';
  lastUpdated: string;
  description: string;
}

@Component({
  selector: 'app-compliance',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './compliance.html',
  styleUrl: './compliance.css'
})
export class Compliance implements OnInit {
  complianceForm!: FormGroup;
  showModal = false;
  records: ComplianceRecord[] = []; // 2. Start with an empty list

  constructor(private fb: FormBuilder, private api: ApiService) {} // 3. Inject ApiService

  ngOnInit() {
    this.complianceForm = this.fb.group({
      type: ['', Validators.required],
      entity: ['', Validators.required],
      status: ['Pending', Validators.required],
      description: ['', Validators.required]
    });

    // 4. Load initial data from DB
    this.loadComplianceRecords();
  }

  // 5. Fetch all records from the backend
  loadComplianceRecords() {
    this.api.get<ComplianceRecord[]>('compliance').subscribe({
      next: (data) => this.records = data,
      error: (err) => console.error('Failed to load compliance records', err)
    });
  }

  toggleModal() {
    this.showModal = !this.showModal;
    if (!this.showModal) this.complianceForm.reset({status: 'Pending'});
  }

  submitCompliance() {
    if (this.complianceForm.valid) {
      // 6. Send data to backend
      // We don't generate the ID locally; let your DB/Spring Boot handle the ID and Date.
      this.api.post<ComplianceRecord>('compliance', this.complianceForm.value).subscribe({
        next: () => {
          this.loadComplianceRecords(); // Refresh the list
          this.toggleModal();           // Close the modal
          alert('Compliance record saved successfully!');
        },
        error: (err) => {
          console.error('Error saving record', err);
          alert('Failed to save record. Check backend connection.');
        }
      });
    }
  }
}
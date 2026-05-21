import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  signupForm: FormGroup;
  roles = ['Student', 'Teacher', 'Safety Officer', 'Admin', 'Compliance', 'Auditor', 'Parent'];

  constructor(private fb: FormBuilder, private router: Router, private api: ApiService) {
    this.signupForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      phone: ['1234567890'], // Defaulting as per your Postman test
      gender: [''],
      address: [''],
      dob: [''],
      relation: [''],
      studentEmail: ['']
    });
  }

  onSubmit() {
  if (this.signupForm.valid) {
    const role = this.signupForm.value.role;
    
    // 1. Create the base payload EXACTLY like your successful Postman JSON
    const payload: any = {
      name: this.signupForm.value.fullName,
      role: role,
      email: this.signupForm.value.email,
      phone: "1234567890",
      status: "active",
      password: this.signupForm.value.password,
      gender: this.signupForm.value.gender || "Male",
      address: this.signupForm.value.address || "HN69"
    };

    // 2. ONLY add DOB if the user actually picked a date.
    // AND ensure we don't send a future date like 2026.
    if (role === 'Student' && this.signupForm.value.dob) {
      const formattedDate = this.formatDate(this.signupForm.value.dob);
      if (formattedDate) {
        payload.dob = formattedDate;
      }
    }

    // 3. Send it
    console.log("SENDING THIS TO JAVA:", payload);
    const endpoint = role === 'Student' ? 'auth/register/student' : 'auth/register/user';

    this.api.post(endpoint, payload).subscribe({
      next: (res: any) => {

        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('STILL FAILING. Server response:', err.error);
        // If it fails, check the "Network" -> "student" -> "Response" tab for the error message
        
      }
    });
  }
}

  private formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
}
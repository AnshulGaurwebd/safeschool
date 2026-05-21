import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Auth } from '../../auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm: FormGroup;

  constructor(private fb: FormBuilder, private router: Router, private authService: Auth) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  // src/app/components/login/login.ts
onSignIn() {
  if (this.loginForm.valid) {
    this.authService.login(this.loginForm.value).subscribe({
      next: (res: any) => {
        console.log('Login Response:', res);

        // Extract raw data
        const data = res.user || res.data || res; 
        const token = res.token || data.token || data.accessToken;
        
        // Find the User ID for your data fetches
        const userId = data.id || data.userId || res.userId || res.id;

        if (token) {
          // 1. Decode the JWT to get the real role
          const payloadBase64 = token.split('.')[1];
          const decodedJson = JSON.parse(atob(payloadBase64));
          
          // 2. Clean the Role (Turns "ROLE_TEACHER" into "TEACHER")
          const rawRole = decodedJson.role || data.role || 'USER';
          const cleanRole = rawRole.replace('ROLE_', '').toUpperCase(); 
          const name = decodedJson.sub.split('@')[0];

          // 3. Save everything to LocalStorage
          localStorage.clear();
          localStorage.setItem('token', token);
          localStorage.setItem('role', cleanRole); 
          localStorage.setItem('name', name);
          
          // 4. RESTORE YOUR ORIGINAL ID LOGIC
          if (userId) {
            localStorage.setItem('userId', userId.toString());
          } else {
            console.warn("User ID missing! Defaulting to 9 so data fetches work.");
            localStorage.setItem('userId', '9'); 
          }

          // 5. Navigate without the "flash"
          const roleForRouting = cleanRole.toLowerCase();

          if (roleForRouting === 'student') {
            this.router.navigate(['/student']);
          } else if (roleForRouting === 'teacher') {
            this.router.navigate(['/teacher']);
          } else if (roleForRouting === 'admin') {
            this.router.navigate(['/admin']);
          } else if (roleForRouting === 'safety officer') {
            this.router.navigate(['/safety-officer']);
          } else {
            this.router.navigate(['/home']);
          }
        } else {
          
        }
      },
      error: (err) => {
        console.error('Login Error:', err);
        
      }
    });
  }
}
}

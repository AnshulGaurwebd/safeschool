import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class Auth {
  // Ensure this port matches your Spring Boot server (8080 or 8888)
  private apiUrl = 'http://localhost:8081'; 
  private loggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.loggedInSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (token) this.loggedInSubject.next(true);
    }
  }

  // src/app/auth.ts
login(credentials: any) {
  // 1. Matches @RequestMapping("/auth") and @PostMapping("/login")
  return this.http.post<any>(`http://localhost:8081/auth/login`, credentials).pipe(
    tap(response => {
      // 2. Access the data field from your SuccessResponseProjection
      console.log('Full Backend Response:', response);
      const authData = response.data; 

      if (isPlatformBrowser(this.platformId) && authData && authData.token) {
        localStorage.setItem('token', authData.token);
        localStorage.setItem('role', authData.role);
        this.loggedInSubject.next(true);
      }
    })
  );
}

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
    }
    this.loggedInSubject.next(false);
  }
}
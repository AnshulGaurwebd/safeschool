import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';

export const RoleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('token');
    const userRole = (localStorage.getItem('role') || '').toUpperCase();
    const url = state.url;

    if (!token) {
      router.navigate(['/login']);
      return false;
    }

    // STRICT STUDENT LOGIC
    if (userRole === 'STUDENT') {
      if (url.startsWith('/student')) return true;
      router.navigate(['/student']);
      return false;
    }

    // STRICT TEACHER LOGIC
    if (userRole === 'TEACHER') {
      if (url.startsWith('/teacher') || url.startsWith('/safety-training')) return true;
      router.navigate(['/teacher']);
      return false;
    }

    // EVERYONE ELSE (Admin, Safety Officer, etc.) gets full access
    return true;
  }
  
  return true; // SSR Fallback
};
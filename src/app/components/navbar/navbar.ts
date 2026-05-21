import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Auth } from '../../auth';
import { Observable } from 'rxjs';
import { NotificationService } from '../../services/notification.service';
@Component({
  selector: 'navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  isMenuOpen = false;
  isProfileMenuOpen = false;
  isLoggedIn$!: Observable<boolean>;
  userRole: string | null = null;
  userName: string | null = null; // New property for name
  isNotificationMenuOpen = false;
  notifications: any[] = [];
  unreadCount = 0;

  constructor(private authService: Auth, private router: Router, private notificationService: NotificationService, private cdr: ChangeDetectorRef) {}

  toggleNotifications() {
    this.isNotificationMenuOpen = !this.isNotificationMenuOpen;
    if (this.isNotificationMenuOpen) {
      this.unreadCount = 0; // Reset count when they open the menu
    }
  }
  clearNotifications() {
    this.notifications = [];
    this.unreadCount = 0;
    this.isNotificationMenuOpen = false;
  }

  ngOnInit() {
  this.isLoggedIn$ = this.authService.isLoggedIn$;
  
  this.isLoggedIn$.subscribe(loggedIn => {
    if (loggedIn) {
      this.userRole = localStorage.getItem('role'); 
      this.userName = localStorage.getItem('name');
      
      // 1. Get the current role safely
      const currentRole = (this.userRole || '').toUpperCase();
      
      // 2. NEW: Load past notifications from history!
      this.notifications = this.notificationService.getSavedNotifications(currentRole);
      
      // 3. Update the red bell icon count
      this.unreadCount = this.notifications.length;
      
      // 4. Start listening for live updates
      this.subscribeToNotifications();
    } else {
      this.userRole = null;
      this.userName = null;
      this.notifications = [];
      this.unreadCount = 0;
    }
  });
}
  subscribeToNotifications() {
  this.notificationService.notifications$.subscribe((notif: any) => {
    console.log("New notification received in Navbar:", notif);

    // 1. Force the role to uppercase to guarantee it matches 
    const currentRole = (this.userRole || '').toUpperCase();
    console.log("Current Navbar Role is:", currentRole);

    // 2. Logic for Staff (Admin, Teacher, etc.)
    const isStaffRole = currentRole === 'ADMIN' || 
                        currentRole === 'SAFETY OFFICER' || 
                        currentRole === 'TEACHER' || 
                        currentRole === 'AUDITOR' ||
                        currentRole === 'USER';

    if (isStaffRole && (notif.type === 'drill' || notif.type === 'incident' || notif.type === 'program')) {
      this.notifications.unshift(notif);
      this.unreadCount++;
      this.cdr.detectChanges();
    } 
    
    // 3. Logic for Students
    else if (currentRole === 'STUDENT' && notif.type === 'status') {
      this.notifications.unshift(notif);
      this.unreadCount++;
      this.cdr.detectChanges();
    }
  });
}

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleProfileMenu() {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  logout() {
    this.authService.logout();
    this.isProfileMenuOpen = false;
    this.isMenuOpen = false;
    this.notifications = [];
  this.unreadCount = 0;
  this.isNotificationMenuOpen = false;
    this.userRole = null;
    this.userName = null;
    this.router.navigate(['/login']);
  }
}
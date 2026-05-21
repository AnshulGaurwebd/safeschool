import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Notification {
  id: number;
  message: string;
  type: 'incident' | 'drill' | 'status' | 'program';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSource = new Subject<Notification>();
  notifications$ = this.notificationsSource.asObservable();

  // --- NEW: Load history from Local Storage ---
  getSavedNotifications(role: string): Notification[] {
    const saved = localStorage.getItem('app_notifications');
    if (saved) {
      const allNotifs: Notification[] = JSON.parse(saved);
      // Filter based on role so students don't see admin stuff
      if (role === 'STUDENT') {
        return allNotifs.filter(n => n.type === 'status');
      } else {
        return allNotifs.filter(n => n.type !== 'status');
      }
    }
    return [];
  }

  // --- NEW: Save to Local Storage before broadcasting ---
  private saveAndBroadcast(notif: Notification) {
    // 1. Get existing notifications
    const saved = localStorage.getItem('app_notifications');
    const allNotifs = saved ? JSON.parse(saved) : [];
    
    // 2. Add the new one to the front
    allNotifs.unshift(notif);
    
    // 3. Save back to storage
    localStorage.setItem('app_notifications', JSON.stringify(allNotifs));
    
    // 4. Broadcast live (for whoever is currently logged in)
    this.notificationsSource.next(notif);
  }

  notifyStatusChange(incidentId: any, newStatus: string) {
    this.saveAndBroadcast({
      id: Date.now(),
      message: `Your report #${incidentId} has been updated to: ${newStatus}`,
      type: 'status',
      timestamp: new Date()
    });
  }

  notifyAdminUpdate(type: string, title: string) {
    this.saveAndBroadcast({
      id: Date.now(),
      message: `New ${type} created: ${title}`,
      type: type as any,
      timestamp: new Date()
    });
  }
}
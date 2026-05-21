import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  // No technical stats needed here anymore! 
  // This is now a pure branding and navigation hub.
  
  features = [
    {
      icon: '🛡️',
      title: 'Incident Monitoring',
      description: 'Real-time tracking of safety reports to ensure immediate response across campus.'
    },
    {
      icon: '📋',
      title: 'Compliance Audits',
      description: 'Automated auditing tools for safety officers to maintain regulatory standards.'
    },
    {
      icon: '🎓',
      title: 'Safety Training',
      description: 'Educational resources and certifications for students and staff members.'
    }
  ];
}
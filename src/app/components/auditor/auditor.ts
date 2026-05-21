import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

interface Incident {
  id?: number | string;
  incidentId: number | string;
  type: string;
  location: string;
  severity: string;
  status: string;
}

@Component({
  selector: 'app-auditor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './auditor.html',
  styleUrl: './auditor.css'
})
export class Auditor implements OnInit {
  selectedIncidentId: string | number | null = null;
  incidents: Incident[] = [];
  selectedResolution: any = null;
  showDetailModal = false;
  isSearching = false;

  stats = {
    totalIncidents: 0,
    resolvedCases: 0,
    pendingAudit: 0
  };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadAuditData();
  }

  loadAuditData() {
    this.api.get<any>('incidents/').subscribe({
      next: (res) => {
        const data = res.data || res;
        this.incidents = data;
        this.stats.totalIncidents = data.length;
        this.stats.resolvedCases = data.filter((i: any) => i.status === 'Resolved').length;
        this.stats.pendingAudit = data.filter((i: any) => i.status !== 'Resolved').length;
      },
      error: (err) => console.error('Error fetching incidents', err)
    });
  }

  inspectResolution(incidentId: any) {
  if (incidentId === undefined || incidentId === null) return;
  this.selectedIncidentId = incidentId;

  this.isSearching = true;
  this.selectedResolution = null; 
  const idParam = incidentId.toString().trim();

  this.api.get<any>(`resolution/get/incident/${idParam}`).subscribe({
  next: (res) => {
    

    // 1. Handle the wrapper { success: true, data: ... }
    if (res && res.data) {
      if (Array.isArray(res.data)) {
        // Handle data as Array
        this.selectedResolution = res.data.length > 0 ? res.data[0] : null;
      } else {
        // Handle data as a single Object (This is your current case!)
        this.selectedResolution = res.data;
      }
    } 
    // 2. Fallback: Handle if the response is a direct array [...]
    else if (Array.isArray(res)) {
      this.selectedResolution = res.length > 0 ? res[0] : null;
    }
    // 3. Fallback: Handle if the response is a direct object { resolutionId: 1 }
    else if (res && (res.resolutionId || res.id)) {
      this.selectedResolution = res;
    } else {
      this.selectedResolution = null;
    }

    
    this.isSearching = false;
    this.showDetailModal = true;
  },
  error: (err) => {
    console.error('Audit Fetch Error:', err);
    this.selectedResolution = null;
    this.isSearching = false;
    this.showDetailModal = true;
  }
});
}
}
import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Login } from './components/login/login';
import { Dashboard } from './components/dashboard/dashboard';
import { Student } from './components/student/student';
import { Signup } from './components/signup/signup';
import { Compliance } from './components/compliance/compliance';
import { Auditor } from './components/auditor/auditor';
import { Admin } from './components/admin/admin';
import { SafetyOfficer } from './components/safety-officer/safety-officer';
import { Teacher } from './components/teacher/teacher';
import { Training } from './training/training';
import { RoleGuard } from './role.gaurd';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  
  // Apply Guard to all protected pages
  { path: 'student', component: Student, canActivate: [RoleGuard] },
  { path: 'teacher', component: Teacher, canActivate: [RoleGuard] },
  { path: 'safety-training', component: Training, canActivate: [RoleGuard] },
  { path: 'admin', component: Admin, canActivate: [RoleGuard] },
  { path: 'auditor', component: Auditor, canActivate: [RoleGuard] },
  { path: 'compliance', component: Compliance, canActivate: [RoleGuard] },
  { path: 'safety-officer', component: SafetyOfficer, canActivate: [RoleGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [RoleGuard] }
];

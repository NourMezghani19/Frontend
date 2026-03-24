import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../guards/auth.guard';
import { RoleGuard } from '../guards/role.guard';
import { LoginComponent } from './login/login.component';
import { UnauthorizedComponent } from './shared/unauthorized/unauthorized.component';

import { CreateAdminComponent } from './superadmin/create-admin/create-admin.component';
import { SaDashboardComponent } from './superadmin/sa-dashboard/sa-dashboard.component';
import { AdminsListComponent } from './superadmin/admins-list/admins-list.component';
import { SuperListComponent } from './superadmin/super-list/super-list.component';

import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';
import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';
import { ListeCoursComponent } from './admin/liste-cours/liste-cours.component';
import { ListeSessionsComponent } from './admin/liste-sessions/liste-sessions.component';

import { CreateCoursComponent } from './admin/create-cours/create-cours.component';

import { ListeCoachsComponent }  from './superadmin/coach/liste-coachs/liste-coachs.component';
import { CreateCoachComponent }  from './superadmin/coach/create-coach/create-coach.component';
import { UpdateCoachComponent }  from './superadmin/coach/update-coach/update-coach.component';
import { PlanifierSessionComponent } from './admin/planifier-session/planifier-session.component';
//import { CoursMembreComponent } from './membre/cours-membre/cours-membre.component';
import { CoursDetailsComponent } from './membre/cours-details/cours-details.component';
const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },

  {
    path: 'superadmin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SuperAdministrateur'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',     component: SaDashboardComponent },
      { path: 'admins',        component: AdminsListComponent },
      { path: 'super-list',   component: SuperListComponent },
      { path: 'admins/create', component: CreateAdminComponent },
      {path: 'coachs', component: ListeCoachsComponent},
      {path: 'coachs/create', component: CreateCoachComponent},
      {path: 'coachs/update/:id', component: UpdateCoachComponent},

    ]
  },

  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Administrateur'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',       component: AdminDashboardComponent },
      { path: 'membres',         component: MembresListComponent },
      { path: 'membres/create',  component: CreateMembreComponent },
      { path: 'cours', component: ListeCoursComponent },
      // ✅ AJOUTE CETTE LIGNE ICI
      { path: 'sessions', component: ListeSessionsComponent }, 
  
    ]
  },

  {
    path: 'membre',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Membre'] },
    children: [
      { path: '', redirectTo: 'profil', pathMatch: 'full' },
      { path: 'profil',         component: ProfilComponent },
      { path: 'edit',           component: EditProfilComponent },
      { path: 'change-password', component: ChangePasswordComponent },
      // { path: 'cours',    component: CoursMembreComponent },
      { path: 'cours/:id', component: CoursDetailsComponent },

    ]
  },
  
  // Gestion des cours
  { path: "admin/cours", component: ListeCoursComponent, canActivate:[AuthGuard] },
  { path: "admin/cours/create", component: CreateCoursComponent, canActivate:[AuthGuard] },

  // Gestion des sessions (Correction ici)
  { path: "admin/cours/:coursId/sessions", component: ListeSessionsComponent, canActivate:[AuthGuard] },
  
  // Planification
  { path: 'admin/sessions/planifier', component: PlanifierSessionComponent, canActivate:[AuthGuard] },
  // Dans votre fichier app-routing.module.ts, ajoutez cette ligne :
{ 
  path: "admin/cours/edit/:id", 
  component: CreateCoursComponent, 
  canActivate: [AuthGuard] 
},


];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {} 
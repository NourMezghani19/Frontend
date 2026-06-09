import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../guards/auth.guard';
import { RoleGuard } from '../guards/role.guard';
import { LoginComponent } from './login/login.component';
import { UnauthorizedComponent } from './shared/unauthorized/unauthorized.component';

//////-----super admin------/////////
import { CreateAdminComponent } from './superadmin/create-admin/create-admin.component';
import { SaDashboardComponent } from './superadmin/sa-dashboard/sa-dashboard.component';
import { AdminsListComponent } from './superadmin/admins-list/admins-list.component';
import { SuperListComponent } from './superadmin/super-list/super-list.component';
import { ListeCoachsComponent } from './superadmin/coach/liste-coachs/liste-coachs.component';
import { CreateCoachComponent } from './superadmin/coach/create-coach/create-coach.component';
import { UpdateCoachComponent } from './superadmin/coach/update-coach/update-coach.component';
import { CreateCoursComponent } from './superadmin/cours/create-cours/create-cours.component';
import { ListeCoursComponentsuper } from './superadmin/cours/liste-cours/liste-cours.component';
import { PlanifierSessionSaComponent } from './superadmin/sessions_cours/planifier-session-sa/planifier-session-sa.component';
import { ListeSessionsSaComponent } from './superadmin/sessions_cours/planifier-session-sa/liste-sessions-sa/liste-sessions-sa.component';
import { SalleInfoComponent } from './superadmin/salle-info/salle-info.component';

/////////---admin----/////////////////

import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';
import { ListeCoursComponent } from './admin/liste-cours/liste-cours.component';
import { ListeSessionsComponent } from './admin/liste-sessions/liste-sessions.component';

/////-----membre---////////////////

import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';


import { PlanningMembreComponent } from './membre/planning/planning.component';
import { SessionsDisponiblesComponent } from './membre/sessions-disponibles/sessions-disponibles.component';

import { EmploiDuTempsComponent } from './superadmin/emploi-du-temps/emploi-du-temps.component';
import { ListCoachComponent } from './membre/list-coach/list-coach.component';
import { HomeRedirectGuard } from 'src/guards/home-redirect.guard';
import { ListeReservationsComponent } from './admin/liste-reservations/liste-reservations.component';
import{ MembreSalleInfoComponent } from './membre/membre-salle-info/membre-salle-info.component';
import { PlansComponent } from './superadmin/plans/plans.component';
import { OffresComponent } from './membre/offres/offres.component';
import { ContactComponent } from './membre/contact/contact.component';
import { MessagesContactComponent } from './admin/messages-contact/messages-contact.component';
import { TemoignagesComponent } from './membre/temoignages/temoignages.component';
import { AdminAvisComponent } from './admin/admin-avis/admin-avis.component';
import { ReglementComponent } from './superadmin/reglement/reglement.component';
import { AccueilComponent } from './accueil/accueil.component';
import { EmploiSalleComponent } from './admin/emploi-salle/emploi-salle.component';
import { GestionSallesComponent } from './admin/gestion-salles/gestion-salles.component';
import { PaiementsListComponent } from './admin/paiements-list/paiements-list.component';
import { MesPaiementsComponent } from './membre/mes-paiements/mes-paiements.component';
import { MonAbonnementComponent } from './membre/mon-abonnement/mon-abonnement.component';
const routes: Routes = [
 { path: '', redirectTo: 'acceuil', pathMatch: 'full' },
{ path: 'acceuil', component: AccueilComponent },
{ path: 'auth/login', canActivate: [HomeRedirectGuard], component: LoginComponent },
{ path: 'login', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: 'unauthorized', component: UnauthorizedComponent },

  {
    path: 'superadmin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SuperAdministrateur'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: SaDashboardComponent },
      { path: 'admins', component: AdminsListComponent },
      { path: 'super-list', component: SuperListComponent },
      { path: 'admins/create', component: CreateAdminComponent },
      // Coachs
      {path:'emploi-du-temps', component: EmploiDuTempsComponent},

      { path: 'coachs', component: ListeCoachsComponent },
      { path: 'coachs/create', component: CreateCoachComponent },
      { path: 'coachs/update/:id', component: UpdateCoachComponent },

      // Cours Sprint 2 — SuperAdmin crée les cours

      { path: 'cours', component: ListeCoursComponentsuper },
      { path: 'cours/create', component: CreateCoursComponent },
      { path: 'cours/edit/:id', component: CreateCoursComponent },
      // APRÈS — composant SuperAdmin dédié (lecture seule)
      { path: 'cours/:coursId/sessions', component: ListeSessionsSaComponent },
      { path: 'sessions/planifier', component: PlanifierSessionSaComponent },
      { path: 'salle-info', component: SalleInfoComponent },
      { path: 'plans', component: PlansComponent },
      {path:'reglement', component: ReglementComponent}

    ]
  },

  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Administrateur'] },
    children: [
      { path: '', component: AdminDashboardComponent },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'membres', component: MembresListComponent },
      { path: 'membres/create', component: CreateMembreComponent },

      // Cours Sprint 2 — Admin gère les sessions
      { path: 'cours', component: ListeCoursComponent },
      { path: 'cours/:coursId/sessions', component: ListeSessionsComponent },

      { path: 'sessions', component: ListeSessionsComponent },
      { path: 'listereservation', component: ListeReservationsComponent },
      {path:'messages', component: MessagesContactComponent},
      {path:'avis', component: AdminAvisComponent},
      {path:'emploi-salle', component: EmploiSalleComponent},
      {path:'salles',component: GestionSallesComponent},
      { path: 'paiements', component: PaiementsListComponent,
  canActivate: [AuthGuard], data: { roles: ['Admin', 'SuperAdmin'] } },
    ],
  },

  {
    path: 'membre',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Membre'] },
    children: [
      { path: '', redirectTo: '/acceuil', pathMatch: 'full' },
      { path: 'profil', component: ProfilComponent },
      { path: 'edit', component: EditProfilComponent },
      { path: 'change-password', component: ChangePasswordComponent },
      { path: 'sessions-disponibles', component: SessionsDisponiblesComponent },
      { path: 'planning', component: PlanningMembreComponent },

      { path: 'list-coach', component: ListCoachComponent },
      { path: 'infos', component: MembreSalleInfoComponent },
      {path:'offres',component:OffresComponent},
      {path:'contact',component:ContactComponent},
      {path:'temoignages', component: TemoignagesComponent},
      { path: 'mon-abonnement', component: MonAbonnementComponent,
        canActivate: [AuthGuard], data: { roles: ['Membre'] } },
      { path: 'mes-paiements',  component: MesPaiementsComponent,
        canActivate: [AuthGuard], data: { roles: ['Membre'] } },


    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

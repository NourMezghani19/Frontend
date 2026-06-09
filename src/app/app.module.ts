import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NgChartsModule } from 'ng2-charts';
import { RouterModule } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AuthInterceptor } from '../interceptors/auth.interceptor';
import { LoginComponent } from './login/login.component';
import { UnauthorizedComponent } from './shared/unauthorized/unauthorized.component';

//////-----super admin------/////////
import { SaDashboardComponent } from './superadmin/sa-dashboard/sa-dashboard.component';
import { AdminsListComponent } from './superadmin/admins-list/admins-list.component';
import { CreateAdminComponent } from './superadmin/create-admin/create-admin.component';
import { SuperListComponent } from './superadmin/super-list/super-list.component';
import { SuperNavbarComponent } from './superadmin/super-navbar/super-navbar.component';

/////////---admin----/////////////////
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';
import { AdminNavbarComponent } from '@shared/navbar/navbar.component';

/////-----membre---////////////////
import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { NavbarComponent } from './membre/navbar/navbar.component';
import { CreateCoursComponent } from './superadmin/cours/create-cours/create-cours.component';
import { ListeSessionsComponent } from './admin/liste-sessions/liste-sessions.component';
import { ListeCoursComponent } from './admin/liste-cours/liste-cours.component';
import { ListeCoursComponentsuper } from './superadmin/cours/liste-cours/liste-cours.component';

import { ListeCoachsComponent } from './superadmin/coach/liste-coachs/liste-coachs.component';
import { CreateCoachComponent } from './superadmin/coach/create-coach/create-coach.component';
import { UpdateCoachComponent } from './superadmin/coach/update-coach/update-coach.component';
import { ListeSessionsSaComponent } from './superadmin/sessions_cours/planifier-session-sa/liste-sessions-sa/liste-sessions-sa.component';
import { PlanifierSessionSaComponent } from './superadmin/sessions_cours/planifier-session-sa/planifier-session-sa.component';
import { PlanningMembreComponent } from './membre/planning/planning.component';
import { EmploiDuTempsComponent } from './superadmin/emploi-du-temps/emploi-du-temps.component';
import { ListCoachComponent } from './membre/list-coach/list-coach.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';
import { SessionsDisponiblesComponent } from './membre/sessions-disponibles/sessions-disponibles.component';
import { ListeReservationsComponent } from './admin/liste-reservations/liste-reservations.component';
import { SalleInfoComponent } from './superadmin/salle-info/salle-info.component';
import { MembreSalleInfoComponent } from './membre/membre-salle-info/membre-salle-info.component';
import { PlansComponent } from './superadmin/plans/plans.component';
import { OffresComponent } from './membre/offres/offres.component';
import { ContactComponent } from './membre/contact/contact.component';
import { MessagesContactComponent } from './admin/messages-contact/messages-contact.component';
import { TemoignagesComponent } from './membre/temoignages/temoignages.component';
import { AdminAvisComponent } from './admin/admin-avis/admin-avis.component';
import { ReglementComponent } from './superadmin/reglement/reglement.component';
import { AccueilComponent } from './accueil/accueil.component';
import { VisitorNavbarComponent } from './visitor-navbar/visitor-navbar.component';
import { EmploiSalleComponent } from './admin/emploi-salle/emploi-salle.component';
import { GestionSallesComponent } from './admin/gestion-salles/gestion-salles.component';
import { PaiementsListComponent } from './admin/paiements-list/paiements-list.component';
import { MonAbonnementComponent } from './membre/mon-abonnement/mon-abonnement.component';
import { MesPaiementsComponent } from './membre/mes-paiements/mes-paiements.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    UnauthorizedComponent,
    SaDashboardComponent,
    AdminsListComponent,
    CreateAdminComponent,
    SuperListComponent,
    SuperNavbarComponent,
    AdminDashboardComponent,
    MembresListComponent,
    CreateMembreComponent,
    AdminNavbarComponent,
    ProfilComponent,
    EditProfilComponent,
    ChangePasswordComponent,
    NavbarComponent,
    CreateCoursComponent,
    ListeSessionsComponent,
    ListeCoursComponent,
    ListeCoachsComponent,
    CreateCoachComponent,
    UpdateCoachComponent,
    SessionsDisponiblesComponent,
    ListeCoursComponentsuper,
    ListeSessionsSaComponent,
    PlanifierSessionSaComponent,
    PlanningMembreComponent,
    EmploiDuTempsComponent,
    ListCoachComponent,
    ListeReservationsComponent,
    SalleInfoComponent,
    MembreSalleInfoComponent,
    PlansComponent,
    OffresComponent,
    ContactComponent,
    MessagesContactComponent,
    TemoignagesComponent,
    AdminAvisComponent,
    ReglementComponent,
    AccueilComponent,
    VisitorNavbarComponent,
    EmploiSalleComponent,
    GestionSallesComponent,
    PaiementsListComponent,
    MonAbonnementComponent,
    MesPaiementsComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    RouterModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    NgChartsModule,
    BrowserAnimationsModule,
    MatIconModule,
    MatTableModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

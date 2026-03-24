import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NgChartsModule } from 'ng2-charts';
import { RouterModule } from '@angular/router';

import{MatIconModule} from '@angular/material/icon';
import {MatTableModule} from '@angular/material/table';
import{MatInputModule} from '@angular/material/input';
import { MatFormFieldModule }  from '@angular/material/form-field';
import { MatSelectModule }     from '@angular/material/select';
import { MatButtonModule }     from '@angular/material/button';

import { AuthInterceptor } from '../interceptors/auth.interceptor';
import { LoginComponent } from './login/login.component';
import { UnauthorizedComponent } from './shared/unauthorized/unauthorized.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';

import { SaDashboardComponent } from './superadmin/sa-dashboard/sa-dashboard.component';
import { AdminsListComponent } from './superadmin/admins-list/admins-list.component';
import { CreateAdminComponent } from './superadmin/create-admin/create-admin.component';
import { SuperListComponent } from './superadmin/super-list/super-list.component';
import { SuperNavbarComponent } from './superadmin/super-navbar/super-navbar.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';
import { AdminNavbarComponent } from '@shared/navbar/navbar.component';
import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { NavbarComponent } from './membre/navbar/navbar.component';
import { CreateCoursComponent } from './admin/create-cours/create-cours.component';
import { ListeSessionsComponent } from './admin/liste-sessions/liste-sessions.component';
import { PlanifierSessionComponent } from './admin/planifier-session/planifier-session.component';
import { ListeCoursComponent } from './admin/liste-cours/liste-cours.component';

import { ListeCoachsComponent } from './superadmin/coach/liste-coachs/liste-coachs.component';
import { CreateCoachComponent } from './superadmin/coach/create-coach/create-coach.component';
import { UpdateCoachComponent } from './superadmin/coach/update-coach/update-coach.component';
//import { CoursMembreComponent } from './membre/cours-membre/cours-membre.component';
import { CoursDetailsComponent } from './membre/cours-details/cours-details.component';
import { ClickOutsideDirective } from './directives/click-outside.directive';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    UnauthorizedComponent,
    SaDashboardComponent, AdminsListComponent, CreateAdminComponent,SuperListComponent, SuperNavbarComponent,
    AdminDashboardComponent, MembresListComponent, CreateMembreComponent,AdminNavbarComponent,
    ProfilComponent, EditProfilComponent, ChangePasswordComponent, NavbarComponent, CreateCoursComponent, ListeSessionsComponent, PlanifierSessionComponent, ListeCoursComponent,
    ListeCoachsComponent, CreateCoachComponent, UpdateCoachComponent, 
    //CoursMembreComponent, 
    CoursDetailsComponent,ClickOutsideDirective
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
    MatButtonModule
   
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Mohamed
import { AuthInterceptor } from '../interceptors/auth.interceptor';
import { LoginComponent } from './login/login.component';
import { UnauthorizedComponent } from './shared/unauthorized/unauthorized.component';
import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';
import { NavbarComponent } from './membre/navbar/navbar.component';

// Farah
/*import { SaDashboardComponent } from './superadmin/dashboard/sa-dashboard.component';
import { AdminsListComponent } from './superadmin/admins-list/admins-list.component';
import { CreateAdminComponent } from './superadmin/create-admin/create-admin.component';

// Nour
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';

// Emna
import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';*/

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    UnauthorizedComponent,
    // Mohamed
    ProfilComponent, 
    EditProfilComponent, 
    ChangePasswordComponent,
    AdminDashboardComponent, 
    MembresListComponent, 
    CreateMembreComponent, NavbarComponent,
    // Farah
   /* SaDashboardComponent, AdminsListComponent, CreateAdminComponent,
    // Nour
    AdminDashboardComponent, MembresListComponent, CreateMembreComponent,
    // Emna
    ProfilComponent, EditProfilComponent, ChangePasswordComponent*/
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule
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

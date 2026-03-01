import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NgChartsModule } from 'ng2-charts';
import { RouterModule } from '@angular/router';

//Material
import{MatIconModule} from '@angular/material/icon';
import {MatTableModule} from '@angular/material/table';
import{MatInputModule} from '@angular/material/input';
import { MatFormFieldModule }  from '@angular/material/form-field';
import { MatSelectModule }     from '@angular/material/select';
import { MatButtonModule }     from '@angular/material/button';

// Mohamed
import { AuthInterceptor } from '../interceptors/auth.interceptor';
import { LoginComponent } from './login/login.component';
import { UnauthorizedComponent } from './shared/unauthorized/unauthorized.component';
import { ChangePasswordComponent } from './membre/change-password/change-password.component';

// Farah
import { SaDashboardComponent } from './superadmin/sa-dashboard/sa-dashboard.component';
import { AdminsListComponent } from './superadmin/admins-list/admins-list.component';
import { CreateAdminComponent } from './superadmin/create-admin/create-admin.component';
import { SuperListComponent } from './superadmin/super-list/super-list.component';
import { SuperNavbarComponent } from './superadmin/super-navbar/super-navbar.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

// Nour
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { MembresListComponent } from './admin/membres-list/membres-list.component';
import { CreateMembreComponent } from './admin/create-membre/create-membre.component';

// Emna
import { ProfilComponent } from './membre/profil/profil.component';
import { EditProfilComponent } from './membre/edit-profil/edit-profil.component';
import { NavbarComponent } from './shared/navbar/navbar.component';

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
    SaDashboardComponent, AdminsListComponent, CreateAdminComponent,SuperListComponent, SuperNavbarComponent,
    // Nour
    AdminDashboardComponent, MembresListComponent, CreateMembreComponent,
    // Emna
    ProfilComponent, EditProfilComponent, ChangePasswordComponent, NavbarComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    RouterModule, // <- ajouter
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

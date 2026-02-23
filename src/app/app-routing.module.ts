import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';
import { roleGuard } from '../guards/role.guard';

const routes: Routes = [
  //{ path: 'login',       component: LoginComponent },
  //{ path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Administrateur', 'SuperAdministrateur'] },
    children: [
      //{ path: 'dashboard', component: AdminDashboardComponent },
      //{ path: 'membres',   component: MembresListComponent },
    ]
  },
  {
    path: 'membre',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Membre'] },
    //component: MembreProfileComponent
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { GymBannerComponent } from './components/gym-banner/gym-banner.component';
import { LoginFormComponent } from './components/login-form/login-form.component';
import { LoginPageComponent } from './components/login-page/login-page.component';
import { ContactPageComponent } from './components/contact-page/contact-page.component';
import { ContactBannerComponent } from './components/contact-banner/contact-banner.component';
import { ContactFormComponent } from './components/contact-form/contact-form.component';
import { RegisterPageComponent } from './components/register-page/register-page.component';
import { RegisterBannerComponent } from './components/register-banner/register-banner.component';
import { RegisterFormComponent } from './components/register-form/register-form.component';

const routes: Routes = [
  { path: '', component: LoginPageComponent },
  { path: 'contact', component: ContactPageComponent },
  { path: 'register', component: RegisterPageComponent }
];

@NgModule({
  declarations: [
    AppComponent,
    GymBannerComponent,
    LoginFormComponent,
    LoginPageComponent,
    ContactPageComponent,
    ContactBannerComponent,
    ContactFormComponent,
    RegisterPageComponent,
    RegisterBannerComponent,
    RegisterFormComponent
  ],
  imports: [
    BrowserModule,
    ReactiveFormsModule,
    RouterModule.forRoot(routes)
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';

import { AppComponent } from './app.component';
import { HeaderComponent } from './shared/header/header.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { AppRoutingModule } from './app-routing.module';
import { HomeComponent } from './home/home.component';
import { SimplePageComponent } from './shared/simple-page/simple-page.component';
import { GetStartedComponent } from './get-started/get-started.component';
import { AdmissionFormComponent } from './m1-admission/admission-form/admission-form.component';
import { ProfileComponent } from './m1-admission/profile/profile.component';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { PsychologuesComponent } from './psychologues/psychologues.component';
import { CoachesComponent } from './coaches/coaches.component';
import { GroupesComponent } from './groupes/groupes.component';
import { ChatComponent } from './chat/chat.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { HistoriqueComponent } from './historique/historique.component';
import { AdminComponent } from './admin/admin.component';
import { SosComponent } from './sos/sos.component';
import { SpecialisteProfilComponent } from './specialiste-profil/specialiste-profil.component';
import { SpecialisteDashboardComponent } from './specialiste-dashboard/specialiste-dashboard.component';
import { ActivitesComponent } from './activites/activites.component';
import { EvenementsComponent } from './evenements/evenements.component';
import { ShellComponent } from './shared/shell/shell.component';

// Auth
import { AuthInterceptor } from './auth/auth.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    LoginComponent,
    RegisterComponent,
    HomeComponent,
    SimplePageComponent,
    GetStartedComponent,
    AdmissionFormComponent,
    ProfileComponent,
    ChatbotComponent,
    PsychologuesComponent,
    CoachesComponent,
    GroupesComponent,
    ChatComponent,
    DashboardComponent,
    HistoriqueComponent,
    AdminComponent,
    SosComponent,
    SpecialisteProfilComponent,
    SpecialisteDashboardComponent,
    ShellComponent,
    ActivitesComponent,
    EvenementsComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    CommonModule,
    AppRoutingModule,
  ],
  providers: [
    DatePipe,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

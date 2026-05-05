import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { HomeComponent } from './home/home.component';
import { GetStartedComponent } from './get-started/get-started.component';
import { SimplePageComponent } from './shared/simple-page/simple-page.component';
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

const routes: Routes = [
  { path: '',             component: HomeComponent },
  { path: 'get-started',  component: GetStartedComponent },
  { path: 'login',        component: LoginComponent,    data: { animation: 'login'  } },
  { path: 'signup',       component: RegisterComponent, data: { animation: 'signup' } },
  { path: 'formulaire',   component: AdmissionFormComponent },
  { path: 'profil',       component: ProfileComponent },
  { path: 'chatbot',      component: ChatbotComponent },
  { path: 'psychologues', component: PsychologuesComponent },
  { path: 'coaches',      component: CoachesComponent },
  { path: 'groupes',      component: GroupesComponent },
  { path: 'chat',         component: ChatComponent },
  { path: 'dashboard',    component: DashboardComponent },
  { path: 'historique',   component: HistoriqueComponent },
  { path: 'admin',        component: AdminComponent },
  { path: 'sos',          component: SosComponent },
  {
    path: 'about',
    component: SimplePageComponent,
    data: { title: 'À propos', description: 'Découvrez la mission d\'Ahna Maak.' }
  },
  {
    path: 'services',
    component: SimplePageComponent,
    data: { title: 'Services', description: 'Consultez les services disponibles.' }
  },
  {
    path: 'forgot-password',
    component: SimplePageComponent,
    data: { title: 'Mot de passe oublié', description: 'Réinitialisation bientôt disponible.' }
  },
  {
    path: 'terms',
    component: SimplePageComponent,
    data: { title: 'Conditions d\'utilisation', description: 'Conditions générales d\'utilisation.' }
  },
  {
    path: 'privacy',
    component: SimplePageComponent,
    data: { title: 'Confidentialité', description: 'Vos données sont protégées.' }
  },
  {
    path: '**',
    component: SimplePageComponent,
    data: { title: 'Page introuvable', description: 'Cette page n\'existe pas.' }
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

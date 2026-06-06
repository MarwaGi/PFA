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
import { AuthGuard } from './auth/auth.guard';
import { AdminGuard } from './auth/admin.guard';
import { SpecialisteProfilComponent } from './specialiste-profil/specialiste-profil.component';
import { SpecialisteDashboardComponent } from './specialiste-dashboard/specialiste-dashboard.component';
import { ActivitesComponent } from './activites/activites.component';
import { EvenementsComponent } from './evenements/evenements.component';

const routes: Routes = [
  // ── Routes publiques ──────────────────────────────────────────────────────
  { path: '',            component: HomeComponent },
  { path: 'get-started', component: GetStartedComponent },
  { path: 'login',       component: LoginComponent,    data: { animation: 'login'  } },
  { path: 'signup',      component: RegisterComponent, data: { animation: 'signup' } },

  // ── Routes protégées (nécessitent d'être connecté) ────────────────────────
  { path: 'formulaire',   component: AdmissionFormComponent, canActivate: [AuthGuard] },
  { path: 'profil',       component: ProfileComponent,       canActivate: [AuthGuard] },
  { path: 'chatbot',      component: ChatbotComponent,       canActivate: [AuthGuard] },
  { path: 'psychologues', component: PsychologuesComponent,  canActivate: [AuthGuard] },
  { path: 'coaches',      component: CoachesComponent,       canActivate: [AuthGuard] },
  { path: 'groupes',      component: GroupesComponent,       canActivate: [AuthGuard] },
  { path: 'activites',    component: ActivitesComponent,     canActivate: [AuthGuard] },
  { path: 'evenements',   component: EvenementsComponent,    canActivate: [AuthGuard] },
  { path: 'chat',         component: ChatComponent,          canActivate: [AuthGuard] },
  { path: 'dashboard',    component: DashboardComponent,     canActivate: [AuthGuard] },
  { path: 'historique',   component: HistoriqueComponent,    canActivate: [AuthGuard] },
  { path: 'admin',        component: AdminComponent,         canActivate: [AdminGuard] },
  { path: 'sos',          component: SosComponent,           canActivate: [AuthGuard] },
  { path: 'mon-profil-specialiste', component: SpecialisteProfilComponent, canActivate: [AuthGuard] },
  { path: 'mes-rdv',               component: SpecialisteDashboardComponent, canActivate: [AuthGuard] },

  // ── Pages statiques ───────────────────────────────────────────────────────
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

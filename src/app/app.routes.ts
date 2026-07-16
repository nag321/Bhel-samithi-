import { Routes } from '@angular/router';

import { BreakfastComponent } from './breakfast/breakfast.component';
import { ProvisionComponent } from './provision/provision.component';
import { HomeComponent } from './home/home.component';
import { ContactusComponent } from './contactus/contactus.component';
import { BalavikasComponent } from './balavikas/balavikas.component';
import { SlidersComponent } from './sliders/sliders.component';
import { NavbarComponent } from './navbar/navbar.component';
import { AboutusComponent } from './aboutus/aboutus.component';
import { MasterItemAdminComponent } from './master-item-admin/master-item-admin.component';
import { ProgramAdminComponent } from './program-admin/program-admin.component';
import { ProvisionHistoryComponent } from './provision-history/provision-history.component';
import { MasterBreakfastComponent } from './master-breakfast/master-breakfast.component';
import { UpdatesComponent } from './updates/updates.component';
import { AdminUpdatesComponent } from './admin-updates/admin-updates.component';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { DecorationComponent } from './decoration/decoration.component';
import { LoginComponent } from './login/login.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { authGuard } from './guards/auth.guard';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { StockHistoryComponent } from './stock-history/stock-history.component';
import { StockAuditComponent } from './stock-audit/stock-audit.component';
import { landingGuard } from './guards/landing.guard';

export const routes: Routes = [
    { 
        path: '', 
        loadComponent: () => import('./landing/landing.component').then(m => m.LandingComponent) 
      },
    
      // 2. Protected Public Routes: Must pass the Landing Animation first
      { 
        path: 'home', 
        canActivate: [landingGuard],
        loadComponent: () => import('./home/home.component').then(m => m.HomeComponent) 
      },
      { 
        path: 'aboutus', 
        canActivate: [landingGuard],
        loadComponent: () => import('./aboutus/aboutus.component').then(m => m.AboutusComponent) 
      },
      { 
        path: 'balvikas', 
        canActivate: [landingGuard], // You can add authGuard here too if Bal Vikas is private
        loadComponent: () => import('./balavikas/balavikas.component').then(m => m.BalavikasComponent) 
      },
      { 
        path: 'contactus', 
        canActivate: [landingGuard],
        loadComponent: () => import('./contactus/contactus.component').then(m => m.ContactusComponent) 
      },
    
      // 3. Auth Routes: User must have seen landing to Login/Reset
      { 
        path: 'login', 
        canActivate: [landingGuard],
        loadComponent: () => import('./login/login.component').then(m => m.LoginComponent) 
      },
      { 
        path: 'forgot-password', 
        canActivate: [landingGuard],
        loadComponent: () => import('./components/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) 
      },
      { 
        path: 'reset-password', 
        canActivate: [landingGuard],
        loadComponent: () => import('./reset-password/reset-password.component').then(m => m.ResetPasswordComponent) 
      },
    
      // 4. Admin Area: Double Protected (Must see Landing AND be Authenticated)
      {
        path: 'admin',
        canActivate: [landingGuard, authGuard],
        loadComponent: () => import('./admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        children: [
          { 
            path: 'dashboard', 
            loadComponent: () => import('./admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) 
          },
          { 
            path: 'user-management', 
            loadComponent: () => import('./user-management/user-management.component').then(m => m.UserManagementComponent),
            data: { roles: ['ROLE_SUPER_ADMIN'] } 
          },
          { 
            path: 'master-breakfast', 
            loadComponent: () => import('./master-breakfast/master-breakfast.component').then(m => m.MasterBreakfastComponent) 
          },
          { 
            path: 'updates', 
            loadComponent: () => import('./admin-updates/admin-updates.component').then(m => m.AdminUpdatesComponent) 
          },
          { 
            path: 'provisions', 
            loadComponent: () => import('./provision/provision.component').then(m => m.ProvisionComponent) 
          },
          { 
            path: 'provision-history', 
            loadComponent: () => import('./provision-history/provision-history.component').then(m => m.ProvisionHistoryComponent) 
          },
          { 
            path: 'programs', 
            loadComponent: () => import('./program-admin/program-admin.component').then(m => m.ProgramAdminComponent) 
          },
          { 
            path: 'breakfast-entry', 
            loadComponent: () => import('./breakfast/breakfast.component').then(m => m.BreakfastComponent) 
          },
          { 
            path: 'master', 
            loadComponent: () => import('./master-item-admin/master-item-admin.component').then(m => m.MasterItemAdminComponent) 
          },
          { 
            path: 'decoration', 
            loadComponent: () => import('./decoration/decoration.component').then(m => m.DecorationComponent) 
          },
          { 
            path: 'stock-history/:id/:name', 
            loadComponent: () => import('./stock-history/stock-history.component').then(m => m.StockHistoryComponent) 
          },
          { 
            path: 'school', 
            loadComponent: () => import('./school/school.component').then(m => m.SchoolComponent) 
          },
          { 
            path: 'stock-audit', 
            loadComponent: () => import('./stock-audit/stock-audit.component').then(m => m.StockAuditComponent) 
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
      },
      
      // 5. Catch-all: Redirect to root (Landing) instead of home to enforce animation
      { path: '**', redirectTo: '' }
];

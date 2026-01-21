import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const router = inject(Router);
  const authService = inject(AuthService);

  // Use a direct boolean check to avoid RxJS 'take' issues
  if (authService.isLoggedIn()) {
    
    // Role Check for Admin
    if (state.url.includes('/admin')) {
      if (authService.hasRole('ROLE_SUPER_ADMIN')) {
        return true;
      }
      return router.createUrlTree(['/home']);
    }
    return true;
  }

  return router.createUrlTree(['/login']);
};

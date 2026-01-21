import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const landingGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const navigation = router.getCurrentNavigation();

  
  if (navigation?.trigger === 'imperative') {
    return true; 
  }

  
  return router.createUrlTree(['/']);
};

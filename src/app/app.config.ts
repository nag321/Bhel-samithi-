import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { 
  HTTP_INTERCEPTORS, 
  provideHttpClient, 
  withFetch, 
  withInterceptors, 
  withInterceptorsFromDi 
} from '@angular/common/http';
import { authInterceptorFn } from './services/auth-interceptor.service';
import { NgChartsModule } from 'ng2-charts';
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), 
    provideClientHydration(), 
    provideAnimationsAsync(), 
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptorFn]) // Use the functional interceptor here
    ),
    importProvidersFrom(NgChartsModule)
  ]
};

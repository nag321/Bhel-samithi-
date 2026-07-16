import { isPlatformBrowser } from '@angular/common';
import { HttpEvent, HttpHandler, HttpInterceptor,  HttpRequest } from '@angular/common/http';
import { inject, Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpInterceptorFn } from '@angular/common/http';



// auth.interceptor.ts
export const authInterceptorFn: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  
  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('auth-token'); 
    
    if (token) {
      // 1. Start with Authorization
      let headers = req.headers.set('Authorization', `Bearer ${token}`);

      // 2. ONLY add Content-Type if the request is NOT a file upload (FormData)
      if (!(req.body instanceof FormData)) {
        headers = headers.set('Content-Type', 'application/json');
      }
      
      // 3. Keep Accept as JSON
      headers = headers.set('Accept', 'application/json');

      const cloned = req.clone({ headers });
      
      console.log('Interceptor: Attached token to request:', req.url);
      return next(cloned);
    }
  }

  return next(req);
};

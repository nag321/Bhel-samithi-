import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';


const AUTH_API = 'http://localhost:8080/api/auth/';
@Injectable({
  providedIn: 'root'
})


export class AuthService {
  

  
  private http = inject(HttpClient);
  private router = inject(Router);

  // BehaviorSubject tracks the login state throughout the app
  private authStatus$ = new BehaviorSubject<boolean>(this.hasToken());

  /**
   * LOGIN
   * We don't use take(1) here because HttpClient calls complete automatically.
   */
  login(credentials: any): Observable<any> {
    return this.http.post(AUTH_API + 'signin', credentials).pipe(
      tap((res: any) => {
        this.setSession(res);
        this.authStatus$.next(true); // Notify all listeners
      })
    );
  }

  /**
   * LOGOUT
   */
  logout(): void {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('auth-user');
    this.authStatus$.next(false);
    this.router.navigate(['/login']);
  }

  /**
   * SESSION MANAGEMENT
   */
  private setSession(authResult: any): void {
    // IMPORTANT: Ensure 'accessToken' matches your Backend JwtResponse field name
    if (authResult.accessToken) {
      localStorage.setItem('auth-token', authResult.accessToken);
      localStorage.setItem('auth-user', JSON.stringify(authResult));
    }
  }

  // Purely checks if a token exists (Synchronous for Guard)
  isLoggedIn(): boolean {
    return this.hasToken();
  }

  // Observable version for UI components (e.g., hiding/showing Nav items)
  get isLoggedIn$() {
    return this.authStatus$.asObservable();
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('auth-token');
  }

  /**
   * ROLE MANAGEMENT
   */
  getUserRoles(): string[] {
    const userJson = localStorage.getItem('auth-user');
    if (!userJson) return [];
    try {
      const user = JSON.parse(userJson);
      // Ensure 'roles' matches the key sent by your Spring Boot JwtResponse
      return user.roles || [];
    } catch (e) {
      return [];
    }
  }

  hasRole(role: string): boolean {
    const roles = this.getUserRoles();
    return roles.includes(role);
  }

  getToken(): string | null {
    return localStorage.getItem('auth-token');
  }

  /**
   * PASSWORD RECOVERY
   */
  forgotPassword(email: string): Observable<any> {
    return this.http.post(AUTH_API + 'forgot-password', { email });
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post(AUTH_API + 'reset-password', { token, newPassword });
  }

  validateResetToken(token: string): Observable<any> {
    // We use a GET request to verify the token before showing the form
    return this.http.get(`${AUTH_API}validate-reset-token`, {
      params: { token: token }
    });
  }


}

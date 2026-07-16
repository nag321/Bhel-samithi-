import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ CommonModule,FormsModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent {
  token: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  message: string = '';
  isError: boolean = false;
  loading: boolean = false;

  constructor(
    private route: ActivatedRoute, 
    private http: HttpClient, 
    private router: Router,
    private authService: AuthService // Ensure this is injected
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    
    if (!this.token) {
      this.message = "Invalid reset link. Please request a new one.";
      this.isError = true;
    } else {
      // Logic to validate token with backend goes here
    }
  } // <--- MAKE SURE THIS BRACE CLOSES ngOnInit

  // THIS FUNCTION MUST BE OUTSIDE ngOnInit
  onResetPassword(): void {
    if (this.newPassword !== this.confirmPassword) {
      this.message = "Passwords do not match!";
      this.isError = true;
      return;
    }

    this.loading = true;
    this.http.post('http://localhost:8080/api/auth/reset-password', {
      token: this.token,
      newPassword: this.newPassword
    }).subscribe({
      next: (res: any) => {
        this.message = "Success! Password updated. Redirecting to login...";
        this.isError = false;
        setTimeout(() => this.router.navigate(['/login']), 3000);
      },
      error: (err) => {
        this.message = err.error || "Reset failed. Link may be expired.";
        this.isError = true;
        this.loading = false;
      }
    });
  }

}

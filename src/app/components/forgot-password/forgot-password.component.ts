import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  email: string = '';
  message: string = '';
  isError: boolean = false;
  loading: boolean = false;

  constructor(private authService: AuthService) {}

  onForgotPassword() {
    this.loading = true;
    this.message = '';
    
    // Using the AuthService to call the backend
    this.authService.forgotPassword(this.email).subscribe({
      next: (res) => {
        this.message = "If this email exists, a reset link has been sent.";
        this.isError = false;
        this.loading = false;
      },
      error: (err) => {
        this.message = "An error occurred. Please try again later.";
        this.isError = true;
        this.loading = false;
      }
    });
  }

}

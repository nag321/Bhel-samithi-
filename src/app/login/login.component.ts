import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginData = { username: '', password: '' };
  errorMessage = '';
  loading = false;
  returnUrl: string = '/admin/dashboard';

  constructor(
    private authService: AuthService, 
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Check if there is a redirect URL in the parameters
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';
  }

  onLogin(form: NgForm): void {
    if (form.invalid) {
      this.errorMessage = "Please fill in all fields.";
      return;
    }

    this.loading = true;
    this.errorMessage = ''; 
  
    this.authService.login(this.loginData).subscribe({
      next: (data) => {
        this.loading = false;
        
        // Ensure the roles include ROLE_SUPER_ADMIN from your MongoDB
        if (data.roles && data.roles.includes('ROLE_SUPER_ADMIN')) {
          console.log('Admin login successful, redirecting to:', this.returnUrl);
          this.router.navigateByUrl(this.returnUrl);
        } else {
          // Handle other roles or unauthorized access
          this.errorMessage = "Access Denied: Admin privileges required.";
        }
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 401) {
          this.errorMessage = "Invalid username or password.";
        } else {
          this.errorMessage = "Server error. Please try again later.";
        }
        console.error('Login Error:', err);
      }
    });
  }

  onClose(): void {
    this.router.navigate(['/home']);
  }

}

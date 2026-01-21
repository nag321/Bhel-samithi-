import { Component } from '@angular/core';
import { UserManagementService } from '../user-management.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent {
  form: any = {
    username: '',
    email: '',
    password: '',
    department: '' // This maps to your Spring Boot logic
  };
  
  message = '';
  isError = false;

  constructor(private userService: UserManagementService) {}

  onSubmit() {
    this.userService.createAdmin(this.form).subscribe({
      next: (res) => {
        this.message = "Success: " + res;
        this.isError = false;
        this.form = { username: '', email: '', password: '', department: '' }; // Clear form
      },
      error: (err) => {
        this.message = "Error: " + (err.error || "Could not create user");
        this.isError = true;
      }
    });
  }

}

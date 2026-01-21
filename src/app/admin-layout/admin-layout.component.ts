import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';

import { AuthService } from '../services/auth.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,

  imports: [CommonModule,RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent {
  isSidebarCollapsed = false;
  isUserMenuOpen = false;
  activePageTitle = 'Dashboard';
  currentRoute = 'dashboard';


  constructor(private router: Router) {}
  // 2. Add the toggle method for the sidebar
  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  // 3. Add the toggle method for the user profile dropdown
  toggleUserMenu(event: Event) {
    event.stopPropagation(); // Prevents the click from reaching the document listener
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  // 4. Add the Reset Password method
  resetPassword() {
    console.log('Navigate to reset password or open modal');
    this.router.navigate(['/reset-password']);
  }

  // 5. Add Logout method
  logout() {
    localStorage.removeItem('token'); // Remove your auth identifier
    localStorage.clear(); // Optional: clear everything
    this.router.navigate(['/'],{ skipLocationChange: true });// Redirect to login
  }

  // 6. Close the dropdown if the user clicks anywhere else on the screen
  // @HostListener('document:click', ['$event'])
  onDocumentClick() {
    this.isUserMenuOpen = false;
  }

  updateTitle(title: string) { this.activePageTitle = title; }

  navTo(page: string) {
    this.isUserMenuOpen = false;
    
    // Use the full path for your admin child routes
    const targetPath = `/admin/${page}`;
    
    this.router.navigate([targetPath], { 
      skipLocationChange: true // This keeps the URL as localhost:4200
    });
  }

}

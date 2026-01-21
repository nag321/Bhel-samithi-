import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { TempleUpdate, TempleUpdateService } from '../temple-update.service';
import { UpdateToggleService } from '../update-toggle.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  updates: any[] = [];
  isMenuOpen: boolean = false;
   // Fixes "isMenuOpen does not exist"
   showBadge = true;
  private router = inject(Router);
  constructor(
    private updateService: TempleUpdateService,
    private toggleService: UpdateToggleService
  ) {}

  ngOnInit(): void {
    this.updateService.updates$.subscribe({
      next: (data) => {
        
        this.updates = data;
      },
     
    });



    this.toggleService.unreadUpdates$.subscribe(unread => {
      this.showBadge = unread;
    });
  }

  // Bell click logic
  toggleUpdates(): void {
    this.toggleService.toggle();
  }

  // Hamburger menu logic
  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  navigateTo(path: string) {
    this.isMenuOpen = false; 
    
    this.router.navigate([path], { 
      skipLocationChange: true, 
      state: { fromInternal: true }
    });
  }

}

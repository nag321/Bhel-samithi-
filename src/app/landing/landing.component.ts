import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent {
  isFading = false;
  private router = inject(Router);

  ngOnInit(): void {
    // 1. Start fading at 1.5 seconds
    setTimeout(() => {
      this.isFading = true;
    }, 1500);

    // 2. Navigate to home at 2 seconds
    setTimeout(() => {
      // Set the flag in sessionStorage
      sessionStorage.setItem('landing_done', 'true');
      
      // Pass 'fromLanding' state to bypass the Guard
      this.router.navigate(['/home'], { 
        skipLocationChange: true,
        state: { fromLanding: true } });
    }, 2000);
  }

}

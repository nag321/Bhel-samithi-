import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { LandingComponent } from '../landing/landing.component';
import { HomeComponent } from '../home/home.component';

@Component({
  selector: 'app-app-shell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css'
})
export class AppShellComponent {
  showHome = false;

  onAnimationDone() {
    this.showHome = true;
  }

}

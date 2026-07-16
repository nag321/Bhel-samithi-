import { Component } from '@angular/core';
import { SlidersComponent } from '../sliders/sliders.component';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { UpdatesComponent } from '../updates/updates.component';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, 
    SlidersComponent,NavbarComponent,FooterComponent,UpdatesComponent

  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  
})
export class HomeComponent  {
  sevaIndex = 0;
  totalSevaSlides = 4;

  narayanaIndex = 0;
  totalNarayanaSlides = 3;

  moveSeva(direction: number) {
    this.sevaIndex = (this.sevaIndex + direction + this.totalSevaSlides) % this.totalSevaSlides;
  }
  


   // Assuming you have narayana-seva-1.jpg, -2.jpg, -3.jpg

  moveNarayana(direction: number) {
    this.narayanaIndex = (this.narayanaIndex + direction + this.totalNarayanaSlides) % this.totalNarayanaSlides;
  }
  }


 
 
  
  



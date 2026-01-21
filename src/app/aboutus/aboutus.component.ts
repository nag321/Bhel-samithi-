import { CommonModule } from '@angular/common';
import { Component} from '@angular/core';
import { SlidersComponent } from '../sliders/sliders.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { UpdatesComponent } from '../updates/updates.component';

@Component({
  selector: 'app-aboutus',
  standalone: true,
  imports: [CommonModule,SlidersComponent,NavbarComponent,UpdatesComponent],
  templateUrl: './aboutus.component.html',
  styleUrl: './aboutus.component.css'
})
export class AboutusComponent{

  }

 



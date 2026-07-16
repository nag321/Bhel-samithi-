import { CommonModule } from '@angular/common';
import { Component} from '@angular/core';
import { SlidersComponent } from '../sliders/sliders.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { UpdatesComponent } from '../updates/updates.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-aboutus',
  standalone: true,
  imports: [CommonModule,SlidersComponent,NavbarComponent,UpdatesComponent,FooterComponent],
  templateUrl: './aboutus.component.html',
  styleUrl: './aboutus.component.css'
})
export class AboutusComponent{

  }

 



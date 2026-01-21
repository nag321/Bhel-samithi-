import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { SlidersComponent } from '../sliders/sliders.component';
import { UpdatesComponent } from '../updates/updates.component';

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [CommonModule,NavbarComponent,SlidersComponent,UpdatesComponent],
  templateUrl: './contactus.component.html',
  styleUrl: './contactus.component.css'
})
export class ContactusComponent {

}

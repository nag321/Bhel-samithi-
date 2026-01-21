
import { Component,  OnInit } from '@angular/core'; 
import { CommonModule } from '@angular/common';                    
import { SlidersComponent } from '../sliders/sliders.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { UpdatesComponent } from '../updates/updates.component';

  @Component({
  selector: 'app-balavikas',
  standalone: true,  // Set to true if you are using Angular 17+
  imports: [CommonModule,SlidersComponent,NavbarComponent,UpdatesComponent],
  templateUrl: './balavikas.component.html',
  styleUrl: './balavikas.component.css',
})
export class BalavikasComponent   {
  // images: string[] = [
  //   'assets/images/N5.png' 
  // ];
  currentIndex: number = 0;

  // GALLERY SECTION
  galleryImages: string[] = [
    
    'assets/images/N1.png',
    'assets/images/N2.png',
   
  ];
  galleryIndex: number = 0;

  // ngOnInit(): void {
  //   // Only auto-slide if there's more than one image
  //   if (this.images.length > 1) {
  //     setInterval(() => this.nextSlide(), 5000);
  //   }
  // }

  // Hero Slider Logic
  // nextSlide() {
  //   this.currentIndex = (this.currentIndex + 1) % this.images.length;
  // }

  // prevSlide() {
  //   this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
  // }

  // Gallery Slider Logic
  moveGallery(direction: number) {
    const total = this.galleryImages.length;
    this.galleryIndex = (this.galleryIndex + direction + total) % total;
  }
  centersList = [
    { sNo: 1, location: 'Beeramguda', centreName: 'BHEL Metro Enclave', guru: 'Smt. Komala', timings: 'Sunday 9 am', mobile: '9640333xxx' },
    { sNo: 2, location: 'BHEL', centreName: 'Near Ramalayam, Old MIG', guru: 'Smt. Sai Monika', timings: 'Sunday 9 am', mobile: '9032838xxx' },
    { sNo: 3, location: 'BHEL', centreName: 'Sathya Sai Seva Mandir', guru: 'Kum. Susila & Smt. Swathi Patel', timings: 'Saturday 5 pm', mobile: '9440724xxx' },
    { sNo: 4, location: 'BHEL', centreName: 'New MIG, Vidhyuth Nagar', guru: 'Smt. Bhramaramba', timings: 'Saturday 04:30 pm', mobile: '8008911xxx' },
    { sNo: 5, location: 'BHEL', centreName: 'Madhava Nagar, HIG', guru: 'Smt. Sridevi & Smt. Uma', timings: 'Tuesday', mobile: '9848357xxx' },
    { sNo: 6, location: 'Chandanagar', centreName: 'Near Nagarjuna School', guru: 'Kum. Sowjanya', timings: 'Sunday 11 am', mobile: '8106260xxx' },
    { sNo: 7, location: 'Chandanagar', centreName: 'Annapurna Enclave', guru: 'Sri. Santosh Rangula', timings: 'Sunday 10 am', mobile: '9849718xxx' },
    { sNo: 8, location: 'Duvvagunta', centreName: 'Duvvagunta Village', guru: 'Smt. Komala', timings: 'Contact Guru', mobile: '9030026xxx' },
    { sNo: 9, location: 'Lingampally', centreName: 'Lingampally', guru: 'Smt. Swetha Murali', timings: 'Sunday 11 am', mobile: '9740200xxx' },
    { sNo: 10, location: 'Madinaguda', centreName: 'My Home Jewel', guru: 'Smt. Deepika', timings: 'Thursday 6 pm', mobile: '9493055xxx' },
    { sNo: 11, location: 'Nallagandla', centreName: 'Aparna Cyber Life', guru: 'Smt. A.V.S. Sireesha', timings: 'Friday 06:30 pm', mobile: '9030026xxx' },
    { sNo: 12, location: 'Nallagandla', centreName: 'Aparna Cyber Life', guru: 'Smt. Padmini Devi', timings: 'Sunday 11 am', mobile: '9480938xxx' },
    { sNo: 13, location: 'Osman Nagar', centreName: 'BEMMAC Society', guru: 'Smt. Chandrakala', timings: 'Friday 5 pm', mobile: '7382617xxx' },
    { sNo: 14, location: 'Tellapur', centreName: 'Rajapushpa Greendale', guru: 'Smt. Samatha Saketh', timings: 'Sunday 10 am', mobile: '9177751xxx' }
  ];

  // Vidya Jyothi School data
  schoolsList = [
    { location: 'Chandanagar', school: 'Primary School', guru: 'Sri Mahidhar', timings: 'Saturday' },
    { location: 'Chandanagar', school: 'Primary School', guru: 'Sri Vara Prasad', timings: 'Saturday' },
    { location: 'Lingampally', school: 'Primary School', guru: 'Sri. Santosh', timings: 'Saturday' }
  ];

  locateOnMap(item: any) {
    const query = encodeURIComponent(`${item.centreName || item.school}, ${item.location}, Hyderabad`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  }
  

}

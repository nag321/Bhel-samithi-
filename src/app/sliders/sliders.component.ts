
import { Component,OnInit, OnDestroy,Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule ,isPlatformBrowser} from '@angular/common';


@Component({
  selector: 'app-sliders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sliders.component.html',
  styleUrl: './sliders.component.css'
})
export class SlidersComponent  implements OnInit, OnDestroy{

  currentIndex: number = 0;
  totalSlides: number = 4;
  intervalId: any;

  images = [
    'assets/images/N4 .png',
    'assets/images/N6.png',
    'assets/images/N2.png',
    'assets/images/N5.png'
    
     // add your other images here
    
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit() {
    // Only start the timer if we are in the browser to avoid Error 4002
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoPlay();
    }
  }

  startAutoPlay() {
    this.intervalId = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.totalSlides;
  }

  prevSlide() {
    this.currentIndex = (this.currentIndex - 1 + this.totalSlides) % this.totalSlides;
    this.resetTimer();
  }

  goToSlide(index: number) {
    this.currentIndex = index;
    this.resetTimer();
  }

  resetTimer() {
    if (isPlatformBrowser(this.platformId) && this.intervalId) {
      clearInterval(this.intervalId);
      this.startAutoPlay();
    }
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}


import { Component,ElementRef,Inject, PLATFORM_ID, QueryList, ViewChildren } from '@angular/core';
import { CommonModule ,isPlatformBrowser} from '@angular/common';


@Component({
  selector: 'app-sliders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sliders.component.html',
  styleUrl: './sliders.component.css'
})
export class SlidersComponent  {
  slides = [
    { type: 'video', src: 'assets/images/Dharsan.mp4' },
    { type: 'image', src: 'assets/images/N4.png' }
  ];

  currentIndex = 0;

  // This finds the <video> tag in your HTML
  @ViewChildren('videoPlayer') videoPlayers!: QueryList<ElementRef<HTMLVideoElement>>;

  ngAfterViewInit() {
    // Force the video to play as soon as the page loads
    this.playCurrentVideo();
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.slides.length;
    this.playCurrentVideo();
  }

  prevSlide() {
    this.currentIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
    this.playCurrentVideo();
  }

  private playCurrentVideo() {
    // Wait a tiny bit for the slide transition to start
    setTimeout(() => {
      this.videoPlayers.forEach((player, index) => {
        const video = player.nativeElement;
        if (index === this.currentIndex) {
          video.muted = true; // Extra insurance for autoplay
          video.play().catch(err => console.log("Autoplay blocked, waiting for user click"));
        } else {
          video.pause();
        }
      });
    }, 100);
  }
  }





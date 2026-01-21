import { Component } from '@angular/core';
import { TempleUpdate, TempleUpdateService } from '../temple-update.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UpdateToggleService } from '../update-toggle.service';

@Component({
  selector: 'app-updates',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './updates.component.html',
  styleUrl: './updates.component.css'
})
export class UpdatesComponent {
  updates: TempleUpdate[] = [];
  isOpen = false;
  isNew: boolean = true;

  constructor(
    private updateService: TempleUpdateService,
    private toggleService: UpdateToggleService
  ) {}

  ngOnInit(): void {
    this.loadUpdates();
    this.updateService.updates$.subscribe({
      next: (data) => {
        
        this.updates = data;
      },
       
    });
  
    // Keep your toggle logic
    if(this.toggleService) {
       this.toggleService.drawerOpen$.subscribe(state => this.isOpen = state);
    }

    this.toggleService.unreadUpdates$.subscribe(state => this.isNew = state);
  
  this.toggleService.drawerOpen$.subscribe(isOpen => {
    this.isOpen = isOpen;
    if (isOpen) {
      // Small delay to let the user actually see the "New" tags before they vanish
      setTimeout(() => this.toggleService.markAsRead(), 2000);
    }
  });






  }

  loadUpdates() {
    this.updateService.getLatest().subscribe(data => this.updates = data);
  }

  toggleDrawer() {
    this.toggleService.toggle();
  }

  // Converts 18:00 to 06:00 PM for the UI
  convertTo12Hour(time: string): string {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    let h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${minutes} ${ampm}`;
  }



  getTimeAgo(date: any): string {
    if (!date) return '';
    const seconds = Math.floor((+new Date() - +new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    const intervals: { [key: string]: number } = {
      'year': 31536000,
      'month': 2592000,
      'week': 604800,
      'day': 86400,
      'hour': 3600,
      'minute': 60
    };
    let counter;
    for (const i in intervals) {
      counter = Math.floor(seconds / intervals[i]);
      if (counter > 0) {
        return counter === 1 ? `${counter} ${i} ago` : `${counter} ${i}s ago`;
      }
    }
    return 'Just now';
  }






}

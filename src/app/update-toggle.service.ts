import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UpdateToggleService {

  // False means drawer is closed by default
  private drawerOpen = new BehaviorSubject<boolean>(false);
  drawerOpen$ = this.drawerOpen.asObservable();

  private hasUnreadUpdates = new BehaviorSubject<boolean>(true);
unreadUpdates$ = this.hasUnreadUpdates.asObservable();

  toggle() {
    const newState = !this.drawerOpen.value;
    this.drawerOpen.next(newState);
    
    if (newState === true) {
      this.markAsRead();
    }
  }

  open() {
    this.drawerOpen.next(true);
    this.markAsRead();
  }

  close() {
    this.drawerOpen.next(false);
  }

  markAsRead() {
    this.hasUnreadUpdates.next(false);
    localStorage.setItem('lastUpdateViewed', new Date().toISOString());
  }
  
  // Call this when new data is actually fetched in TempleUpdateService
  setNewUpdatesAvailable() {
    this.hasUnreadUpdates.next(true);
  }
}

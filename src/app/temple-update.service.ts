import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface TempleUpdate {
  id?: string;
  title: string;
  description: string;
  session: 'MORNING' | 'EVENING' | 'FULL_DAY';
  eventDate: string;
  startTime: string;
  endTime: string;
  bannerUrl?: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TempleUpdateService {

  private apiUrl = 'http://localhost:8080/api/temple-updates';
  
  // 1. Create the BehaviorSubject to hold data
  private updatesSubject = new BehaviorSubject<TempleUpdate[]>([]);
  
  // 2. Expose it as an Observable for components to listen to
  updates$ = this.updatesSubject.asObservable();

  constructor(private http: HttpClient) { 
    // Initial load when the app starts
    this.refreshUpdates();
  }

  /**
   * Fetches data from API and pushes it into the BehaviorSubject
   */
  refreshUpdates(): void {
    this.http.get<TempleUpdate[]>(`${this.apiUrl}/latest`).subscribe(data => {
      this.updatesSubject.next(data);
    });
  }

  // Keep this for backward compatibility if needed, 
  // but components should use updates$ stream instead
  getLatest(): Observable<TempleUpdate[]> {
    return this.http.get<TempleUpdate[]>(`${this.apiUrl}/latest`).pipe(
      tap(data => this.updatesSubject.next(data))
    );
  }

  // When saving or deleting, call refreshUpdates() to update all components instantly
  saveUpdate(update: TempleUpdate): Observable<TempleUpdate> {
    return this.http.post<TempleUpdate>(this.apiUrl, update).pipe(
      tap(() => this.refreshUpdates())
    );
  }

  
 update(id: string, update: TempleUpdate): Observable<TempleUpdate> {
  return this.http.put<TempleUpdate>(`${this.apiUrl}/${id}`, update);
}

  deleteUpdate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.refreshUpdates())
    );
  }
}

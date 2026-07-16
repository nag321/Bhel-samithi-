import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ToastMessage {
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  private toastSubject = new Subject<ToastMessage>();
  toastState$ = this.toastSubject.asObservable();

  show(title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') {
    this.toastSubject.next({ title, message, type });
  }
}

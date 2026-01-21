import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private apiUrl = 'http://localhost:8080/api/email';

  constructor(private http: HttpClient) { }

  // Calls the PostMapping endpoint we created earlier
  sendTestAlert(): Observable<string> {
    return this.http.post(`${this.apiUrl}/test-alert`, {}, { responseType: 'text' });
  }
}

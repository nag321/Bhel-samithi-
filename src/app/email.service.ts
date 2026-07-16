import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private apiUrl = 'http://localhost:8080/api/email';

  constructor(private http: HttpClient) { }

  /** * Sends a low stock alert to the backend.
   * payload matches the parameters in your Java EmailServiceImpl
   */
  sendLowStockAlert(payload: { 
    itemName: string, 
    category: string, 
    currentStock: number, 
    unit: string 
  }): Observable<string> {
    return this.http.post(`${this.apiUrl}/low-stock-alert`, payload, { responseType: 'text' });
  }

  /** Keep your simple test method if you just want to ping the server */
  sendTestAlert(): Observable<string> {
    return this.http.post(`${this.apiUrl}/test-alert`, {}, { responseType: 'text' });
  }
}

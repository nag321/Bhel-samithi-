import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DecorationService {

  private apiUrl = 'http://localhost:8080/api/decorations';

  constructor(private http: HttpClient) {}

  getHistory(start: string, end: string): Observable<any[]> {
    let params = new HttpParams();
    
    // Only append if values actually exist
    if (start) params = params.set('start', start);
    if (end) params = params.set('end', end);
    
    return this.http.get<any[]>(`${this.apiUrl}/history`, { params });
}

  // decoration.service.ts


  saveEntry(data: any, bill?: File): Observable<any> {
    const formData = new FormData();
    formData.append('data', JSON.stringify(data));
    if (bill) formData.append('bill', bill);
    return this.http.post(this.apiUrl, formData);
  }

  updateEntry(id: string, data: any, bill?: File): Observable<any> {
    const formData = new FormData();
    formData.append('data', JSON.stringify(data));
    if (bill) formData.append('bill', bill);
    return this.http.put(`${this.apiUrl}/${id}`, formData);
  }

  deleteEntry(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Helper for Exporting (Logic for Excel/PDF generation usually handled on Backend)
  exportFile(type: 'pdf' | 'excel', start: string, end: string) {
    window.open(`${this.apiUrl}/export/${type}?start=${start}&end=${end}`, '_blank');
  }
  getBillDownloadUrl(id: string): string {
    return `${this.apiUrl}/download-bill/${id}`;
  }
}

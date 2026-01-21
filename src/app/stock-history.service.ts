import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';




export interface StockHistoryDTO {
  id?: string;
  itemId: string;
  itemName: string;
  quantityChanged: number; // Must match exactly with MongoDB/Java field name
  priceAtTime: number;      // Must match exactly
  transactionType: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class StockHistoryService {

  private baseUrl = 'http://localhost:8080/api/history'; // Adjust to your server port

  constructor(private http: HttpClient) { }

  getHistoryByItem(itemId: string): Observable<StockHistoryDTO[]> {
    return this.http.get<StockHistoryDTO[]>(`${this.baseUrl}/item/${itemId}`);
  }

  getAllHistory(): Observable<StockHistoryDTO[]> {
    return this.http.get<StockHistoryDTO[]>(`${this.baseUrl}/all`);
  }
}

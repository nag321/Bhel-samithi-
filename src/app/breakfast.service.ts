import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';


export interface IngredientItem {
  name: string;
  quantity: string;
  unitPrice: number;    // This will be Price / Weight
  type: string;
  selected: boolean;
  totalStockPrice: number;  // Mandatory
  totalStockWeight: number; 
  // Mandatory
  
}

export interface BreakfastEntry {
  id?: string;
  itemName: string;
  totalPrice: number;
  entryDate: string;
  programId: string;
  totalStudents: number;
  ingredients: IngredientItem[]; // The backend maps this to List<Ingredient>
}

export interface MonthlyReport {
  month: number;
  year: number;
  totalSpend: number;
  entryCount: number;
  records: BreakfastEntry[];
}




@Injectable({
  providedIn: 'root'
})
export class BreakfastService {
  private readonly baseUrl = 'http://localhost:8080/api/breakfast';
  private readonly programUrl = 'http://localhost:8080/api/programs';
  private readonly provisionUrl = 'http://localhost:8080/api/master-items';
  private readonly masterBreakfastUrl = 'http://localhost:8080/api/master-breakfast';

  constructor(private http: HttpClient) {}

  // ==========================================
  // MASTER BREAKFAST METHODS (Menu Management)
  // ==========================================

  /** Fetches all active breakfast names for the dropdown */
  getMasterBreakfastNames(): Observable<any[]> {
    return this.http.get<any[]>(`${this.masterBreakfastUrl}/active`);
  }

  /** Saves a new breakfast item to the master list */
  saveNewBreakfastName(name: string): Observable<any> {
    return this.http.post(this.masterBreakfastUrl, { itemName: name });
  }

  /** Updates an existing breakfast item name */
  updateMasterBreakfast(id: string, name: string): Observable<any> {
    return this.http.put(`${this.masterBreakfastUrl}/${id}`, { itemName: name });
  }

  /** Deletes a breakfast item from the master list */
  deleteMasterBreakfast(id: string): Observable<void> {
    return this.http.delete<void>(`${this.masterBreakfastUrl}/${id}`);
  }
  getMonthlyExpenditureReport(year: number, month: number): Observable<MonthlyReport> {
    return this.http.get<MonthlyReport>(`${this.baseUrl}/report/${year}/${month}`);
  }

  // ==========================================
  // BREAKFAST ENTRY METHODS (Daily Records)
  // ==========================================
  /** Fetches breakfast history based on a date range from the backend */
  getFilteredHistory(startDate: string, endDate: string): Observable<any[]> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<any[]>(`${this.baseUrl}/filter`, { params });

  }

  






  create(entry: BreakfastEntry): Observable<BreakfastEntry> {
    return this.http.post<BreakfastEntry>(`${this.baseUrl}/create`, entry);
  }

  getAll(): Observable<BreakfastEntry[]> {
    return this.http.get<BreakfastEntry[]>(`${this.baseUrl}/all`);
  }

  update(id: string, entry: BreakfastEntry): Observable<BreakfastEntry> {
    return this.http.put<BreakfastEntry>(`${this.baseUrl}/${id}`, entry);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // ==========================================
  // EXTERNAL DATA METHODS
  // ==========================================

  getProvisionsFromBackend(): Observable<any[]> {
    return this.http.get<any[]>(this.provisionUrl); 
  }

  getPrograms(): Observable<any[]> {
    return this.http.get<any[]>(`${this.programUrl}/active`);
  }


  

}

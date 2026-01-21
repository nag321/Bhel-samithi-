import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ProvisionEntry {
  id?: string;
  itemName: string;
  quantity: string;
  price: number;
  entryDate: string;
  programName: string;
  type: string;
  mode: 'PURCHASE' | 'CONSUMPTION';
}


export interface MasterItem {
  id?: string;
  itemName: string;
  category: 'PROVISION' | 'VEGETABLE';
  defaultUnit: string;
  defaultPrice: number;
  isActive?: boolean;
  currentStock?: number;
 
}


@Injectable({
  providedIn: 'root'
})
export class ProvisionService {
// Centralized API URLs
private readonly PROVISION_API = 'http://localhost:8080/api/provision';
  private readonly MASTER_API = 'http://localhost:8080/api/master-items';
  private readonly PROGRAM_API = 'http://localhost:8080/api/programs';

  constructor(private http: HttpClient) {}

  // ==========================================
  // MASTER ITEM METHODS
  // ==========================================

  getMasterItems(): Observable<MasterItem[]> {
    return this.http.get<MasterItem[]>(this.MASTER_API);
  }

  getActiveMasterItems(): Observable<MasterItem[]> {
    return this.http.get<MasterItem[]>(`${this.MASTER_API}/active`);
  }

  saveMasterItem(item: MasterItem): Observable<MasterItem> {
    return this.http.post<MasterItem>(this.MASTER_API, item);
  }

  /** UPDATE Master Item */
  updateMasterItem(id: string, item: MasterItem): Observable<MasterItem> {
    return this.http.put<MasterItem>(`${this.MASTER_API}/${id}`, item);
  }

  /** DELETE Master Item */
  deleteMasterItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.MASTER_API}/${id}`);
  }

  // ==========================================
  // PROGRAM METHODS
  // ==========================================

  getPrograms(): Observable<any[]> {
    return this.http.get<any[]>(this.PROGRAM_API);
  }

  getActivePrograms(): Observable<any[]> {
    return this.http.get<any[]>(`${this.PROGRAM_API}/active`);
  }

  saveProgram(program: any): Observable<any> {
    return this.http.post<any>(this.PROGRAM_API, program);
  }

  /** UPDATE Program */
  updateProgram(id: string, program: any): Observable<any> {
    return this.http.put<any>(`${this.PROGRAM_API}/${id}`, program);
  }

  /** DELETE Program */
  deleteProgram(id: string): Observable<void> {
    return this.http.delete<void>(`${this.PROGRAM_API}/${id}`);
  }

  // ==========================================
  // PROVISION ENTRY METHODS
  // ==========================================

  getAllProvisions(): Observable<ProvisionEntry[]> {
    return this.http.get<ProvisionEntry[]>(this.PROVISION_API);
  }

  saveBulk(entries: any[]): Observable<any> {
    return this.http.post(`${this.PROVISION_API}/bulk-insert`, entries);
  }

  search(program: string, from: string, to: string): Observable<ProvisionEntry[]> {
    const params = new HttpParams()
      .set('program', program)
      .set('from', from)
      .set('to', to);
      
    return this.http.get<ProvisionEntry[]>(`${this.PROVISION_API}/search`, { params });
  }

  deleteProvision(id: string): Observable<void> {
    return this.http.delete<void>(`${this.PROVISION_API}/${id}`);
  }


/** * Fetches the Monthly Summary Report (Total Spent vs Usage Count)
 * @param month (1-12)
 * @param year (e.g., 2026)
 */
getMonthlySummary(month: number, year: number): Observable<any> {
  const params = new HttpParams()
    .set('month', month.toString())
    .set('year', year.toString());

  return this.http.get<any>(`${this.PROVISION_API}/summary`, { params });
}





  
  
}

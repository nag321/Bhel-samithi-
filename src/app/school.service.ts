import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';


export interface School {
  id?: string;
  schoolName: string;
  schoolCode: string;
  location: string;
  isActive: boolean;
}
@Injectable({
  providedIn: 'root'
})
export class SchoolService {
  private apiUrl = 'http://localhost:8080/api/schools';

  constructor(private http: HttpClient) { }

  getSchools(): Observable<School[]> {
    return this.http.get<School[]>(this.apiUrl);
  }

  // CREATE: Sends a POST request to /api/schools
  addSchool(school: School): Observable<School> {
    return this.http.post<School>(this.apiUrl, school);
  }

  // UPDATE: Sends a PUT request to /api/schools/{id}
  updateSchool(id: string, school: School): Observable<School> {
    return this.http.put<School>(`${this.apiUrl}/${id}`, school);
  }

  deleteSchool(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Optional: Get only active schools for dropdowns
  getActiveSchools(): Observable<School[]> {
    return this.http.get<School[]>(`${this.apiUrl}/active`);
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {

  private API_URL = 'http://localhost:8080/api/auth/';

  constructor(private http: HttpClient) { }

  // This sends the data to your Spring Boot registerDepartmentAdmin method
  createAdmin(userData: any): Observable<any> {
    return this.http.post(this.API_URL + 'signup', userData, { responseType: 'text' });
  }
}

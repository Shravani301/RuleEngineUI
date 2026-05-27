import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../Interfaces/ApiResponse';

@Injectable({
  providedIn: 'root'
})
export class RuleService {
private base = 'https://localhost:7205'; // updated to your backend port

  constructor(private http: HttpClient) {}

// rule.service.ts
getAll(page: number, size: number): Observable<ApiResponse> {
  return this.http.get<ApiResponse>(
    `${this.base}/api/rules/getAll?page=${page}&size=${size}`
  );
}


  get(id: Number): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.base}/api/rules/getById/${id}`);
  }

  create(payload: any): Observable<any> {
    return this.http.post(`${this.base}/api/rules/add`, payload);
  }

  update(id: Number, payload: any): Observable<any> {
    return this.http.put(`${this.base}/api/Rules/update/${id}`, payload);
  }


  delete(id: Number): Observable<any> {
    return this.http.delete(`${this.base}/api/rules/delete/${id}`);
  }

  testRun(id: Number, input: any): Observable<any> {
    return this.http.post(`${this.base}/api/rules/${id}/test`, input);
  }

  getAllWorkflows(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.base}/api/rules/get/all-workflows`);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { CalculatorConfigRecord } from '../models/calculator-config.model';
import { ApiResponse } from '../Interfaces/ApiResponse';

@Injectable({ providedIn: 'root' })
export class CalculatorConfigService {
  private baseUrl = 'https://localhost:7205/api/CalculatorConfig';

  constructor(private http: HttpClient) {}

  /** 🔹 Get all calculator configurations */
  list(page = 1, size = 100): Observable<{
    configs: CalculatorConfigRecord[];
    totalCount: number;
    totalPages: number;
  }> {
    return this.http
      .get<ApiResponse<{ configs: CalculatorConfigRecord[]; totalCount: number; totalPages: number }>>(
        `${this.baseUrl}/getAll?page=${page}&size=${size}`
      )
      .pipe(
        map((res) => res.data || { configs: [], totalCount: 0, totalPages: 0 })
      );
  }

  /** 🔹 Get config by ID */
  get(id: number): Observable<CalculatorConfigRecord> {
    return this.http
      .get<ApiResponse<CalculatorConfigRecord>>(`${this.baseUrl}/getById/${id}`)
      .pipe(map((res) => res.data));
  }

  /** 🔹 Add a new calculator config */
  create(body: { configName: string; configJson: any }): Observable<CalculatorConfigRecord> {
    return this.http
      .post<ApiResponse<CalculatorConfigRecord>>(`${this.baseUrl}/add`, body)
      .pipe(map((res) => res.data));
  }

  /** 🔹 Update existing config */
  update(id: number, body: Partial<CalculatorConfigRecord>): Observable<CalculatorConfigRecord> {
    return this.http
      .put<ApiResponse<CalculatorConfigRecord>>(`${this.baseUrl}/update/${id}`, body)
      .pipe(map((res) => res.data));
  }

  /** 🔹 Delete config */
  delete(id: number): Observable<number> {
    return this.http
      .delete<ApiResponse<number>>(`${this.baseUrl}/delete/${id}`)
      .pipe(map((res) => res.data));
  }

getByName(configName: string): Observable<ApiResponse<CalculatorConfigRecord>> {
  return this.http.get<ApiResponse<CalculatorConfigRecord>>(
    `${this.baseUrl}/getByName/${configName}`
  );
}


  /** 🔹 Get all config names */
  getAllConfigNames(): Observable<string[]> {
    return this.http
      .get<ApiResponse<string[]>>(`${this.baseUrl}/getAllNames`)
      .pipe(map((res) => res.data));
  }

  /** 🔹 Get active config by name */
  getActiveConfig(configName: string): Observable<CalculatorConfigRecord> {
    return this.http
      .get<ApiResponse<CalculatorConfigRecord>>(`${this.baseUrl}/getByCode/${configName}`)
      .pipe(map((res) => res.data));
  }
}

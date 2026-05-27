// metadata.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../Interfaces/ApiResponse';
import { map } from 'rxjs/operators';

export interface ColumnInfo {
  columnName: string;
  dataType: string;
  isNullable: boolean;
}

@Injectable({ providedIn: 'root' })
export class MetadataService {
  private apiUrl = 'https://localhost:7205/api/metadata'; // adjust base URL

  constructor(private http: HttpClient) {}

 getPreloadedTables(): Observable<Record<string, ColumnInfo[]>> {
    return this.http.get<ApiResponse>(`${this.apiUrl}/tables`).pipe(
      map(response => response.data) // extract 'data' object
    );
  }


  getTable(tableName: string): Observable<ColumnInfo[]> {
    return this.http.get<ColumnInfo[]>(`${this.apiUrl}/table/${tableName}`);
  }
}

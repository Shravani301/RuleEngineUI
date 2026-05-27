import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WorkflowInputConfigRecord } from '../models/workflow-config.model';

@Injectable({ providedIn: 'root' })
export class WorkflowConfigService {
  // TODO: point this to your backend
  private baseUrl = '/api/workflow-input-configs';

  constructor(private http: HttpClient) {}

  list(): Observable<WorkflowInputConfigRecord[]> {
    return this.http.get<WorkflowInputConfigRecord[]>(this.baseUrl);
  }

  get(id: number): Observable<WorkflowInputConfigRecord> {
    return this.http.get<WorkflowInputConfigRecord>(`${this.baseUrl}/${id}`);
  }

  create(body: { workflowName: string; configJson: any }): Observable<WorkflowInputConfigRecord> {
    return this.http.post<WorkflowInputConfigRecord>(this.baseUrl, body);
  }

  update(id: number, body: Partial<WorkflowInputConfigRecord>): Observable<WorkflowInputConfigRecord> {
    return this.http.put<WorkflowInputConfigRecord>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

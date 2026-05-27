import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PremiumCalculatorService {

    private apiUrl = 'https://localhost:7205'; // corrected

  constructor(private http: HttpClient) {}

  /**
   * Sends the premium calculation request to backend
   * @param payload The input JSON for workflow execution
   */
  calculatePremium(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/RuleExecution/calculate-workflow`, payload);
  }
}

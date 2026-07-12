import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NotificationRequest } from '../models/notification-request.model';

@Injectable({ providedIn: 'root' })
export class SupervisorService {

  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getSupervisors(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/supervisors`);
  }

  submitNotification(request: NotificationRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/submit`, request);
  }
}


import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Client, ClientListResponse } from '../models/client.model';

@Injectable({
  providedIn: 'root'
})
export class ClientService {

  private apiUrl = 'http://127.0.0.1:8000/api/v1/clients';

  constructor(private http: HttpClient) {}

  // Get clients with search and pagination
  getClients(
    page: number = 1,
    search: string = ''
  ): Observable<ClientListResponse> {

    let params = new HttpParams()
      .set('page', page)
      .set('per_page', 10);

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<ClientListResponse>(
      this.apiUrl,
      { params }
    );
  }

  // Get one client
  getClient(id: number | string): Observable<{ success: boolean; data: Client }> {
    return this.http.get<{ success: boolean; data: Client }>(
      `${this.apiUrl}/${id}`
    );
  }

  // Create client
  createClient(client: Partial<Client>): Observable<any> {
    return this.http.post(this.apiUrl, client);
  }

  // Update client
  updateClient(id: number | string, client: Partial<Client>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, client);
  }

  // Delete client
  deleteClient(id: number | string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

}

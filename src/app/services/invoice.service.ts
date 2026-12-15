
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Invoice,InvoiceListResponse,InvoiceResponse,InvoicePayload} from '../models/invoice.model';

@Injectable({
  providedIn: 'root'})
export class InvoiceService {

  private apiUrl = 'http://127.0.0.1:8000/api/v1/invoices';

  constructor(private http: HttpClient) {}

  // Get invoices with pagination, status filtering and search
  getInvoices(
    page = 1,
    status = '',
    search = ''
  ): Observable<InvoiceListResponse> {

    let params = new HttpParams()
      .set('page', page)
      .set('per_page', 10);

    if (status && status !== 'all') {
      params = params.set('status', status);
    }

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<InvoiceListResponse>(
      this.apiUrl,
      { params }
    );
  }

  getInvoice(id: number | string): Observable<InvoiceResponse> {
    return this.http.get<InvoiceResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  createInvoice(payload: InvoicePayload): Observable<InvoiceResponse> {
    return this.http.post<InvoiceResponse>(
      this.apiUrl,
      payload
    );
  }

  updateInvoice(
    id: number | string,
    payload: InvoicePayload
  ): Observable<InvoiceResponse> {
    return this.http.put<InvoiceResponse>(
      `${this.apiUrl}/${id}`,
      payload
    );
  }

  sendInvoice(id: number | string): Observable<InvoiceResponse> {
    return this.http.post<InvoiceResponse>(
      `${this.apiUrl}/${id}/send`,
      {}
    );
  }

  voidInvoice(id: number | string): Observable<InvoiceResponse> {
    return this.http.post<InvoiceResponse>(
      `${this.apiUrl}/${id}/void`,
      {}
    );
  }

  getInvoicePdf(id: number | string): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${id}/pdf`,
      { responseType: 'blob' }
    );
  }
}

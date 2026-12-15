
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PublicInvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  line_total: number;
}

export interface PublicInvoice {
  number: string;
  status: string;
  issue_date: string;
  due_date: string | null;
  currency: string;
  subtotal: number;
  tax_total: number;
  discount_total: number;
  total: number;
  amount_paid: number;
  balance_due: number;
  notes: string | null;

  workspace: {
    name: string;
  };

  client: {
    name: string;
    company: string | null;
  };

  items: PublicInvoiceItem[];
}

export interface PublicInvoiceResponse {
  success: boolean;
  data: PublicInvoice;
}

@Injectable({
  providedIn: 'root'
})
export class PublicInvoiceService {

  private apiUrl = 'http://127.0.0.1:8000/api/v1/public/invoices';

  constructor(private http: HttpClient) {}

  getPublicInvoice(token: string): Observable<PublicInvoiceResponse> {
    return this.http.get<PublicInvoiceResponse>(
      `${this.apiUrl}/${token}`
    );
  }
}

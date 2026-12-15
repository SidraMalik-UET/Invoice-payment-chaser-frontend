
import { Client } from './client.model';

export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'void';

export interface InvoiceItem {
  id?: number;
  invoice_id?: number;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  line_total: number;
}

export interface InvoiceItemPayload {
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
}

export interface Invoice {
  id: number;
  workspace_id: number;
  client_id: number;
  number: string;
  status: InvoiceStatus;

  issue_date: string;
  due_date: string | null;
  currency: string;

  subtotal: number;
  tax_total: number;
  discount_total: number;
  total: number;
  amount_paid: number;

  notes: string | null;
  public_token: string;
  sent_at: string | null;
  paid_at: string | null;
  pdf_path: string | null;

  client?: Client;
  items: InvoiceItem[];

  created_at?: string;
  updated_at?: string;
}

export interface InvoicePayload {
  client_id: number;
  issue_date: string;
  due_date?: string | null;
  currency: string;
  discount_total?: number;
  notes?: string | null;
  items: InvoiceItemPayload[];
}

export interface InvoiceListResponse {
  success: boolean;
  data: Invoice[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface InvoiceResponse {
  success: boolean;
  message?: string;
  data: Invoice;
}

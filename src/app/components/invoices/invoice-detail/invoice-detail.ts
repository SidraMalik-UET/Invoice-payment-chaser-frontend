
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { InvoiceService } from '../../../services/invoice.service';
import { Invoice, InvoiceStatus } from '../../../models/invoice.model';

import { Sidebar } from '../../sidebar/sidebar';
import { Header } from '../../header/header';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    Sidebar,
    Header
  ],
  templateUrl: './invoice-detail.html',
  styleUrl: './invoice-detail.css'
})
export class InvoiceDetail implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private invoiceService = inject(InvoiceService);
  private cdr = inject(ChangeDetectorRef);

  invoice: Invoice | null = null;

  loading = false;
  errorMessage = '';
  actionMessage = '';
  actionError = '';

  actionLoading = false;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id || isNaN(Number(id))) {
      this.errorMessage = 'Invalid invoice ID.';
      return;
    }

    this.loadInvoice(Number(id));
  }

  loadInvoice(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.invoiceService.getInvoice(id).subscribe({
      next: response => {
        this.invoice = response.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load invoice.';
        this.cdr.markForCheck();
      }
    });
  }

  get outstandingBalance(): number {
    if (!this.invoice) return 0;

    return Math.max(
      0,
      this.invoice.total - this.invoice.amount_paid
    );
  }

  get canEdit(): boolean {
    return this.invoice?.status === 'draft';
  }

  get canSend(): boolean {
    return this.invoice?.status === 'draft';
  }

  get canVoid(): boolean {
    return !!this.invoice &&
      !['paid', 'void'].includes(this.invoice.status);
  }

  getStatusLabel(status: InvoiceStatus): string {
    const labels: Record<InvoiceStatus, string> = {
      draft: 'Draft',
      sent: 'Sent',
      viewed: 'Viewed',
      partially_paid: 'Partially Paid',
      paid: 'Paid',
      overdue: 'Overdue',
      void: 'Void'
    };

    return labels[status] || status;
  }

  getTimeline(): { label: string; date: string | null; completed: boolean }[] {
    if (!this.invoice) return [];

    return [
      {
        label: 'Invoice Created',
        date: this.invoice.created_at || null,
        completed: true
      },
      {
        label: 'Invoice Sent',
        date: this.invoice.sent_at,
        completed: !!this.invoice.sent_at
      },
      {
        label: 'Payment Received',
        date: this.invoice.paid_at,
        completed: !!this.invoice.paid_at
      }
    ];
  }

  sendInvoice(): void {
    if (!this.invoice || !this.canSend || this.actionLoading) return;

    if (!confirm('Are you sure you want to send this invoice?')) return;

    this.runAction('send');
  }

  voidInvoice(): void {
    if (!this.invoice || !this.canVoid || this.actionLoading) return;

    if (!confirm('Are you sure you want to void this invoice?')) return;

    this.runAction('void');
  }

  private runAction(action: 'send' | 'void'): void {
    if (!this.invoice) return;

    this.actionLoading = true;
    this.actionMessage = '';
    this.actionError = '';

    const request = action === 'send'
      ? this.invoiceService.sendInvoice(this.invoice.id)
      : this.invoiceService.voidInvoice(this.invoice.id);

    request.subscribe({
      next: response => {
        this.invoice = response.data;
        this.actionMessage = response.message ||
          `Invoice ${action === 'send' ? 'sent' : 'voided'} successfully.`;

        this.actionLoading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.actionError =
          error.error?.message || `Unable to ${action} invoice.`;

        this.actionLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  downloadPdf(): void {
    if (!this.invoice || !this.invoice.pdf_path) return;

    this.invoiceService.getInvoicePdf(this.invoice.id).subscribe({
      next: blob => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `${this.invoice?.number || 'invoice'}.pdf`;
        link.click();

        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.actionError = 'Unable to download invoice PDF.';
        this.cdr.markForCheck();
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/invoices']);
  }
}

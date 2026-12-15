
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { InvoiceService } from '../../../services/invoice.service';
import { Invoice,InvoiceStatus} from '../../../models/invoice.model';

import { Sidebar } from '../../../components/sidebar/sidebar';
import { Header } from '../../header/header';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-invoices-list',
  standalone: true,
  imports: [CommonModule,FormsModule, RouterLink, Sidebar, Header],
  templateUrl: './invoices-list.html',
  styleUrl: './invoices-list.css'
})
export class InvoicesList implements OnInit {

  invoices: Invoice[] = [];

  loading = false;
  errorMessage = '';

  currentPage = 1;
  lastPage = 1;
  totalInvoices = 0;

  selectedStatus = 'all';

  // Search field value
  searchTerm = '';

  statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Draft', value: 'draft' },
    { label: 'Sent', value: 'sent' },
    { label: 'Viewed', value: 'viewed' },
    { label: 'Partially Paid', value: 'partially_paid' },
    { label: 'Paid', value: 'paid' },
    { label: 'Overdue', value: 'overdue' },
    { label: 'Void', value: 'void' }
  ];

  constructor(
    private invoiceService: InvoiceService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {

    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.invoiceService
      .getInvoices(
        this.currentPage,
        this.selectedStatus,
        this.searchTerm
      )
      .subscribe({

        next: (response) => {

          console.log('API RESPONSE:', response);

          this.invoices = response.data;

          this.currentPage = response.meta.current_page;
          this.lastPage = response.meta.last_page;
          this.totalInvoices = response.meta.total;

          this.loading = false;

          console.log('INVOICES:', this.invoices);

          this.cdr.markForCheck();

        },

        error: (error) => {

          console.error('INVOICE ERROR:', error);

          this.errorMessage =
            error.error?.message ||
            'Unable to load invoices. Please try again.';

          this.loading = false;

          this.cdr.markForCheck();

        }

      });
  }

  // Search invoices
  searchInvoices(): void {

    this.currentPage = 1;

    this.loadInvoices();

  }

  // Clear search
  clearSearch(): void {

    this.searchTerm = '';
    this.currentPage = 1;

    this.loadInvoices();

  }

  changeStatus(status: string): void {

    this.selectedStatus = status;
    this.currentPage = 1;

    this.loadInvoices();

  }

  changePage(page: number): void {

    if (page < 1 || page > this.lastPage) {
      return;
    }

    this.currentPage = page;

    this.loadInvoices();

  }

  getStatusLabel(status: InvoiceStatus): string {

    return status.replace('_', ' ');

  }

  trackByInvoiceId(index: number, invoice: Invoice): number {

    return invoice.id;

  }

}

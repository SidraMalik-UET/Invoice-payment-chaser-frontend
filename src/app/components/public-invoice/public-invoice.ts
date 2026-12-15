
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import {
  PublicInvoiceService
} from '../../services/public-invoice.service';

import {
  PublicInvoice as PublicInvoiceData
} from '../../services/public-invoice.service';

@Component({
  selector: 'app-public-invoice',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">

      @if (loading()) {
        <div class="message">
          <h2>Loading invoice...</h2>
        </div>
      }

      @else if (error()) {
        <div class="message error">
          <h2>Invoice unavailable</h2>
          <p>{{ error() }}</p>
        </div>
      }

      @else if (invoice(); as inv) {

        <div class="invoice-container">

          <header class="invoice-header">
            <div>
              <h1>{{ inv.workspace.name }}</h1>
              <p>Invoice {{ inv.number }}</p>
            </div>

            <span class="status">
              {{ inv.status | titlecase }}
            </span>
          </header>

          <section class="invoice-info">
            <div>
              <h3>Bill To</h3>
              <p>{{ inv.client.name }}</p>

              @if (inv.client.company) {
                <p>{{ inv.client.company }}</p>
              }
            </div>

            <div>
              <h3>Invoice Details</h3>
              <p>Issue Date: {{ inv.issue_date | date }}</p>
              <p>
                Due Date:
                {{ inv.due_date ? (inv.due_date | date) : 'Not specified' }}
              </p>
            </div>
          </section>

          <section class="items-section">
            <h2>Invoice Items</h2>

            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Tax</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  @for (item of inv.items; track $index) {
                    <tr>
                      <td>{{ item.description }}</td>
                      <td>{{ item.quantity }}</td>
                      <td>{{ money(item.unit_price, inv.currency) }}</td>
                      <td>{{ item.tax_rate }}%</td>
                      <td>{{ money(item.line_total, inv.currency) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <section class="totals">
            <div>
              <span>Subtotal</span>
              <strong>{{ money(inv.subtotal, inv.currency) }}</strong>
            </div>

            <div>
              <span>Tax</span>
              <strong>{{ money(inv.tax_total, inv.currency) }}</strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>{{ money(inv.discount_total, inv.currency) }}</strong>
            </div>

            <div>
              <span>Total</span>
              <strong>{{ money(inv.total, inv.currency) }}</strong>
            </div>

            <div>
              <span>Amount Paid</span>
              <strong>{{ money(inv.amount_paid, inv.currency) }}</strong>
            </div>

            <div class="balance">
              <span>Balance Due</span>
              <strong>{{ money(inv.balance_due, inv.currency) }}</strong>
            </div>
          </section>

          @if (inv.notes) {
            <section class="notes">
              <h3>Notes</h3>
              <p>{{ inv.notes }}</p>
            </section>
          }

          <footer>
            <p>Thank you for your business!</p>
            <small>{{ inv.workspace.name }}</small>
          </footer>

        </div>
      }

    </div>
  `,
  styles: [`
    .page {
      min-height: 100vh;
      background: #f8f4ed;
      padding: 40px 20px;
      color: #39332e;
    }

    .invoice-container {
      max-width: 950px;
      margin: auto;
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,.06);
    }

    .invoice-header, .invoice-info {
      display: flex;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
    }

    .invoice-header {
      border-bottom: 2px solid #eee6dc;
      padding-bottom: 25px;
    }

    .invoice-header h1 {
      color: #b75e43;
      margin: 0 0 8px;
    }

    .status {
      background: #f5e5dd;
      color: #a64f37;
      padding: 8px 16px;
      border-radius: 20px;
      height: fit-content;
      text-transform: capitalize;
    }

    .invoice-info {
      padding: 30px 0;
    }

    h3 {
      margin-bottom: 10px;
    }

    .items-section {
      margin-top: 15px;
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }

    th, td {
      padding: 14px 10px;
      text-align: left;
      border-bottom: 1px solid #eee6dc;
      white-space: nowrap;
    }

    th {
      background: #faf7f2;
    }

    .totals {
      max-width: 380px;
      margin: 30px 0 30px auto;
    }

    .totals div {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      padding: 10px 0;
      border-bottom: 1px solid #eee6dc;
    }

    .balance {
      color: #b75e43;
      font-size: 19px;
      font-weight: bold;
    }

    .notes {
      background: #faf7f2;
      padding: 18px;
      border-radius: 8px;
    }

    footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #eee6dc;
      text-align: center;
      color: #777;
    }

    .message {
      max-width: 600px;
      margin: 100px auto;
      text-align: center;
    }

    .error {
      color: #b42318;
    }

    @media (max-width: 600px) {
      .invoice-container {
        padding: 20px;
      }

      .page {
        padding: 15px;
      }
    }
  `]
})
export class PublicInvoice implements OnInit {

  private route = inject(ActivatedRoute);
  private invoiceService = inject(PublicInvoiceService);

  invoice = signal<PublicInvoiceData | null>(null);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');

    if (!token) {
      this.loading.set(false);
      this.error.set('Invalid invoice link.');
      return;
    }

    this.invoiceService.getPublicInvoice(token).subscribe({
      next: (response) => {
        this.invoice.set(response.data);
        this.loading.set(false);
      },

      error: (err) => {
        this.loading.set(false);

        if (err.status === 404) {
          this.error.set('This invoice link is invalid or no longer available.');
        } else {
          this.error.set('Unable to load the invoice. Please try again later.');
        }
      }
    });
  }

  money(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount / 100);
  }
}

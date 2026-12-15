import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormArray,FormBuilder,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ClientService } from '../../../services/client.service';
import { InvoiceService } from '../../../services/invoice.service';

import { Client } from '../../../models/client.model';
import {Invoice,InvoicePayload,InvoiceItemPayload} from '../../../models/invoice.model';



@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './invoice-form.html',
  styleUrl: './invoice-form.css'
})
export class InvoiceForm implements OnInit {

  private fb = inject(FormBuilder);
  private clientService = inject(ClientService);
  private invoiceService = inject(InvoiceService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  clients: Client[] = [];

  invoiceId: number | null = null;
  isEditMode = false;

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  invoiceForm = this.fb.group({
    client_id: [null as number | null, Validators.required],
    issue_date: [this.getToday(), Validators.required],
    due_date: [''],
    currency: ['USD', Validators.required],
    discount_total: [0, [Validators.min(0)]],
    notes: [''],

    items: this.fb.array([
      this.createItem()
    ])
  });

  ngOnInit(): void {

    this.loadClients();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.invoiceId = Number(id);
      this.isEditMode = true;
      this.loadInvoice(this.invoiceId);
    }

    this.invoiceForm.get('client_id')?.valueChanges.subscribe(clientId => {
      const selectedClient = this.clients.find(
        client => client.id === Number(clientId)
      );

      if (selectedClient) {
        this.invoiceForm.patchValue({
          currency: selectedClient.default_currency
        });

        const issueDate = this.invoiceForm.get('issue_date')?.value;

        if (issueDate) {
          this.updateDueDate(
            issueDate,
            selectedClient.default_payment_terms_days
          );
        }
      }
    });

    this.invoiceForm.get('issue_date')?.valueChanges.subscribe(issueDate => {
      const clientId = this.invoiceForm.get('client_id')?.value;

      const selectedClient = this.clients.find(
        client => client.id === Number(clientId)
      );

      if (issueDate && selectedClient) {
        this.updateDueDate(
          issueDate,
          selectedClient.default_payment_terms_days
        );
      }
    });
  }

  get items(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  createItem(): FormGroup {
    return this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [
        Validators.required,
        Validators.min(0.001)
      ]],
      unit_price: [0, [
        Validators.required,
        Validators.min(0)
      ]],
      tax_rate: [0, [
        Validators.min(0),
        Validators.max(100)
      ]]
    });
  }

  addItem(): void {
    this.items.push(this.createItem());
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
    }
  }

  loadClients(): void {
    this.clientService.getClients(1, '').subscribe({
      next: response => {
        this.clients = response.data || [];
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load clients.';
        this.cdr.markForCheck();
      }
    });
  }

  loadInvoice(id: number): void {
    this.loading = true;

    this.invoiceService.getInvoice(id).subscribe({
      next: response => {
        const invoice: Invoice = response.data;

        if (invoice.status !== 'draft') {
          this.errorMessage = 'Only draft invoices can be edited.';
          this.loading = false;
          this.cdr.markForCheck();
          return;
        }

        this.invoiceForm.patchValue({
          client_id: invoice.client_id,
          issue_date: invoice.issue_date,
          due_date: invoice.due_date || '',
          currency: invoice.currency,
          discount_total: invoice.discount_total,
          notes: invoice.notes || ''
        });

        this.items.clear();

        invoice.items.forEach(item => {
          this.items.push(
            this.fb.group({
              description: [item.description, Validators.required],
              quantity: [item.quantity, [
                Validators.required,
                Validators.min(0.001)
              ]],
              unit_price: [item.unit_price, [
                Validators.required,
                Validators.min(0)
              ]],
              tax_rate: [item.tax_rate, [
                Validators.min(0),
                Validators.max(100)
              ]]
            })
          );
        });

        if (this.items.length === 0) {
          this.items.push(this.createItem());
        }

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load invoice.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  updateDueDate(issueDate: string, paymentTerms: number): void {
    const date = new Date(issueDate + 'T00:00:00');

    date.setDate(date.getDate() + paymentTerms);

    const dueDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');

    this.invoiceForm.patchValue({
      due_date: dueDate
    });
  }

  getItemSubtotal(index: number): number {
    const item = this.items.at(index).value;

    return Number(item.quantity || 0) *
      Number(item.unit_price || 0);
  }

  getItemTax(index: number): number {
    const item = this.items.at(index).value;

    return this.getItemSubtotal(index) *
      Number(item.tax_rate || 0) / 100;
  }

  get subtotal(): number {
    return this.items.controls.reduce(
      (total, item) => {
        const value = item.value;

        return total +
          Number(value.quantity || 0) *
          Number(value.unit_price || 0);
      },
      0
    );
  }

  get taxTotal(): number {
    return this.items.controls.reduce(
      (total, item) => {
        const value = item.value;

        const lineSubtotal =
          Number(value.quantity || 0) *
          Number(value.unit_price || 0);

        return total +
          (lineSubtotal * Number(value.tax_rate || 0) / 100);
      },
      0
    );
  }

  get grandTotal(): number {
    return Math.max(
      0,
      this.subtotal + this.taxTotal - Number(this.invoiceForm.get('discount_total')?.value || 0)
    );
  }

  getToday(): string {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }

  saveInvoice(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    const formValue = this.invoiceForm.getRawValue();

    const payload: InvoicePayload = {
      client_id: Number(formValue.client_id),
      issue_date: formValue.issue_date!,
      due_date: formValue.due_date || null,
      currency: formValue.currency!.toUpperCase(),
      discount_total: Number(formValue.discount_total || 0),
      notes: formValue.notes || null,

      items: formValue.items.map(item => ({
  description: item['description'] as string,
  quantity: Number(item['quantity']),
  unit_price: Number(item['unit_price']),
  tax_rate: Number(item['tax_rate'] || 0)
})) as InvoiceItemPayload[]
    };

    this.saving = true;

    const request = this.isEditMode && this.invoiceId
      ? this.invoiceService.updateInvoice(this.invoiceId, payload)
      : this.invoiceService.createInvoice(payload);

    request.subscribe({
      next: response => {
        this.saving = false;

        this.successMessage = response.message ||
          'Invoice saved successfully.';

        this.cdr.markForCheck();

        this.router.navigate([
          '/invoices',
          response.data.id
        ]);
      },
      error: error => {
        this.saving = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to save invoice. Please check your details.';



        this.cdr.markForCheck();
      }
    });
  }
}

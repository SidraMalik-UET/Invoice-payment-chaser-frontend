
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Header } from '../../header/header';
import { ClientService } from '../../../services/client.service';
import { Client } from '../../../models/client.model';

@Component({
  selector: 'app-add-client',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    Header
  ],
  templateUrl: './add-client.html',
  styleUrl: './add-client.css'
})
export class AddClient implements OnInit {

  private fb = inject(FormBuilder).nonNullable;
  private clientService = inject(ClientService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  // Identify whether we are editing an existing client
  clientId: string | null = null;
  isEditMode = signal(false);

  clientForm = this.fb.group({

    name: ['', [
      Validators.required,
      Validators.maxLength(255)
    ]],

    company: [''],
    email: ['', [Validators.email]],
    extra_emails: [''],
    phone: [''],

    address_line_1: [''],
    address_line_2: [''],
    city: [''],
    state: [''],
    postal_code: [''],
    country: [''],

    tax_id: [''],

    default_currency: ['USD', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(3)
    ]],

    default_payment_terms_days: [30, [
      Validators.required,
      Validators.min(0)
    ]],

    notes: [''],
    reminders_enabled: [true]

  });

  ngOnInit(): void {

    // Read client ID from URL
    this.clientId = this.route.snapshot.paramMap.get('id');

    if (this.clientId) {

      this.isEditMode.set(true);

      // Fetch existing client information
      this.loadClient();

    }

  }

  get f() {
    return this.clientForm.controls;
  }

  // Fetch client and populate the form
  loadClient(): void {

    if (!this.clientId) return;

    this.loading.set(true);

    this.clientService.getClient(this.clientId).subscribe({

      next: (response) => {

        const client = response.data;

        this.clientForm.patchValue({

          name: client.name ?? '',
          company: client.company ?? '',
          email: client.email ?? '',

          extra_emails: client.extra_emails?.join(', ') ?? '',

          phone: client.phone ?? '',

          address_line_1: client.address_line_1 ?? '',
          address_line_2: client.address_line_2 ?? '',

          city: client.city ?? '',
          state: client.state ?? '',
          postal_code: client.postal_code ?? '',
          country: client.country ?? '',

          tax_id: client.tax_id ?? '',

          default_currency: client.default_currency ?? 'USD',

          default_payment_terms_days:
            client.default_payment_terms_days ?? 30,

          notes: client.notes ?? '',

          reminders_enabled: client.reminders_enabled ?? true

        });

        this.loading.set(false);

      },

      error: (error) => {

        console.error('Failed to load client:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load client information.'
        );

        this.loading.set(false);

      }

    });

  }

  saveClient(): void {

    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const formValue = this.clientForm.getRawValue();

    // Convert comma-separated and newline-separated emails into an array
    const extraEmails = formValue.extra_emails
      .split(/[,\n]+/)
      .map(email => email.trim())
      .filter(email => email.length > 0);

    const clientData: Partial<Client> = {

      name: formValue.name.trim(),

      company: formValue.company.trim() || null,

      email: formValue.email.trim() || null,

      extra_emails: extraEmails.length > 0
        ? extraEmails
        : null,

      phone: formValue.phone.trim() || null,

      address_line_1: formValue.address_line_1.trim() || null,
      address_line_2: formValue.address_line_2.trim() || null,

      city: formValue.city.trim() || null,
      state: formValue.state.trim() || null,
      postal_code: formValue.postal_code.trim() || null,
      country: formValue.country.trim() || null,

      tax_id: formValue.tax_id.trim() || null,

      default_currency: formValue.default_currency
        .trim()
        .toUpperCase(),

      default_payment_terms_days:
        Number(formValue.default_payment_terms_days),

      notes: formValue.notes.trim() || null,

      reminders_enabled: formValue.reminders_enabled

    };

    // Choose API depending on create or edit mode
    const request = this.isEditMode() && this.clientId
      ? this.clientService.updateClient(this.clientId, clientData)
      : this.clientService.createClient(clientData);

    request.subscribe({

      next: () => {

        this.loading.set(false);

        if (this.isEditMode()) {
          this.successMessage.set('Client updated successfully!');
        } else {
          this.successMessage.set('Client created successfully!');
        }

        this.router.navigate(['/clients']);

      },

      error: (error) => {

        console.error('Failed to save client:', error);

        this.loading.set(false);

        this.errorMessage.set(
          error.error?.message ||
          'Unable to save client. Please check your information and try again.'
        );

      }

    });

  }

  cancel(): void {
    this.router.navigate(['/clients']);
  }

}

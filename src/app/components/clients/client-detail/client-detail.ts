import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Header } from '../../header/header';
import { ClientService } from '../../../services/client.service';
import { Client } from '../../../models/client.model';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    Header
  ],
  templateUrl: './client-detail.html',
  styleUrl: './client-detail.css'
})
export class ClientDetail implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private clientService = inject(ClientService);

  client = signal<Client | null>(null);

  loading = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage.set('Client ID is missing.');
      return;
    }

    this.loadClient(id);
  }

  loadClient(id: string): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.clientService.getClient(id).subscribe({

      next: (response) => {

        this.client.set(response.data);
        this.loading.set(false);

      },

      error: (error) => {

        console.error('Failed to load client:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load client details.'
        );

        this.loading.set(false);

      }

    });

  }

  editClient(): void {

    const client = this.client();

    if (client) {
      this.router.navigate(['/clients', client.id, 'edit']);
    }

  }

  goBack(): void {
    this.router.navigate(['/clients']);
  }

}

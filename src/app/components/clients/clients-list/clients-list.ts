
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Client } from '../../../models/client.model';
import { ClientService } from '../../../services/client.service';
import { Header } from '../../header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink,   Sidebar, Header],
  templateUrl: './clients-list.html',
  styleUrl: './clients-list.css'
})
export class ClientsList implements OnInit {

  clients = signal<Client[]>([]);

  loading = signal<boolean>(false);
  errorMessage = signal<string>('');

  currentPage = signal<number>(1);
  lastPage = signal<number>(1);
  totalClients = signal<number>(0);

  searchTerm = '';

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    this.loadClients();
  }

  // Fetch clients from Laravel
  loadClients(page: number = 1): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.clientService.getClients(page, this.searchTerm).subscribe({

      next: (response) => {

        this.clients.set(response.data);

        this.currentPage.set(response.meta.current_page);
        this.lastPage.set(response.meta.last_page);
        this.totalClients.set(response.meta.total);

        this.loading.set(false);
      },

      error: (error) => {

        console.error('Failed to load clients:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load clients. Please try again.'
        );

        this.loading.set(false);
      }

    });
  }

  // Search clients
  searchClients(): void {
    this.loadClients(1);
  }

  // Clear search
  clearSearch(): void {
    this.searchTerm = '';
    this.loadClients(1);
  }

  // Navigate to previous page
  previousPage(): void {

    if (this.currentPage() > 1) {
      this.loadClients(this.currentPage() - 1);
    }

  }

  // Navigate to next page
  nextPage(): void {

    if (this.currentPage() < this.lastPage()) {
      this.loadClients(this.currentPage() + 1);
    }

  }

  // Delete client
  deleteClient(client: Client): void {

    const confirmed = confirm(
      `Are you sure you want to delete ${client.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.clientService.deleteClient(client.id).subscribe({

      next: () => {

        // If the last item on a page is deleted,
        // move back to the previous page.
        const page =
          this.clients().length === 1 && this.currentPage() > 1
            ? this.currentPage() - 1
            : this.currentPage();

        this.loadClients(page);
      },

      error: (error) => {

        console.error('Failed to delete client:', error);

        alert(
          error.error?.message || 'Failed to delete client.'
        );

      }

    });

  }

}

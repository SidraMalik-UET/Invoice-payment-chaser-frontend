
import { Routes } from '@angular/router';

import { Login } from './components/login/login';
import { Dashboard } from './components/dashboard/dashboard';

import { ClientsList } from './components/clients/clients-list/clients-list';
import { AddClient } from './components/clients/add-client/add-client';
import { ClientDetail } from './components/clients/client-detail/client-detail';

import { InvoicesList } from './components/invoices/invoices-list/invoices-list';
import { InvoiceForm } from './components/invoices/invoice-form/invoice-form';
import { InvoiceDetail } from './components/invoices/invoice-detail/invoice-detail';

import { PublicInvoice } from './components/public-invoice/public-invoice';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [

  // Authentication
  {
    path: '',
    component: Login
  },

  // Public invoice - no authentication required
  {
    path: 'i/:token',
    component: PublicInvoice
  },

  // Dashboard
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  // Clients
  {
    path: 'clients/add',
    component: AddClient,
    canActivate: [authGuard]
  },
  {
    path: 'clients/:id/edit',
    component: AddClient,
    canActivate: [authGuard]
  },
  {
    path: 'clients/:id',
    component: ClientDetail,
    canActivate: [authGuard]
  },
  {
    path: 'clients',
    component: ClientsList,
    canActivate: [authGuard]
  },

  // Invoices
  {
    path: 'invoices/add',
    component: InvoiceForm,
    canActivate: [authGuard]
  },
  {
    path: 'invoices/:id/edit',
    component: InvoiceForm,
    canActivate: [authGuard]
  },
  {
    path: 'invoices/:id',
    component: InvoiceDetail,
    canActivate: [authGuard]
  },
  {
    path: 'invoices',
    component: InvoicesList,
    canActivate: [authGuard]
  },

  // Unknown routes
  {
    path: '**',
    redirectTo: ''
  }
];

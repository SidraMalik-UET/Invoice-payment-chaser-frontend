
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { WorkspaceService } from '../services/workspace.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const token = localStorage.getItem('token');

  // Access the existing WorkspaceService
  const workspaceService = inject(WorkspaceService);

  // Get the currently active workspace ID
  const workspaceId = workspaceService.activeWorkspace()?.id;
  
console.log('Active Workspace:', workspaceService.activeWorkspace());
console.log('Workspace ID:', workspaceId);
  

  // Prepare request headers
  const headers: Record<string, string> = {
    Accept: 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (workspaceId !== undefined) {
    headers['X-Workspace-Id'] = String(workspaceId);
  }

  // Clone the request with updated headers
  const clonedRequest = req.clone({
    setHeaders: headers
  });

  return next(clonedRequest);
};


import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { WorkspaceService } from '../services/workspace.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const token = localStorage.getItem('token');

  const workspaceService = inject(WorkspaceService);

  // First check the active workspace signal.
  // If unavailable, use the saved workspace ID.
  const workspaceId =
    workspaceService.activeWorkspace()?.id ??
    localStorage.getItem('activeWorkspaceId');

  console.log('Active Workspace:', workspaceService.activeWorkspace());
  console.log('Workspace ID sent:', workspaceId);

  const headers: Record<string, string> = {
    Accept: 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (workspaceId) {
    headers['X-Workspace-Id'] = String(workspaceId);
  }

  const clonedRequest = req.clone({
    setHeaders: headers
  });

  return next(clonedRequest);
};

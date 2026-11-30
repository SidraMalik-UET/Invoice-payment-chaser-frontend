
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { WorkspaceService, Workspace } from '../../services/workspace.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  constructor(
    public authService: AuthService,
    public workspaceService: WorkspaceService,
    private router: Router
  ) {}

  // Switch active workspace
  onWorkspaceChange(event: Event): void {

    const workspaceId = Number(
      (event.target as HTMLSelectElement).value
    );

    const selectedWorkspace = this.workspaceService
      .workspaces()
      .find(workspace => workspace.id === workspaceId);

    if (selectedWorkspace) {
      this.workspaceService.switchWorkspace(selectedWorkspace);
    }

  }

  // Logout user
  logout(): void {

    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Logout failed:', error);
      }
    });

  }

}

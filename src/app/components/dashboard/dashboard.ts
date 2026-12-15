
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { WorkspaceService, Workspace } from '../../services/workspace.service';
import { Header } from '../header/header';
import { Sidebar } from '../../components/sidebar/sidebar';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, Header,  Sidebar, RouterLink,   RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  constructor(
    public authService: AuthService,
    public workspaceService: WorkspaceService
  ) {}

  ngOnInit() {

    // Load user's workspaces
    this.workspaceService.getWorkspaces().subscribe({
      next: (response) => {
        console.log('Workspaces loaded:', response.data.workspaces);
      },
      error: (error) => {
        console.error('Failed to load workspaces:', error);
      }
    });

  }

  // Switch active workspace
  switchWorkspace(workspace: Workspace): void {

    this.workspaceService.switchWorkspace(workspace);

    console.log('Active Workspace:', workspace.name);

  }

}

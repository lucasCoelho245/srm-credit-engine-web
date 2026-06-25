import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'srm-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary">
      <mat-icon style="margin-right: 8px">account_balance</mat-icon>
      <span style="font-weight:700; letter-spacing:0">SRM Credit Engine</span>
      <span class="spacer"></span>
      <a mat-button routerLink="/operator" routerLinkActive="active-link">
        <mat-icon>receipt_long</mat-icon> Operador
      </a>
      <a mat-button routerLink="/transactions" routerLinkActive="active-link">
        <mat-icon>list_alt</mat-icon> Transações
      </a>
      <a mat-button routerLink="/exchange-rates" routerLinkActive="active-link">
        <mat-icon>currency_exchange</mat-icon> Câmbio
      </a>
    </mat-toolbar>
    <main class="app-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .spacer { flex: 1 1 auto; }
    .app-content { padding: 24px; max-width: 1280px; margin: 0 auto; }
    .active-link { background: rgba(255,255,255,0.15) !important; border-radius: 4px; }
    mat-toolbar a { margin: 0 4px; }
  `]
})
export class AppComponent {}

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
    <mat-toolbar color="primary" class="app-toolbar">
      <div class="brand">
        <mat-icon>account_balance</mat-icon>
        <span>SRM Credit Engine</span>
      </div>

      <nav class="top-nav" aria-label="Navegacao principal">
        <a mat-button routerLink="/operator" routerLinkActive="active-link">
          <mat-icon>receipt_long</mat-icon>
          <span>Operador</span>
        </a>
        <a mat-button routerLink="/transactions" routerLinkActive="active-link">
          <mat-icon>list_alt</mat-icon>
          <span>Transa&ccedil;&otilde;es</span>
        </a>
        <a mat-button routerLink="/exchange-rates" routerLinkActive="active-link">
          <mat-icon>currency_exchange</mat-icon>
          <span>C&acirc;mbio</span>
        </a>
      </nav>
    </mat-toolbar>

    <main class="app-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .app-toolbar {
      display: flex;
      height: auto;
      min-height: 64px;
      padding: 0 24px;
      gap: 16px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      white-space: nowrap;
      font-weight: 700;
      letter-spacing: 0;
    }

    .top-nav {
      display: flex;
      gap: 4px;
      margin-left: auto;
      min-width: 0;
    }

    .top-nav a {
      min-width: 0;
      margin: 0;
    }

    .top-nav a mat-icon {
      margin-right: 4px;
    }

    .app-content {
      max-width: 1280px;
      margin: 0 auto;
      padding: 24px;
    }

    .active-link {
      background: rgba(255,255,255,0.15) !important;
      border-radius: 4px;
    }

    @media (max-width: 720px) {
      .app-toolbar {
        flex-direction: column;
        align-items: stretch;
        padding: 12px 14px;
        gap: 10px;
      }

      .brand {
        justify-content: center;
        font-size: 18px;
      }

      .top-nav {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 4px;
        margin-left: 0;
      }

      .top-nav a {
        justify-content: center;
        padding: 0 6px;
        font-size: 12px;
      }

      .top-nav a mat-icon {
        width: 18px;
        height: 18px;
        margin-right: 3px;
        font-size: 18px;
      }

      .app-content {
        padding: 18px 12px 28px;
      }
    }
  `]
})
export class AppComponent {}

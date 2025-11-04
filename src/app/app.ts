import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <div class="app-header__inner">
        <h1 class="app-title">Things Dashboard Interview</h1>
        <nav class="app-nav" aria-label="Feature navigation">
          <a
            routerLink="/subscribe"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            Subscribe approach
          </a>
          <a routerLink="/async" routerLinkActive="active">
            Async pipe approach
          </a>
        </nav>
      </div>
    </header>

    <main class="app-main">
      <router-outlet />
    </main>
  `,
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('interview-app');
}

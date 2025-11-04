import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <div class="app-header__inner">
        <nav class="app-nav" aria-label="Feature navigation">
          <a
            routerLink="/subscribe"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            Subscribe approach
          </a>
          <a routerLink="/async" routerLinkActive="active"> Async pipe approach </a>
        </nav>
      </div>
    </header>

    <main class="app-main">
      <router-outlet />
    </main>
  `,
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly title = signal('interview-app');
}

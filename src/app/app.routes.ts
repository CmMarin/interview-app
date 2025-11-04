import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'subscribe',
    loadChildren: () =>
      import('./features/subscribe/subscribe.module').then((m) => m.SubscribeModule),
  },
  {
    path: 'async',
    loadChildren: () => import('./features/async/async.module').then((m) => m.AsyncModule),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'subscribe',
  },
  {
    path: '**',
    redirectTo: 'subscribe',
  },
];

import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-async-shell',
  standalone: false,
  templateUrl: './async.component.html',
  styleUrls: ['./async.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AsyncComponent {}

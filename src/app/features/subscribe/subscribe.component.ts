import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-subscribe-shell',
  standalone: false,
  templateUrl: './subscribe.component.html',
  styleUrls: ['./subscribe.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubscribeComponent {}

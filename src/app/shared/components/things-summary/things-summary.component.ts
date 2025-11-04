import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-things-summary',
  standalone: true,
  templateUrl: './things-summary.component.html',
  styleUrls: ['./things-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThingsSummaryComponent {
  @Input({ required: true }) totalThings = 0;
  @Input({ required: true }) areaCount = 0;
}

import { NgClass, NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Thing } from '../../../core/models/thing.model';
import { Area } from '../../../core/models/area.model';

@Component({
  selector: 'app-things-table',
  standalone: true,
  templateUrl: './things-table.component.html',
  styleUrls: ['./things-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIf, NgFor, NgClass, TitleCasePipe],
})
export class ThingsTableComponent {
  private areaLookup = new Map<number, string>();

  private _things: Thing[] = [];
  private _areas: Area[] = [];

  @Input({ required: true })
  set things(value: Thing[]) {
    this._things = value ?? [];
  }

  get things(): Thing[] {
    return this._things;
  }

  @Input({ required: true })
  set areas(value: Area[]) {
    this._areas = value ?? [];
    this.areaLookup = new Map(this._areas.map((area) => [area.areaId, area.name]));
  }

  get areas(): Area[] {
    return this._areas;
  }

  @Input()
  emptyMessage = 'No things available.';

  protected areaName(areaId: number): string {
    return this.areaLookup.get(areaId) ?? 'Unknown area';
  }

  protected trackByThingId(_: number, thing: Thing): number {
    return thing.id;
  }
}

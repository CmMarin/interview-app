import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { forkJoin } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ExampleService } from '../../core/services/example.service';
import { Thing } from '../../core/models/thing.model';
import { Area } from '../../core/models/area.model';

@Component({
  selector: 'app-subscribe-shell',
  standalone: false,
  templateUrl: './subscribe.component.html',
  styleUrls: ['./subscribe.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubscribeComponent implements OnInit {
  private readonly exampleService = inject(ExampleService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal<boolean>(true);
  protected readonly error = signal<string | null>(null);
  protected readonly things = signal<Thing[]>([]);
  protected readonly areas = signal<Area[]>([]);

  protected readonly totalThings = computed(() => this.things().length);

  protected readonly areaName = (areaId: number): string => {
    const area = this.areas().find((entry) => entry.areaId === areaId);
    return area?.name ?? 'Unknown area';
  };

  protected readonly trackByThingId = (_: number, thing: Thing): number => thing.id;

  ngOnInit(): void {
    this.fetchData();
  }

  private fetchData(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      things: this.exampleService.getThings(),
      areas: this.exampleService.getAreas()
    })
  .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ things, areas }) => {
          this.things.set(things);
          this.areas.set(areas);
        },
        error: () => {
          this.error.set('Unable to load things and areas. Please retry later.');
          this.loading.set(false);
          this.things.set([]);
          this.areas.set([]);
        },
        complete: () => {
          this.loading.set(false);
        }
      });
  }
}

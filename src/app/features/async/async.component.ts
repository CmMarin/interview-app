import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject } from '@angular/core';
import { Observable, ReplaySubject, defer, forkJoin, of } from 'rxjs';
import { catchError, map, shareReplay, startWith, switchMap } from 'rxjs/operators';

import { ExampleService } from '../../core/services/example.service';
import { Thing } from '../../core/models/thing.model';
import { Area } from '../../core/models/area.model';

type AsyncViewModel = {
  loading: boolean;
  error: string | null;
  things: Thing[];
  areas: Area[];
  totalThings: number;
};

@Component({
  selector: 'app-async-shell',
  standalone: false,
  templateUrl: './async.component.html',
  styleUrls: ['./async.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AsyncComponent {
  private readonly exampleService = inject(ExampleService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly reload$ = new ReplaySubject<void>(1);

  private readonly initialState: AsyncViewModel = {
    loading: true,
    error: null,
    things: [] as Thing[],
    areas: [] as Area[],
    totalThings: 0
  };

  protected readonly vm$: Observable<AsyncViewModel> = this.reload$.pipe(
    startWith(void 0),
    switchMap(() =>
      this.isBrowser
        ? defer(() =>
            forkJoin({
              things: this.exampleService.getThings(),
              areas: this.exampleService.getAreas()
            })
          ).pipe(
            map(({ things, areas }) => ({
              loading: false,
              error: null,
              things,
              areas,
              totalThings: things.length
            })),
            catchError(() =>
              of({
                loading: false,
                error: 'Unable to load things and areas. Please retry later.',
                things: [] as Thing[],
                areas: [] as Area[],
                totalThings: 0
              })
            )
          )
        : of(this.initialState)
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor() {
    if (this.isBrowser) {
      queueMicrotask(() => this.reload$.next());
    }
  }

  protected readonly trackByThingId = (_: number, thing: Thing): number => thing.id;

  protected readonly areaName = (areaId: number, areas: Area[]): string => {
    const area = areas.find((entry) => entry.areaId === areaId);
    return area?.name ?? 'Unknown area';
  };
}

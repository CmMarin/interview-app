import { NgClass, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostBinding, Input } from '@angular/core';

import { Area } from '../../../core/models/area.model';
import { Thing } from '../../../core/models/thing.model';

interface ZoneCluster {
  parent: Thing;
  children: Thing[];
}

type TileStatus = 'none' | 'active' | 'open' | 'closed';
type TileVisualState = TileStatus | 'child';

interface TileView {
  thing: Thing;
  hasRightConnector: boolean;
  isChild: boolean;
  displayState: TileVisualState;
}

interface ZoneView {
  areaId: number;
  name: string;
  rows: TileView[][];
}

const ORPHAN_AREA_ID = -1;
const DEFAULT_TILES_PER_ROW = 10;
const DEFAULT_TILE_GAP = '0.75rem';

@Component({
  selector: 'app-zones-board',
  standalone: true,
  imports: [NgFor, NgIf, NgClass],
  templateUrl: './zones-board.component.html',
  styleUrls: ['./zones-board.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ZonesBoardComponent {
  private readonly collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base',
  });

  private static readonly statusPriority: Record<TileStatus, number> = {
    none: 0,
    open: 1,
    closed: 2,
    active: 3,
  };

  private _areas: Area[] = [];
  private _things: Thing[] = [];
  private tilesPerRowValue = DEFAULT_TILES_PER_ROW;

  protected zones: ZoneView[] = [];

  @HostBinding('style.--tiles-per-row')
  protected tilesPerRowCss = `${DEFAULT_TILES_PER_ROW}`;

  @HostBinding('style.--tile-gap')
  protected tileGapCss = DEFAULT_TILE_GAP;

  @Input({ required: true })
  set areas(value: Area[]) {
    this._areas = value ?? [];
    this.syncZones();
  }

  @Input({ required: true })
  set things(value: Thing[]) {
    this._things = value ?? [];
    this.syncZones();
  }

  @Input()
  emptyMessage = 'No tiles available.';

  @Input()
  set tilesPerRow(value: number | string) {
    const parsed = Number(value);
    const normalized = Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : DEFAULT_TILES_PER_ROW;
    if (normalized === this.tilesPerRowValue) {
      return;
    }

    this.tilesPerRowValue = normalized;
    this.tilesPerRowCss = String(normalized);
    this.syncZones();
  }

  protected trackByAreaId(_: number, zone: ZoneView): number {
    return zone.areaId;
  }

  protected trackByRowIndex(index: number): number {
    return index;
  }

  protected trackByTile(_: number, tile: TileView): number {
    return tile.thing.id;
  }

  protected statusClass(tile: TileView): string {
    switch (tile.displayState) {
      case 'child':
        return 'zone-card--child';
      case 'closed':
        return 'zone-card--closed';
      case 'active':
        return 'zone-card--active';
      default:
        return '';
    }
  }

  protected tileTitle(thing: Thing): string {
    const parts = [
      `SKU ${thing.sku}`,
      `Status: ${thing.status}`,
      `Default SKU: ${thing.defaultSku}`,
      `Joined with: ${thing.joinedWith ?? 'none'}`,
      `Active count: ${thing.countActive}`,
    ];

    return parts.join(' · ');
  }

  private syncZones(): void {
    if (!this._areas.length && !this._things.length) {
      this.zones = [];
      return;
    }

    const areasById = new Map(this._areas.map((area) => [area.areaId, area]));
    const areaIdsInOrder = this._areas.map((area) => area.areaId);

    const thingsByArea = new Map<number, Thing[]>();
    for (const thing of this._things) {
      const list = thingsByArea.get(thing.areaId) ?? [];
      list.push(thing);
      thingsByArea.set(thing.areaId, list);
    }

    const zones: ZoneView[] = [];

    for (const areaId of areaIdsInOrder) {
      const area = areasById.get(areaId);
      if (!area) {
        continue;
      }

      const areaThings = (thingsByArea.get(areaId) ?? []).slice();
      const clusters = this.buildClusters(areaThings);
      const rows = this.buildRows(clusters);
      zones.push({
        areaId,
        name: area.name,
        rows,
      });
    }

    const knownAreaIds = new Set(areaIdsInOrder);
    const orphanThings = this._things.filter((thing) => !knownAreaIds.has(thing.areaId));

    if (orphanThings.length) {
      zones.push({
        areaId: ORPHAN_AREA_ID,
        name: 'Unassigned',
        rows: this.buildRows(this.buildClusters(orphanThings)),
      });
    }

    this.zones = zones;
  }

  private buildClusters(areaThings: Thing[]): ZoneCluster[] {
    if (!areaThings.length) {
      return [];
    }

    const sorted = areaThings.slice().sort((a, b) => this.collator.compare(a.sku, b.sku));
    const byId = new Map(sorted.map((thing) => [thing.id, thing]));
    const assigned = new Set<number>();

    const parentCandidates = sorted.filter((thing) => {
      if (thing.joinedWith === null) {
        return true;
      }

      const parent = byId.get(thing.joinedWith);
      return !parent;
    });

    const uniqueParents = Array.from(new Set(parentCandidates.map((item) => item.id)))
      .map((id) => byId.get(id)!)
      .sort((a, b) => this.collator.compare(a.sku, b.sku));

    const clusters: ZoneCluster[] = [];

    for (const parent of uniqueParents) {
      if (!parent || assigned.has(parent.id)) {
        continue;
      }

      const children = sorted
        .filter((candidate) => candidate.joinedWith === parent.id)
        .sort((a, b) => this.collator.compare(a.sku, b.sku));

      clusters.push({ parent, children });

      assigned.add(parent.id);
      for (const child of children) {
        assigned.add(child.id);
      }
    }

    for (const thing of sorted) {
      if (assigned.has(thing.id)) {
        continue;
      }

      clusters.push({ parent: thing, children: [] });
      assigned.add(thing.id);
    }

    return clusters.sort((a, b) => {
      const typeOrder = Number(a.children.length === 0) - Number(b.children.length === 0);
      if (typeOrder !== 0) {
        return typeOrder;
      }

      return this.collator.compare(a.parent.sku, b.parent.sku);
    });
  }

  private buildRows(clusters: ZoneCluster[]): TileView[][] {
    if (!clusters.length) {
      return [];
    }

    const rows: TileView[][] = [];
    let currentRow: TileView[] = [];

    const pushRow = () => {
      if (!currentRow.length) {
        return;
      }

      currentRow[currentRow.length - 1].hasRightConnector = false;
      rows.push(currentRow);
      currentRow = [];
    };

    for (const cluster of clusters) {
      const members = [cluster.parent, ...cluster.children];
      if (!members.length) {
        continue;
      }

      if (currentRow.length && currentRow.length + members.length > this.tilesPerRowValue) {
        pushRow();
      }

      const memberStatuses = members.map((thing) => this.getThingStatus(thing));
      const worstStatus = this.pickWorstStatus(memberStatuses);

      members.forEach((thing, index) => {
        const tile: TileView = {
          thing,
          hasRightConnector: index < members.length - 1,
          isChild: index > 0,
          displayState: index === 0 ? worstStatus : 'child',
        };

        currentRow.push(tile);
      });

      if (currentRow.length === this.tilesPerRowValue) {
        pushRow();
      }
    }

    pushRow();

    return rows;
  }

  private getThingStatus(thing: Thing): TileStatus {
    if (thing.countActive > 0) {
      return 'active';
    }

    if (thing.status === 'closed') {
      return 'closed';
    }

    if (thing.status === 'open') {
      return 'open';
    }

    return 'none';
  }

  private pickWorstStatus(statuses: TileStatus[]): TileStatus {
    if (!statuses.length) {
      return 'none';
    }

    return statuses.reduce((worst, current) =>
      ZonesBoardComponent.statusPriority[current] > ZonesBoardComponent.statusPriority[worst] ? current : worst,
    statuses[0]);
  }
}

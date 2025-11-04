import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { AsyncComponent } from './async.component';
import { ThingsSummaryComponent } from '../../shared/components/things-summary/things-summary.component';
import { ThingsTableComponent } from '../../shared/components/things-table/things-table.component';

const routes: Routes = [
  {
    path: '',
    component: AsyncComponent,
  },
];

@NgModule({
  declarations: [AsyncComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ThingsSummaryComponent,
    ThingsTableComponent,
  ],
})
export class AsyncModule {}

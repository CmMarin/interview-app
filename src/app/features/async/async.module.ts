import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { AsyncComponent } from './async.component';
import { ZonesBoardComponent } from '../../shared/components/zones-board/zones-board.component';

const routes: Routes = [
  {
    path: '',
    component: AsyncComponent,
  },
];

@NgModule({
  declarations: [AsyncComponent],
  imports: [CommonModule, RouterModule.forChild(routes), ZonesBoardComponent],
})
export class AsyncModule {}

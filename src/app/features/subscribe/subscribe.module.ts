import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SubscribeComponent } from './subscribe.component';
import { ZonesBoardComponent } from '../../shared/components/zones-board/zones-board.component';

const routes: Routes = [
  {
    path: '',
    component: SubscribeComponent,
  },
];

@NgModule({
  declarations: [SubscribeComponent],
  imports: [CommonModule, RouterModule.forChild(routes), ZonesBoardComponent],
})
export class SubscribeModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SubscribeComponent } from './subscribe.component';

const routes: Routes = [
  {
    path: '',
    component: SubscribeComponent
  }
];

@NgModule({
  declarations: [SubscribeComponent],
  imports: [CommonModule, RouterModule.forChild(routes)]
})
export class SubscribeModule {}

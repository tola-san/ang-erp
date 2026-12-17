import { Component, input } from '@angular/core';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { Order } from '../../erp/erp.store';

@Component({
  selector: 'app-order-status',
  imports: [HlmBadge],
  template: `<span
    hlmBadge
    [variant]="
      status() === 'Completed' ? 'default' : status() === 'Cancelled' ? 'secondary' : 'outline'
    "
    >{{ status() }}</span
  >`,
})
export class OrderStatus {
  readonly status = input.required<Order['status']>();
}

import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmTable, HlmTHead, HlmTBody, HlmTr, HlmTh, HlmTd } from '@spartan-ng/helm/table';
import { ErpService } from '../../erp/erp.service';
import { PageHeader } from '../../shared/components/page-header';
import { OrderStatus } from '../../shared/components/order-status';

@Component({
  selector: 'app-overview-page',
  imports: [
    CurrencyPipe,
    RouterLink,
    HlmButton,
    HlmCard,
    HlmBadge,
    HlmTable,
    HlmTHead,
    HlmTBody,
    HlmTr,
    HlmTh,
    HlmTd,
    PageHeader,
    OrderStatus,
  ],
  templateUrl: './overview.page.html',
})
export class OverviewPage {
  protected readonly erp = inject(ErpService);
  protected readonly completedTotal = computed(() =>
    this.erp
      .data()
      .orders.filter((order) => order.status === 'Completed')
      .reduce((total, order) => total + order.quantity * order.unitPrice, 0),
  );
  protected readonly inventoryValue = computed(() =>
    this.erp.data().products.reduce((total, product) => total + product.price * product.stock, 0),
  );
  protected readonly lowStock = computed(() =>
    this.erp.data().products.filter((product) => product.stock < 5),
  );
  protected readonly pendingCount = computed(
    () => this.erp.data().orders.filter((order) => order.status === 'Pending').length,
  );
}

import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HlmNativeSelect, HlmNativeSelectOption } from '@spartan-ng/helm/native-select';
import { OrderStatus } from '../../shared/components/order-status';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmAlert, HlmAlertDescription } from '@spartan-ng/helm/alert';
import { HlmTable, HlmTHead, HlmTBody, HlmTr, HlmTh, HlmTd } from '@spartan-ng/helm/table';
import { Order } from '../../erp/erp.store';
import { ErpService, OrderDraft } from '../../erp/erp.service';
import { RecordPageState } from '../../shared/state/record-page-state';
import { PageHeader } from '../../shared/components/page-header';
import { RecordFeedback } from '../../shared/components/record-feedback';

@Component({
  selector: 'app-orders-page',
  imports: [
    FormsModule,
    CurrencyPipe,
    DatePipe,
    HlmNativeSelect,
    HlmNativeSelectOption,
    OrderStatus,
    HlmButton,
    HlmCard,
    HlmInput,
    HlmAlert,
    HlmAlertDescription,
    HlmTable,
    HlmTHead,
    HlmTBody,
    HlmTr,
    HlmTh,
    HlmTd,
    PageHeader,
    RecordFeedback,
  ],
  templateUrl: './orders.page.html',
})
export class OrdersPage {
  protected readonly erp = inject(ErpService);
  protected readonly ui = new RecordPageState();
  protected order: OrderDraft = { customerId: '', productId: '', quantity: 1, status: 'Pending' };
  protected readonly orders = computed(() =>
    this.erp
      .data()
      .orders.filter((record) =>
        this.ui.matches(
          record.id,
          this.erp.customerName(record.customerId),
          this.erp.productName(record.productId),
          record.status,
        ),
      ),
  );

  protected openEditor(record?: Order): void {
    this.order = record
      ? { ...record }
      : { customerId: '', productId: '', quantity: 1, status: 'Pending' };
    this.ui.open(record?.id);
  }

  protected save(): void {
    this.ui.saved(this.erp.saveOrder(this.order, this.ui.editingId));
  }

  protected requestDelete(id: string, name: string): void {
    this.ui.requestDelete(id, name, this.erp.deletionError('orders', id));
  }

  protected confirmDelete(): void {
    const target = this.ui.deleting();
    if (target) this.ui.deleted(this.erp.deleteRecord('orders', target.id));
  }
}

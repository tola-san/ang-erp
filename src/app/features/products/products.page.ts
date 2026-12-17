import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmAlert, HlmAlertDescription } from '@spartan-ng/helm/alert';
import { HlmTable, HlmTHead, HlmTBody, HlmTr, HlmTh, HlmTd } from '@spartan-ng/helm/table';
import { Product } from '../../erp/erp.store';
import { ErpService, ProductDraft } from '../../erp/erp.service';
import { RecordPageState } from '../../shared/state/record-page-state';
import { PageHeader } from '../../shared/components/page-header';
import { RecordFeedback } from '../../shared/components/record-feedback';

@Component({
  selector: 'app-products-page',
  imports: [
    FormsModule,
    CurrencyPipe,
    HlmBadge,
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
  templateUrl: './products.page.html',
})
export class ProductsPage {
  protected readonly erp = inject(ErpService);
  protected readonly ui = new RecordPageState();
  protected product: ProductDraft = { name: '', sku: '', price: 0, stock: 0 };
  protected readonly products = computed(() =>
    this.erp.data().products.filter((record) => this.ui.matches(record.name, record.sku)),
  );

  protected openEditor(record?: Product): void {
    this.product = record ? { ...record } : { name: '', sku: '', price: 0, stock: 0 };
    this.ui.open(record?.id);
  }

  protected save(): void {
    this.ui.saved(this.erp.saveProduct(this.product, this.ui.editingId));
  }

  protected requestDelete(id: string, name: string): void {
    this.ui.requestDelete(id, name, this.erp.deletionError('products', id));
  }

  protected confirmDelete(): void {
    const target = this.ui.deleting();
    if (target) this.ui.deleted(this.erp.deleteRecord('products', target.id));
  }
}

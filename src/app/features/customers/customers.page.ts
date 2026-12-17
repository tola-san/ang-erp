import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmAlert, HlmAlertDescription } from '@spartan-ng/helm/alert';
import { HlmTable, HlmTHead, HlmTBody, HlmTr, HlmTh, HlmTd } from '@spartan-ng/helm/table';
import { Customer } from '../../erp/erp.store';
import { ErpService, CustomerDraft } from '../../erp/erp.service';
import { RecordPageState } from '../../shared/state/record-page-state';
import { PageHeader } from '../../shared/components/page-header';
import { RecordFeedback } from '../../shared/components/record-feedback';

@Component({
  selector: 'app-customers-page',
  imports: [
    FormsModule,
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
  templateUrl: './customers.page.html',
})
export class CustomersPage {
  protected readonly erp = inject(ErpService);
  protected readonly ui = new RecordPageState();
  protected customer: CustomerDraft = { name: '', email: '', phone: '' };
  protected readonly customers = computed(() =>
    this.erp
      .data()
      .customers.filter((record) => this.ui.matches(record.name, record.email, record.phone)),
  );

  protected openEditor(record?: Customer): void {
    this.customer = record ? { ...record } : { name: '', email: '', phone: '' };
    this.ui.open(record?.id);
  }

  protected save(): void {
    this.ui.saved(this.erp.saveCustomer(this.customer, this.ui.editingId));
  }

  protected requestDelete(id: string, name: string): void {
    this.ui.requestDelete(id, name, this.erp.deletionError('customers', id));
  }

  protected confirmDelete(): void {
    const target = this.ui.deleting();
    if (target) this.ui.deleted(this.erp.deleteRecord('customers', target.id));
  }
}

import { Component, input, output } from '@angular/core';
import { HlmAlert, HlmAlertDescription } from '@spartan-ng/helm/alert';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCard } from '@spartan-ng/helm/card';
import { DeleteTarget } from '../state/record-page-state';

@Component({
  selector: 'app-record-feedback',
  imports: [HlmAlert, HlmAlertDescription, HlmButton, HlmCard],
  template: `
    @if (message()) {
      <div hlmAlert class="mb-5" role="status">
        <p hlmAlertDescription>{{ message() }}</p>
      </div>
    }
    @if (deleting(); as target) {
      <section
        hlmCard
        class="mb-6 flex-col items-start justify-between gap-5 p-6 md:flex-row md:items-center"
        aria-label="Confirm deletion"
      >
        <div>
          <h2 class="text-base font-semibold">Delete {{ target.name }}?</h2>
          <p class="mt-1.5 text-xs text-muted-foreground">
            This permanently removes the record from this workspace.
          </p>
        </div>
        <div class="flex gap-2.5">
          <button hlmBtn variant="outline" type="button" (click)="cancel.emit()">Cancel</button>
          <button hlmBtn variant="destructive" type="button" (click)="confirm.emit()">
            Delete record
          </button>
        </div>
      </section>
    }
  `,
})
export class RecordFeedback {
  readonly message = input('');
  readonly deleting = input<DeleteTarget | null>(null);
  readonly cancel = output<void>();
  readonly confirm = output<void>();
}

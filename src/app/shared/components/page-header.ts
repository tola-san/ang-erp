import { Component, input, output } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-page-header',
  imports: [HlmButton],
  template: `
    <div
      class="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center md:gap-5"
    >
      <div>
        <p class="mb-2.5 text-xs font-bold tracking-widest text-primary">
          YOUR BUSINESS, ORGANIZED
        </p>
        <h1 class="text-3xl font-semibold tracking-tight">{{ title() }}</h1>
        <p class="mt-2.5 text-sm text-muted-foreground">{{ description() }}</p>
      </div>
      @if (actionLabel()) {
        <button hlmBtn type="button" (click)="action.emit()">{{ actionLabel() }}</button>
      }
    </div>
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly actionLabel = input('');
  readonly action = output<void>();
}

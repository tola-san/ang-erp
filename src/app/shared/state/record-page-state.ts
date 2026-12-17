import { signal } from '@angular/core';

export interface DeleteTarget {
  id: string;
  name: string;
}

/** Each page owns a fresh instance, so form/search state resets when leaving its route. */
export class RecordPageState {
  readonly search = signal('');
  readonly editor = signal(false);
  readonly deleting = signal<DeleteTarget | null>(null);
  readonly message = signal('');
  readonly formError = signal('');
  editingId: string | null = null;

  matches(...values: string[]): boolean {
    const query = this.search().trim().toLowerCase();
    return values.some((value) => value.toLowerCase().includes(query));
  }

  open(id: string | null = null): void {
    this.editingId = id;
    this.formError.set('');
    this.message.set('');
    this.deleting.set(null);
    this.editor.set(true);
  }

  saved(error: string | null): void {
    this.formError.set(error ?? '');
    if (error) return;
    this.message.set(this.editingId ? 'Record updated.' : 'Record created.');
    this.editor.set(false);
  }

  requestDelete(id: string, name: string, error: string | null): void {
    this.message.set(error ?? '');
    if (error) return;
    this.editor.set(false);
    this.deleting.set({ id, name });
  }

  deleted(error: string | null): void {
    this.message.set(error ?? 'Record deleted.');
    if (!error) this.deleting.set(null);
  }
}

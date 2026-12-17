import { Injectable, inject } from '@angular/core';
import { Customer, ErpData, ErpStore, Order, Product } from './erp.store';

export type RecordKind = 'products' | 'customers' | 'orders';
export type ProductDraft = Omit<Product, 'id'>;
export type CustomerDraft = Omit<Customer, 'id'>;
export type OrderDraft = Pick<Order, 'customerId' | 'productId' | 'quantity' | 'status'>;

/** Business rules shared by the routed features. Null means the operation succeeded. */
@Injectable({ providedIn: 'root' })
export class ErpService {
  private readonly store = inject(ErpStore);
  readonly data = this.store.data;

  customerName(id: string): string {
    return this.data().customers.find((customer) => customer.id === id)?.name ?? 'Unknown customer';
  }

  productName(id: string): string {
    return this.data().products.find((product) => product.id === id)?.name ?? 'Unknown product';
  }

  saveProduct(draft: ProductDraft, editingId: string | null): string | null {
    const product: Product = {
      ...draft,
      id: editingId ?? crypto.randomUUID(),
      name: draft.name.trim(),
      sku: draft.sku.trim(),
    };
    if (
      !product.name ||
      !product.sku ||
      !Number.isFinite(product.price) ||
      product.price < 0 ||
      !Number.isInteger(product.stock) ||
      product.stock < 0
    ) {
      return 'Enter a name, SKU, nonnegative price, and whole-number stock.';
    }
    if (
      this.data().products.some(
        (item) => item.id !== product.id && item.sku.toLowerCase() === product.sku.toLowerCase(),
      )
    )
      return 'This SKU is already in use.';
    if (editingId && !this.data().products.some((item) => item.id === editingId))
      return 'This product no longer exists.';
    return this.persist({
      ...this.data(),
      products: this.upsert(this.data().products, product, editingId),
    });
  }

  saveCustomer(draft: CustomerDraft, editingId: string | null): string | null {
    const customer: Customer = {
      ...draft,
      id: editingId ?? crypto.randomUUID(),
      name: draft.name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    };
    if (!customer.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email))
      return 'Enter a customer name and valid email address.';
    if (
      this.data().customers.some(
        (item) =>
          item.id !== customer.id && item.email.toLowerCase() === customer.email.toLowerCase(),
      )
    )
      return 'This email address is already in use.';
    if (editingId && !this.data().customers.some((item) => item.id === editingId))
      return 'This customer no longer exists.';
    return this.persist({
      ...this.data(),
      customers: this.upsert(this.data().customers, customer, editingId),
    });
  }

  saveOrder(draft: OrderDraft, editingId: string | null): string | null {
    const product = this.data().products.find((item) => item.id === draft.productId);
    if (
      !product ||
      !this.data().customers.some((item) => item.id === draft.customerId) ||
      !Number.isInteger(draft.quantity) ||
      draft.quantity < 1
    )
      return 'Choose a customer and product, and enter a positive whole-number quantity.';
    const previous = this.data().orders.find((item) => item.id === editingId);
    if (editingId && !previous) return 'This order no longer exists.';
    const order: Order = {
      ...draft,
      id: editingId ?? crypto.randomUUID(),
      unitPrice: previous?.productId === product.id ? previous.unitPrice : product.price,
      date: previous?.date ?? new Date().toISOString(),
    };
    if (!Number.isFinite(order.quantity * order.unitPrice))
      return 'The order total is too large. Reduce the price or quantity.';
    return this.persist({
      ...this.data(),
      orders: this.upsert(this.data().orders, order, editingId),
    });
  }

  deletionError(kind: RecordKind, id: string): string | null {
    if (
      kind !== 'orders' &&
      this.data().orders.some((order) =>
        kind === 'products' ? order.productId === id : order.customerId === id,
      )
    )
      return 'This record is used by an order. Remove its orders before deleting it.';
    return null;
  }

  deleteRecord(kind: RecordKind, id: string): string | null {
    const error = this.deletionError(kind, id);
    if (error) return error;
    const data = this.data();
    if (kind === 'products')
      return this.persist({ ...data, products: data.products.filter((item) => item.id !== id) });
    if (kind === 'customers')
      return this.persist({ ...data, customers: data.customers.filter((item) => item.id !== id) });
    return this.persist({ ...data, orders: data.orders.filter((item) => item.id !== id) });
  }

  private upsert<T extends { id: string }>(records: T[], record: T, editingId: string | null): T[] {
    return editingId
      ? records.map((item) => (item.id === editingId ? record : item))
      : [...records, record];
  }

  private persist(data: ErpData): string | null {
    return this.store.save(data) ? null : this.store.error() || 'Unable to save this record.';
  }
}

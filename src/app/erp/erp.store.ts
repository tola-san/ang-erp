import { Injectable, signal } from '@angular/core';

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
}



export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}



export interface Order {
  id: string;
  customerId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  status: 'Pending' | 'Completed' | 'Cancelled';
  date: string;
}

export interface ErpData {
  products: Product[];
  customers: Customer[];
  orders: Order[];
}


export const STORAGE_KEY = 'mini-erp-v1';

const initialData: ErpData = {
  products: [],
  customers: [],
  orders: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validData(value: unknown): value is ErpData {
  if (!isRecord(value)) return false;
  const products = value['products'];
  const customers = value['customers'];
  const orders = value['orders'];
  if (!Array.isArray(products) || !Array.isArray(customers) || !Array.isArray(orders)) {
    return false;
  }
  const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
  const amount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  if (
    !products.every(
      (p) =>
        isRecord(p) &&
        text(p['id']) &&
        text(p['name']) &&
        text(p['sku']) &&
        amount(p['price']) &&
        amount(p['stock']) &&
        Number.isInteger(p['stock']),
    )
  )
    return false;
  if (
    !customers.every(
      (c) =>
        isRecord(c) &&
        text(c['id']) &&
        text(c['name']) &&
        text(c['email']) &&
        typeof c['phone'] === 'string',
    )
  )
    return false;
  const ids = [...products, ...customers, ...orders].map((item) =>
    isRecord(item) ? item['id'] : undefined,
  );
  if (new Set(ids).size !== ids.length) return false;
  return orders.every(
    (o) =>
      isRecord(o) &&
      text(o['id']) &&
      products.some((p) => p.id === o['productId']) &&
      customers.some((c) => c.id === o['customerId']) &&
      amount(o['quantity']) &&
      o['quantity'] > 0 &&
      Number.isInteger(o['quantity']) &&
      amount(o['unitPrice']) &&
      ['Pending', 'Completed', 'Cancelled'].includes(String(o['status'])) &&
      text(o['date']) &&
      !Number.isNaN(Date.parse(o['date'])),
  );
}

@Injectable({ providedIn: 'root' })

export class ErpStore {
  private readonly state = signal<ErpData>(initialData);
  readonly data = this.state.asReadonly();
  readonly error = signal('');
  private canSave = true;

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (!validData(parsed)) throw new Error('Invalid saved data');
        this.state.set(parsed);
      }
    } catch {
      this.canSave = false;
      this.error.set(
        'Saved data could not be loaded. Changes are disabled to protect existing records. Check browser storage and reload.',
      );
    }
  }

  save(next: ErpData): boolean {
    if (!this.canSave) return false;
    if (!validData(next)) {
      this.error.set('The records contain invalid data. Please check your entries.');
      return false;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      this.state.set(next);
      this.error.set('');
      return true;
    } catch {
      this.error.set(
        'Unable to save. Browser storage may be full or unavailable. Your changes have not been saved.',
      );
      return false;
    }
  }
}

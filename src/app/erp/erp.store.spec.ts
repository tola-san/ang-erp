import { TestBed } from '@angular/core/testing';
import { ErpData, ErpStore, STORAGE_KEY } from './erp.store';

const sample: ErpData = {
  products: [{ id: 'p1', name: 'Lamp', sku: 'L1', price: 20, stock: 10 }],
  customers: [{ id: 'c1', name: 'Alex', email: 'alex@example.com', phone: '' }],
  orders: [
    {
      id: 'o1',
      customerId: 'c1',
      productId: 'p1',
      quantity: 2,
      unitPrice: 20,
      status: 'Completed',
      date: '2026-12-15T00:00:00Z',
    },
  ],
};

describe('ERP persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });
  afterEach(() => vi.restoreAllMocks());

  it('persists and reloads related records', () => {
    const store = TestBed.inject(ErpStore);
    expect(store.save(sample)).toBe(true);
    TestBed.resetTestingModule();
    expect(TestBed.inject(ErpStore).data()).toEqual(sample);
  });

  it('rejects an order whose product is missing', () => {
    const store = TestBed.inject(ErpStore);
    expect(store.save({ ...sample, products: [] })).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('preserves existing state when storage fails', () => {
    const store = TestBed.inject(ErpStore);
    expect(store.save(sample)).toBe(true);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota');
    });
    expect(store.save({ products: [], customers: [], orders: [] })).toBe(false);
    expect(store.data()).toEqual(sample);
    expect(store.error()).toContain('Unable to save');
  });

  it('protects unreadable saved data from being overwritten', () => {
    localStorage.setItem(STORAGE_KEY, '{broken');
    const store = TestBed.inject(ErpStore);
    expect(store.error()).toContain('could not be loaded');
    expect(store.save(sample)).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{broken');
  });
});

import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { filter, firstValueFrom } from 'rxjs';
import { routes } from './app.routes';
import { ErpStore, STORAGE_KEY } from './erp/erp.store';

describe('Mini ERP', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideLocationMocks()],
    }).compileComponents();
    TestBed.inject(Router).setUpLocationChangeListener();
  });

  it('creates, edits, searches, and deletes a product through the UI', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/overview');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const click = async (text: string) => {
      const button = Array.from(root.querySelectorAll<HTMLElement>('button, a')).find(
        (b) => b.textContent?.trim() === text,
      );
      expect(button, `Button ${text} exists`).toBeTruthy();
      button!.click();
      await fixture.whenStable();
    };
    const fill = async (name: string, value: string) => {
      const input = root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    await click('Products');
    await click('+ Add product');
    await fill('name', 'Desk lamp');
    await fill('sku', 'LAMP-01');
    await fill('price', '25');
    await fill('stock', '8');
    await click('Save record');
    expect(root.querySelector('tbody')?.textContent).toContain('Desk lamp');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).products[0].price).toBe(25);
    await click('Edit');
    await fill('name', 'Reading lamp');
    await click('Save record');
    expect(root.querySelector('tbody')?.textContent).toContain('Reading lamp');
    const search = root.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'no match';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(root.textContent).toContain('No products match your search.');
    search.value = '';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    await click('Delete');
    await click('Delete record');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).products).toEqual([]);
  });

  it('manages customers and orders while protecting linked records and original prices', async () => {
    const store = TestBed.inject(ErpStore);
    store.save({
      products: [{ id: 'p1', name: 'Lamp', sku: 'L1', price: 25, stock: 8 }],
      customers: [],
      orders: [],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/overview');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const click = async (text: string) => {
      const button = Array.from(root.querySelectorAll<HTMLElement>('button, a')).find(
        (b) => b.textContent?.trim() === text,
      );
      expect(button, `Button ${text} exists`).toBeTruthy();
      button!.click();
      await fixture.whenStable();
    };
    const fill = async (name: string, value: string, select = false) => {
      const control = root.querySelector<HTMLElement>(`[name="${name}"]`)!;
      const field = (control.querySelector('select') ?? control) as
        HTMLInputElement | HTMLSelectElement;
      field.value = value;
      field.dispatchEvent(new Event(select ? 'change' : 'input'));
      await fixture.whenStable();
    };
    await click('Customers');
    await click('+ Add customer');
    await fill('name', 'Alex');
    await fill('email', 'alex@example.com');
    await click('Save record');
    await click('Edit');
    await fill('phone', '123456');
    await click('Save record');
    expect(root.querySelector('tbody')?.textContent).toContain('123456');
    await click('Orders');
    await click('+ Add order');
    await fill('customerId', store.data().customers[0].id, true);
    await fill('productId', 'p1', true);
    await fill('quantity', '2');
    await click('Save record');
    expect(root.querySelector('tbody')?.textContent).toContain('$50.00');
    store.save({ ...store.data(), products: [{ ...store.data().products[0], price: 99 }] });
    await click('Edit');
    await fill('status', 'Completed', true);
    await click('Save record');
    expect(store.data().orders[0].unitPrice).toBe(25);
    await click('Overview');
    expect(root.querySelector('[data-testid="dashboard-metrics"]')?.textContent).toContain(
      '$50.00',
    );
    await click('Customers');
    await click('Delete');
    expect(root.textContent).toContain('This record is used by an order');
    expect(store.data().customers.length).toBe(1);
    await click('Orders');
    await click('Delete');
    await click('Delete record');
    expect(store.data().orders).toEqual([]);
    await click('Customers');
    await click('Delete');
    await click('Delete record');
    expect(store.data().customers).toEqual([]);
  });

  it('rejects duplicate product SKUs without overwriting a record', async () => {
    const store = TestBed.inject(ErpStore);
    store.save({
      products: [{ id: 'p1', name: 'Lamp', sku: 'L1', price: 25, stock: 8 }],
      customers: [],
      orders: [],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/overview');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const click = async (text: string) => {
      Array.from(root.querySelectorAll<HTMLElement>('button, a'))
        .find((b) => b.textContent?.trim() === text)!
        .click();
      await fixture.whenStable();
    };
    await click('Products');
    await click('+ Add product');
    for (const [name, value] of [
      ['name', 'Another lamp'],
      ['sku', 'l1'],
    ]) {
      const input = root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    await fixture.whenStable();
    await click('Save record');
    expect(root.textContent).toContain('This SKU is already in use.');
    expect(store.data().products.length).toBe(1);
  });

  it('loads a feature directly and follows browser history between pages', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);
    await router.navigateByUrl('/products');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('Products');
    expect(root.querySelector('nav a[aria-current="page"]')?.textContent).toContain('Products');
    await router.navigateByUrl('/orders');
    await fixture.whenStable();
    expect(root.querySelector('h1')?.textContent).toBe('Orders');
    const navigation = firstValueFrom(
      router.events.pipe(filter((event) => event instanceof NavigationEnd)),
    );
    location.back();
    await navigation;
    await fixture.whenStable();
    expect(router.url).toBe('/products');
    expect(root.querySelector('h1')?.textContent).toBe('Products');
  });

  it('redirects empty and unknown URLs to overview', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(router.url).toBe('/overview');
    await router.navigateByUrl('/missing-page');
    await fixture.whenStable();
    expect(router.url).toBe('/overview');
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Overview');
  });

  it('renders the overview and empty state', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/overview');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Overview');
    expect(fixture.nativeElement.textContent).toContain('No orders yet.');
  });
});

import { afterNextRender, Component, computed, inject } from '@angular/core';
import { TelegramService } from './core/telegram/telegram.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmAlert, HlmAlertTitle, HlmAlertDescription } from '@spartan-ng/helm/alert';
import { ErpStore } from './erp/erp.store';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideLayoutDashboard,
  lucidePackage,
  lucideUsers,
  lucideShoppingCart,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-root',
  imports: [
    NgIcon,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    HlmButton,
    HlmAlert,
    HlmAlertTitle,
    HlmAlertDescription,
  ],
  providers: [
    provideIcons({
      lucideLayoutDashboard,
      lucidePackage,
      lucideUsers,
      lucideShoppingCart,
    }),
  ],
  templateUrl: './app.html',
  host: { class: 'block' },
})
export class App {
  private readonly telegram = inject(TelegramService);

  constructor() {
    afterNextRender(() => {
      void this.telegram.initialize();
    });
  }

  protected readonly store = inject(ErpStore);
  private readonly router = inject(Router);
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );
  protected readonly navigation = [
    { path: '/overview', label: 'Overview', icon: 'lucideLayoutDashboard' },
    { path: '/products', label: 'Products', icon: 'lucidePackage' },
    { path: '/customers', label: 'Customers', icon: 'lucideUsers' },
    { path: '/orders', label: 'Orders', icon: 'lucideShoppingCart' },
  ];
  protected readonly pageTitle = computed(() => {
    this.navigationEnd();
    return this.router.routerState.snapshot.root.firstChild?.data['pageTitle'] ?? 'Overview';
  });
}

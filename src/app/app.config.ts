import { ApplicationConfig, DEFAULT_CURRENCY_CODE, inject, InjectionToken, LOCALE_ID, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { ActivatedRouteSnapshot, provideRouter, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { CurrencyPipe } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './utils/auth.interceptor';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './services/auth.service';

export const DEFAULT_COUNTRY_CODE = new InjectionToken<string>('DEFAULT_COUNTRY_CODE');

const AUTH_ROUTES = new Set(['login', 'register']);

const isAuthSnapshot = (snapshot: ActivatedRouteSnapshot) =>
    snapshot.url.some((segment) => AUTH_ROUTES.has(segment.path));

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideRouter(
            routes,
            withViewTransitions({
                skipInitialTransition: true,
                // Login <-> Registrazione usano la transizione liquida custom,
                // quindi disattiviamo il crossfade nativo che coprirebbe il pannello.
                onViewTransitionCreated: ({ transition, from, to }) => {
                    if (isAuthSnapshot(from) && isAuthSnapshot(to)) {
                        transition.skipTransition();
                    }
                },
            }),
        ),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideAppInitializer(() => firstValueFrom(inject(AuthService).fetchUser())),
        { provide: LOCALE_ID, useValue: 'it-IT' },
        { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
        CurrencyPipe,
        { provide: DEFAULT_COUNTRY_CODE, useValue: 'IT' }
    ]
};
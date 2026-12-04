import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideApi } from './api';
import { environment } from '../environments/environment';
import { backendAuthInterceptor } from './core/auth/backend-auth.interceptor';

import { routes } from './app.routes';

const apiBaseUrl = new URL(environment.apiBaseUrl, 'http://localhost');
if (apiBaseUrl.pathname === '/api') {
  apiBaseUrl.pathname = '';
}
const basePath = apiBaseUrl.toString().replace(/\/$/, '');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled',
      }),
    ),
    provideHttpClient(withXhr(), withInterceptors([backendAuthInterceptor])),
    provideApi({
      basePath,
      withCredentials: true,
    }),
  ],
};

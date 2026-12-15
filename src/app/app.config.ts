import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideLucideIcons } from '@lucide/angular';
import * as iconos from './shared/iconos';
import { routes } from './app.routes';
import { authInterceptor } from './security/auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideLucideIcons(...Object.entries(iconos).map(([name, { node }]) => ({ name, node }))),
    provideRouter(routes, withComponentInputBinding()),
    // HttpClient con fetch y el interceptor que agrega el token JWT
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
  ],
};

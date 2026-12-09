import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { LoginRequest, LoginResponse, Usuario } from '../models/auth';

/** Consume /api/auth del backend. */
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/auth`;

  login(datos: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.url}/login`, datos);
  }

  perfil(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.url}/perfil`);
  }
}

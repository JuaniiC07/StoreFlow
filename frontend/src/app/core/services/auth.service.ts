import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService, User } from './api.service';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'storeflow_token';
  private readonly USER_KEY = 'storeflow_user';

  private _user = signal<User | null>(null);
  private _token = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());
  readonly isAdmin = computed(() => {
    const r = this._user()?.role;
    return typeof r === 'string' ? r === 'ADMIN' : (r as any)?.name === 'ADMIN';
  });
  readonly isOperator = computed(() => {
    const r = this._user()?.role;
    return typeof r === 'string' ? r === 'OPERATOR' : (r as any)?.name === 'OPERATOR';
  });
  readonly isViewer = computed(() => {
    const r = this._user()?.role;
    return typeof r === 'string' ? r === 'VIEWER' : (r as any)?.name === 'VIEWER';
  });
  readonly isClient = computed(() => {
    const r = this._user()?.role;
    return typeof r === 'string' ? r === 'CLIENT' : (r as any)?.name === 'CLIENT';
  });

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(this.TOKEN_KEY);
      const user = localStorage.getItem(this.USER_KEY);
      if (token && user) {
        this._token.set(token);
        this._user.set(JSON.parse(user));
      }
    }
  }

  private saveToStorage(token: string, user: User): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
    this._token.set(token);
    this._user.set(user);
  }

  private clearStorage(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
    this._token.set(null);
    this._user.set(null);
  }

  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, dto).pipe(
      tap(response => this.saveToStorage(response.access_token, response.user)),
      catchError(err => throwError(() => err))
    );
  }

  register(dto: RegisterDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, dto).pipe(
      tap(response => this.saveToStorage(response.access_token, response.user)),
      catchError(err => throwError(() => err))
    );
  }

  logout(): void {
    this.clearStorage();
    this.router.navigate(['/login']);
  }

  getAuthHeader(): { Authorization: string } | {} {
    const token = this._token();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}
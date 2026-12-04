import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID);

    // Ajusta conforme a tua API. Geralmente é /auth/login, /auth/register, etc.
    private apiUrl = 'http://localhost:8080/api/auth';

    currentUser = signal<User | null>(this.getUserFromStorage());

    // ============================================================
    // 1. LOGIN (Universal - Serve para Admin e Cliente)
    // ============================================================
    login(credentials: { email: string; password: string }) {
        return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
            map(response => this.processAuthResponse(response, credentials.email)),
            tap(data => this.handlePostLoginRedirect(data.user))
        );
    }

    // ============================================================
    // 2. REGISTO DE CLIENTE (Loja)
    // ============================================================
    registerCustomer(userData: { name: string; email: string; password: string }) {
        const payload = { ...userData, role: 'CUSTOMER' };

        return this.http.post<any>(`${this.apiUrl}/shop/register`, payload).pipe(
            map(response => this.processAuthResponse(response, userData.email, 'CUSTOMER')),
            tap(data => {
                this.saveSession(data);
                this.router.navigate(['/loja']);
            })
        );
    }

    // ============================================================
    // 3. REGISTO DE ADMIN (Backoffice)
    // ============================================================
    registerAdmin(userData: { name: string; email: string; password: string }) {
        const payload = { ...userData, role: 'ADMIN' };

        return this.http.post<any>(`${this.apiUrl}/admin/register`, payload).pipe(
            map(response => this.processAuthResponse(response, userData.email, 'ADMIN')),
            tap(data => {
                this.saveSession(data);
                this.router.navigate(['/admin/dashboard']);
            })
        );
    }

    updateProfile(userData: Partial<User>): Observable<User> {
        return this.http.put<any>(`${this.apiUrl}/profile`, userData).pipe(
            map(updatedData => new User(updatedData)),
            tap(user => {
                const currentUser = this.currentUser();
                if (currentUser) {
                    Object.assign(currentUser, user);
                    if (isPlatformBrowser(this.platformId)) {
                        localStorage.setItem('luzdorefugio_user', JSON.stringify(currentUser));
                    }
                    this.currentUser.set(new User(currentUser));
                }
            })
        );
    }

    private processAuthResponse(response: any, emailInput: string, forcedRole?: string) {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('luzdorefugio_token', response.token);
        }

        const role = forcedRole || response.role || 'CUSTOMER';

        const user = new User({
            name: response.name || 'Utilizador',
            role: role,
            email: emailInput,
            phone: response.phone,
            nif: response.nif,
            address: response.address,
            city: response.city,
            zipCode: response.zipCode,
        });

        return { token: response.token, user: user };
    }

    private saveSession(data: { token: string; user: User }) {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('luzdorefugio_user', JSON.stringify(data.user));
        }
        this.currentUser.set(data.user);
    }

    private handlePostLoginRedirect(user: User) {
        this.saveSession({ token: this.getToken() || '', user });

        if (user.isAdmin) {
            this.router.navigate(['/admin/dashboard']);
        } else {
            this.router.navigate(['/loja']);
        }
    }

    private getUserFromStorage(): User | null {
        if (!isPlatformBrowser(this.platformId)) {
            return null;
        }

        const userStr = localStorage.getItem('luzdorefugio_user');
        if (userStr) {
            try {
                return new User(JSON.parse(userStr));
            } catch (e) {
                this.logout();
                return null;
            }
        }
        return null;
    }

    logout() {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('luzdorefugio_token');
            localStorage.removeItem('luzdorefugio_user');
        }
        this.currentUser.set(null);
        this.router.navigate(['/loja/login']);
    }

    getToken(): string | null {
        if (!isPlatformBrowser(this.platformId)) {
            return null;
        }
        return localStorage.getItem('luzdorefugio_token');
    }
}

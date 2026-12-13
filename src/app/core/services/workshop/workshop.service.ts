import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface WorkshopSummary {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    date: string;         // ex: "Brevemente" ou "17 Janeiro, 2027"
    duration: string;     // ex: "30 minutos"
    format: string;       // ex: "Online (Zoom / Google Meet)"
    price: string;        // ex: "Gratuito" ou "10€"
    heroUrl: string;
    cardUrl: string;
    featured: boolean;
    active: boolean;
    imgIa?: boolean;
}

export interface WorkshopDetail extends WorkshopSummary {
    registrationUrl: string; // link para Google Forms, WhatsApp, email ou checkout
    content: string;         // HTML com o programa completo
}

@Injectable({ providedIn: 'root' })
export class WorkshopService {
    private http = inject(HttpClient);
    private basePath = '/data/workshops';

    getAll(): Observable<WorkshopSummary[]> {
        return this.http.get<WorkshopSummary[]>(`${this.basePath}/index.json`).pipe(
            map(items => items.map(item => ({
                ...item,
                heroUrl: `${this.basePath}/${item.slug}/${item.heroUrl}`,
                cardUrl: `${this.basePath}/${item.slug}/${item.cardUrl}`
            })))
        );
    }

    getBySlug(slug: string): Observable<WorkshopDetail> {
        return this.http.get<WorkshopDetail>(`${this.basePath}/${slug}/workshop.json`).pipe(
            map(item => ({
                ...item,
                heroUrl: `${this.basePath}/${slug}/${item.heroUrl}`
            }))
        );
    }
}

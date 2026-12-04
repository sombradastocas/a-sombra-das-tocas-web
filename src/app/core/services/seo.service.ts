import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoConfig {
    title: string;
    description: string;
    image?: string;
    url?: string;
    type?: 'website' | 'article' | 'product';
}

@Injectable({ providedIn: 'root' })
export class SeoService {
    private title = inject(Title);
    private meta = inject(Meta);
    private document = inject(DOCUMENT);

    private readonly siteName = 'A Sombra das Tocas';
    private readonly baseUrl = 'https://www.sombradastocas.pt';
    private readonly defaultImage = 'https://www.sombradastocas.pt/assets/og-default.jpg'; // ajusta para uma imagem real tua

    updateSeo(config: SeoConfig) {
        const fullTitle = config.title.includes(this.siteName)
            ? config.title
            : `${config.title} | ${this.siteName}`;
        const fullUrl = config.url ? `${this.baseUrl}${config.url}` : this.baseUrl;
        const image = config.image || this.defaultImage;
        const type = config.type || 'website';

        // 1. Título e Meta Description (Google)
        this.title.setTitle(fullTitle);
        this.meta.updateTag({ name: 'description', content: config.description });

        // 2. Open Graph (WhatsApp, Facebook, Instagram, LinkedIn)
        this.meta.updateTag({ property: 'og:title', content: fullTitle });
        this.meta.updateTag({ property: 'og:description', content: config.description });
        this.meta.updateTag({ property: 'og:image', content: image });
        this.meta.updateTag({ property: 'og:url', content: fullUrl });
        this.meta.updateTag({ property: 'og:type', content: type });
        this.meta.updateTag({ property: 'og:site_name', content: this.siteName });
        this.meta.updateTag({ property: 'og:locale', content: 'pt_PT' });

        // 3. Twitter / X Cards
        this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
        this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
        this.meta.updateTag({ name: 'twitter:description', content: config.description });
        this.meta.updateTag({ name: 'twitter:image', content: image });

        // 4. Tag Canonical (evita penalizações por URLs duplicados)
        this.updateCanonicalUrl(fullUrl);
    }

    private updateCanonicalUrl(url: string) {
        let link: HTMLLinkElement | null = this.document.querySelector('link[rel="canonical"]');
        if (!link) {
            link = this.document.createElement('link');
            link.setAttribute('rel', 'canonical');
            this.document.head.appendChild(link);
        }
        link.setAttribute('href', url);
    }
}

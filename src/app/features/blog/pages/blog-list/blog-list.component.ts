import { Component, OnInit, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BlogService } from '../../../../core/services/blog/blog.service';
import { SeoService } from '../../../../core/services/seo.service';

@Component({
    selector: 'app-blog-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './blog-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './blog-list.component.scss'
})
export class BlogListComponent implements OnInit {
    private seo = inject(SeoService);

    articles = toSignal(inject(BlogService).getAll(), { initialValue: [] });
    activeArticles = computed(() => this.articles().filter(a => a.active));
    featuredArticle = computed(() => this.activeArticles().find(a => a.featured));
    regularArticles = computed(() =>
        this.activeArticles()
            .filter(a => !a.featured)
            .sort((a, b) => b.id - a.id)
    );

    ngOnInit() {
        this.seo.updateSeo({
            title: 'Blog sobre Porquinhos-da-Índia: Cuidados e Histórias',
            description: 'Bem-estar, cuidados práticos e histórias reais de porquinhos-da-índia em Portugal.',
            url: '/blog',
            type: 'website'
        });
    }
}

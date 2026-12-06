import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, switchMap, tap } from 'rxjs';
import { BlogService } from '../../../../core/services/blog/blog.service';
import { SeoService } from '../../../../core/services/seo.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-blog-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './blog-detail.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './blog-detail.component.scss'
})
export class BlogDetailComponent {
    private route = inject(ActivatedRoute);
    private blog = inject(BlogService);
    private seo = inject(SeoService);
    private sanitizer = inject(DomSanitizer);

    article = toSignal(
        this.route.paramMap.pipe(
            map(params => params.get('slug')!),
            switchMap(slug => this.blog.getBySlug(slug)),
            tap(article => {
                if (article) {
                    const plainText = article.content
                        .replace(/<[^>]*>/g, ' ')
                        .replace(/\s+/g, ' ')
                        .trim();
                    const description = plainText
                        ? plainText.slice(0, 155) + (plainText.length > 155 ? '...' : '')
                        : 'Artigo sobre cuidados e histórias de porquinhos-da-índia.';

                    this.seo.updateSeo({
                        title: article.title,
                        description,
                        image: article.imageUrl || article.hero,
                        url: `/blog/${article.slug}`,
                        type: 'article'
                    });
                }
            })
        )
    );

    safeContent = computed(() => {
        const content = this.article()?.content;
        return content ? this.sanitizer.bypassSecurityTrustHtml(content) : '';
    });
}

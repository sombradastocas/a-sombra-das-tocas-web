import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, tap } from 'rxjs';
import { WorkshopService } from '../../../core/services/workshop/workshop.service';
import { SeoService } from '../../../core/services/seo.service';

@Component({
    selector: 'app-workshop-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './workshop-detail.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './workshop-detail.component.scss'
})
export class WorkshopDetailComponent {
    private route = inject(ActivatedRoute);
    private workshopService = inject(WorkshopService);
    private seo = inject(SeoService);
    private sanitizer = inject(DomSanitizer);

    workshop = toSignal(
        this.route.paramMap.pipe(
            switchMap(params => this.workshopService.getBySlug(params.get('slug')!)),
            tap(w => {
                this.seo.updateSeo({
                    title: `${w.title} | Workshops A Sombra das Tocas`,
                    description: w.excerpt,
                    url: `/workshops/${w.slug}`,
                    image: `https://www.sombradastocas.pt${w.heroUrl}`,
                    type: 'website'
                });
            })
        )
    );

    safeContent = computed(() => {
        const content = this.workshop()?.content;
        return content ? this.sanitizer.bypassSecurityTrustHtml(content) : '';
    });
}

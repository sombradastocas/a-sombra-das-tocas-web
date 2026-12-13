import { Component, OnInit, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { WorkshopService } from '../../../core/services/workshop/workshop.service';
import { SeoService } from '../../../core/services/seo.service';

@Component({
    selector: 'app-workshop-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './workshop-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './workshop-list.component.scss'
})
export class WorkshopListComponent implements OnInit {
    private seo = inject(SeoService);

    workshops = toSignal(inject(WorkshopService).getAll(), { initialValue: [] });
    activeWorkshops = computed(() => this.workshops().filter(w => w.active));
    featuredWorkshop = computed(() => this.activeWorkshops().find(w => w.featured));
    regularWorkshops = computed(() =>
        this.activeWorkshops()
            .filter(w => !w.featured)
            .sort((a, b) => b.id - a.id)
    );

    ngOnInit() {
        this.seo.updateSeo({
            title: 'Workshops sobre Porquinhos-da-Índia | A Sombra das Tocas',
            description: 'Workshops práticos sobre alimentação, cuidados e bem-estar de porquinhos-da-índia em Portugal.',
            url: '/workshop',
            type: 'website'
        });
    }
}

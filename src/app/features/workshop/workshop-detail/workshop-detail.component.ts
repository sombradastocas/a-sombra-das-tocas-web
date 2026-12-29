import { Component, inject, computed, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, tap, firstValueFrom } from 'rxjs';
import { WorkshopService } from '../../../core/services/workshop/workshop.service';
import { SeoService } from '../../../core/services/seo.service';

export interface WorkshopRegistrationPayload {
    workshopSlug: string;
    name: string;
    email: string;
    phone: string;
    notes: string;
    consent: boolean;
}

@Component({
    selector: 'app-workshop-detail',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule],
    templateUrl: './workshop-detail.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './workshop-detail.component.scss'
})
export class WorkshopDetailComponent {
    private route = inject(ActivatedRoute);
    private workshopService = inject(WorkshopService);
    private seo = inject(SeoService);
    private sanitizer = inject(DomSanitizer);
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);

    showForm = signal(false);
    submitting = signal(false);
    submitted = signal(false);
    errorMsg = signal<string | null>(null);

    registrationForm = this.fb.nonNullable.group({
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        phone: [''],
        notes: [''],
        consent: [false, [Validators.requiredTrue]]
    });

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

    constructor() {
        // Limpa estado do formulário se o utilizador navegar para outro workshop
        effect(() => {
            this.workshop()?.slug;
            this.showForm.set(false);
            this.submitted.set(false);
            this.errorMsg.set(null);
            this.registrationForm.reset({
                name: '',
                email: '',
                phone: '',
                notes: '',
                consent: false
            });
        });
    }

    openForm() {
        this.errorMsg.set(null);
        this.showForm.set(true);
    }

    closeForm() {
        this.showForm.set(false);
        this.errorMsg.set(null);
    }

    async submitRegistration(slug: string) {
        if (this.registrationForm.invalid || this.submitting()) {
            this.registrationForm.markAllAsTouched();
            return;
        }

        this.submitting.set(true);
        this.errorMsg.set(null);

        const raw = this.registrationForm.getRawValue();
        const payload: WorkshopRegistrationPayload = {
            workshopSlug: slug,
            name: raw.name.trim(),
            email: raw.email.trim(),
            phone: raw.phone.trim(),
            notes: raw.notes.trim(),
            consent: raw.consent
        };

        try {
            await firstValueFrom(
                this.http.post<{ ok: boolean; id: string }>('/api/workshop-registrations', payload)
            );
            this.submitted.set(true);
            this.showForm.set(false);
        } catch {
            this.errorMsg.set('Não foi possível enviar a inscrição. Tente novamente dentro de momentos.');
        } finally {
            this.submitting.set(false);
        }
    }

    hasError(controlName: 'name' | 'email' | 'consent'): boolean {
        const ctrl = this.registrationForm.controls[controlName];
        return ctrl.invalid && (ctrl.touched || ctrl.dirty);
    }
}

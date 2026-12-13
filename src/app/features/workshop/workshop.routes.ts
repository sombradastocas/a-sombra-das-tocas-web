import { Routes } from '@angular/router';

export const WORKSHOP_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./workshop-list/workshop-list.component').then(m => m.WorkshopListComponent)
    },
    {
        path: ':slug',
        loadComponent: () =>
            import('./workshop-detail/workshop-detail.component').then(m => m.WorkshopDetailComponent)
    }
];

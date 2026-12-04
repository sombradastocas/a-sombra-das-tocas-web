import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
    // Áreas privadas / interativas: não precisam de SEO e dependem de sessão ou estado local
    { path: 'auth/**', renderMode: RenderMode.Client },
    { path: 'admin/**', renderMode: RenderMode.Client },
    { path: 'loja/login', renderMode: RenderMode.Client },
    { path: 'loja/checkout', renderMode: RenderMode.Client },
    { path: 'loja/sucesso', renderMode: RenderMode.Client },
    { path: 'loja/minha-conta', renderMode: RenderMode.Client },

    // Páginas dinâmicas com SEO: renderizadas no servidor para estarem sempre atualizadas
    { path: 'blog', renderMode: RenderMode.Server },
    { path: 'blog/:slug', renderMode: RenderMode.Server },
    { path: 'loja', renderMode: RenderMode.Server },
    { path: 'loja/produto/:id', renderMode: RenderMode.Server },

    // Páginas estáticas com SEO: geradas em HTML no build (carregamento instantâneo)
    { path: 'sobre', renderMode: RenderMode.Prerender },
    { path: 'loja/contactos', renderMode: RenderMode.Prerender },
    { path: 'loja/envios-devolucoes', renderMode: RenderMode.Prerender },
    { path: 'loja/termos-condicoes', renderMode: RenderMode.Prerender },
    { path: 'loja/sobre', renderMode: RenderMode.Prerender },

    // Restantes rotas e redirecionamentos (como '' -> 'blog')
    { path: '**', renderMode: RenderMode.Server },
];

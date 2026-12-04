import { Component, ChangeDetectionStrategy, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';

@Component({
    selector: 'app-about',
    imports: [RouterLink],
    templateUrl: './about.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './about.component.scss',
})
export class AboutComponent implements OnInit {
    private seo = inject(SeoService);

    ngOnInit() {
        this.seo.updateSeo({
            title: 'Sobre Nós',
            description: 'Conhece o Houdini, o Viriato e a missão da Sombra das Tocas: informação fiável e bem-estar para porquinhos-da-índia em Portugal.',
            url: '/sobre',
            type: 'website'
        });
    }

    pigs = [
        {
            name: 'Houdini',
            epithet: 'O mágico peludo',
            text: 'Vive separado dos outros, e vamos contar como estamos a lidar com isso.',
            photo: 'images/houdini-apresentacao.gif'
        },
        {
            name: 'Viriato',
            epithet: 'O forte português, rei da toca',
            text: 'Forte, português e, como o título diz, o rei da toca.',
            photo: 'images/viriato-apresentacao.gif'
        }
    ];

    values = [
        { title: 'Informação fiável', text: 'Clara, verificada e atualizada. Quando ainda não sabemos, dizemo-lo.' },
        { title: 'Bem-estar primeiro', text: 'Tudo parte de uma pergunta: isto é bom para o porquinho?' },
        { title: 'Para toda a gente', text: 'Para quem já tem porquinhos e para quem ainda está a decidir, sem julgamentos.' }
    ];
}

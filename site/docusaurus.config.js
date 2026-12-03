// @ts-check
// Site da liraa-docs (ADR-0019). Os documentos continuam nas pastas do repositório (specs/, adr/,
// ux/, sistema-oficial/, diagramas/); o site só os lê. Em `.md` vale Markdown comum (sem MDX),
// então `<`, `{` e tabelas largas não quebram o build.

const { themes: prismThemes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
    title: 'LIRAa — Documentação',
    tagline: 'Specs, regras de negócio e decisões de arquitetura do LIRAa App',
    favicon: 'img/favicon.png',
    url: 'https://gleytonlima.github.io',
    baseUrl: '/liraa-docs/',
    organizationName: 'GleytonLima',
    projectName: 'liraa-docs',
    trailingSlash: false,

    onBrokenLinks: 'throw',
    onBrokenAnchors: 'warn',
    markdown: {
        format: 'detect',
        hooks: { onBrokenMarkdownLinks: 'throw' },
    },

    // Português é a fonte. Espanhol e inglês ficam em i18n/<idioma>/docusaurus-plugin-content-docs/current/,
    // com os mesmos caminhos; página sem tradução mostra o original em português.
    i18n: {
        defaultLocale: 'pt-BR',
        locales: ['pt-BR', 'es', 'en'],
        localeConfigs: {
            'pt-BR': { label: 'Português', htmlLang: 'pt-BR' },
            es: { label: 'Español', htmlLang: 'es' },
            en: { label: 'English', htmlLang: 'en' },
        },
    },

    presets: [
        [
            'classic',
            /** @type {import('@docusaurus/preset-classic').Options} */
            ({
                docs: {
                    path: '..',
                    routeBasePath: '/',
                    include: [
                        'README.md',
                        'specs/**/*.md',
                        'adr/**/*.md',
                        'ux/**/*.md',
                        'sistema-oficial/**/*.md',
                        'diagramas/**/*.md',
                    ],
                    exclude: ['**/node_modules/**', 'site/**'],
                    // Mantém o número no endereço: /adr/0007-autenticacao-com-cognito
                    numberPrefixParser: false,
                    sidebarPath: require.resolve('./sidebars.js'),
                    editUrl: 'https://github.com/GleytonLima/liraa-docs/edit/main/',
                    showLastUpdateTime: true,
                    // Antes dos plugins do Docusaurus, que tentariam ler o .puml como imagem local
                    beforeDefaultRemarkPlugins: [require('./plugins/remark-plantuml')],
                },
                blog: false,
                theme: { customCss: require.resolve('./src/css/custom.css') },
            }),
        ],
    ],

    themes: [
        [
            require.resolve('@easyops-cn/docusaurus-search-local'),
            {
                hashed: true,
                language: ['pt', 'es', 'en'],
                docsRouteBasePath: '/',
                docsDir: '..',
                indexBlog: false,
                highlightSearchTermsOnTargetPage: true,
            },
        ],
    ],

    themeConfig:
        /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
        ({
            navbar: {
                title: 'LIRAa — Documentação',
                logo: { alt: 'LIRAa', src: 'img/logo.svg' },
                items: [
                    { type: 'localeDropdown', position: 'right' },
                    { href: 'https://liraa.maolabs.com.br', label: 'Abrir o app', position: 'right' },
                    { href: 'https://github.com/GleytonLima/liraa-docs', label: 'GitHub', position: 'right' },
                ],
            },
            footer: {
                style: 'light',
                copyright: 'LIRAa — ferramenta de apoio ao LIRAa e ao LIA. Não é um sistema oficial do Ministério da Saúde.',
            },
            docs: { sidebar: { hideable: true } },
            tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
            prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
        }),
};

// O título vai na aba do navegador e não passa pelos arquivos de tradução (o da barra superior está
// em i18n/<idioma>/docusaurus-theme-classic/navbar.json). Por isso exportamos uma função: o build
// carrega este arquivo uma vez e chama a função para cada idioma, com DOCUSAURUS_CURRENT_LOCALE
// já definido.
const textosDoSite = {
    es: {
        title: 'LIRAa — Documentación',
        tagline: 'Specs, reglas de negocio y decisiones de arquitectura de LIRAa App',
    },
    en: {
        title: 'LIRAa — Documentation',
        tagline: 'Specs, business rules and architecture decisions for LIRAa App',
    },
};

module.exports = function criarConfig() {
    return { ...config, ...textosDoSite[process.env.DOCUSAURUS_CURRENT_LOCALE] };
};

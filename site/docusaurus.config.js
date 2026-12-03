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

    i18n: { defaultLocale: 'pt-BR', locales: ['pt-BR'] },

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
                language: ['pt', 'en'],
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
                    { type: 'doc', docId: 'specs/README', label: 'Specs', position: 'left' },
                    { type: 'doc', docId: 'adr/README', label: 'Decisões (ADR)', position: 'left' },
                    { type: 'doc', docId: 'ux/decisoes-de-experiencia', label: 'Experiência (UX)', position: 'left' },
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

module.exports = config;

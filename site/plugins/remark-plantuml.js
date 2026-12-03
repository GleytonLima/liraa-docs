// Desenha os diagramas PlantUML: numa página, `![Título](arquivo.puml)` vira a imagem SVG do
// servidor público do PlantUML, gerada a partir do conteúdo atual do arquivo (nada a commitar
// quando o diagrama muda). Os .puml são públicos neste repositório.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ALFABETO = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

/** Codificação do PlantUML: deflate + base64 com alfabeto próprio. */
function codificar(texto) {
    const dados = zlib.deflateRawSync(Buffer.from(texto, 'utf8'), { level: 9 });
    let saida = '';
    for (let i = 0; i < dados.length; i += 3) {
        const [b1, b2 = 0, b3 = 0] = [dados[i], dados[i + 1], dados[i + 2]];
        const n = (b1 << 16) | (b2 << 8) | b3;
        saida += ALFABETO[(n >> 18) & 63] + ALFABETO[(n >> 12) & 63] + ALFABETO[(n >> 6) & 63] + ALFABETO[n & 63];
    }
    return saida;
}

function visitar(no, fn) {
    fn(no);
    (no.children || []).forEach((filho) => visitar(filho, fn));
}

module.exports = function remarkPlantuml() {
    return (arvore, arquivo) => {
        visitar(arvore, (no) => {
            if (no.type !== 'image' || !/\.puml$/i.test(no.url || '')) {
                return;
            }
            let caminho = path.resolve(path.dirname(arquivo.path), decodeURI(no.url));
            if (!fs.existsSync(caminho)) {
                // Página traduzida (site/i18n/<idioma>/.../current/): o .puml fica só no original.
                caminho = caminho.replace(/[\\/]site[\\/]i18n[\\/][^\\/]+[\\/]docusaurus-plugin-content-docs[\\/]current/, '');
            }
            no.url = `https://www.plantuml.com/plantuml/svg/${codificar(fs.readFileSync(caminho, 'utf8'))}`;
        });
    };
};

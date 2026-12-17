# APEX · Relatório de validação / Validation report

## Escopo

A edição web foi medida com o build de produção servido pelo Vite em localhost. Os testes usaram Debian 13, dois núcleos virtuais disponíveis, limite de 8 GiB, Node.js 24.22.3 e Chromium 156.0.8078.79 em modo headless. O ambiente usa SwiftShader para WebGL 2. Os tempos de desenho por software dependem bastante da carga da máquina.

A edição portátil é outro artefato. O teste do Playwright leu o conteúdo de `APEX.html` e o carregou em um contexto sem rede, com resolução de 390 × 844 e toque emulado. O navegador administrado neste ambiente bloqueia a navegação direta para caminhos `file://`. A abertura por duplo clique e a execução nativa no Windows não foram verificadas. O teste exercitou o próprio HTML incorporado, sem servidor, incluindo a reprodução do vídeo, a pintura do carro e a linha do tempo.

## Resultados

| Verificação | Resultado | Cobertura |
| --- | --- | --- |
| TypeScript, ESLint | Passaram | Modo estrito, sem erros ou avisos no lint |
| Vite | Passou | Build estático com caminhos relativos e edição HTML independente |
| Vitest | 16/16 | 4 casos de pintura, iluminação, articulações e isolamento de estado, 4 do motor, 3 do sistema híbrido, 5 de dinâmica |
| Playwright | 16/16 | 8 fluxos de interação e 8 tamanhos de tela. As verificações monitoram erros de console, falhas em JavaScript e respostas HTTP de erro |
| HTML independente | Passou | Vídeo 1920 × 1080, toque, WebGL, GLB, galeria, pintura Racing Blue e ano de 2015 sem solicitações HTTP |
| Blender | Importação verificada para o veículo | FBX convertido para GLB com 16 texturas internas. Duas conversões em Blender 4.3.2 produziram arquivos idênticos |

O teste de integração confirmou o carregamento do GLB no estúdio e no túnel de vento. Ao simular um arquivo inválido, o estúdio manteve a interação com o modelo alternativo. A galeria foi verificada em português sem WebGL, com zoom, navegação por teclado e restauração de foco. As imagens de 1280 × 960 e 1784 × 1004 foram comparadas byte a byte com as cópias no ZIP recebido. A nova abertura contém 240 quadros em 1080p, áudio AAC estéreo de 48 kHz e duração de 10 segundos. A decodificação do arquivo completo pelo FFmpeg passou sem erros.

Os testes de layout cobrem 320 × 568, 375 × 812, 390 × 844, 768 × 1024, 1024 × 768, 1440 × 900, 1920 × 1080 e 2560 × 1440. A verificação de largura usa os diagramas alternativos e inclui EN e PT-BR. O estúdio com WebGL foi verificado separadamente em desktop e no teste portátil com toque. As [capturas da aplicação](screens/) mostram o resultado renderizado.

Os testes do motor retornam cada transformação à matriz original em dez ciclos e verificam os vínculos do virabrequim e das bielas. A verificação de navegador cobre a busca de um pistão, o isolamento, a navegação entre peças, a remontagem, o controle de desmontagem e a ativação do modo mecânico. A validação do simulador mede o comportamento do modelo descrito em [PERFORMANCE.md](PERFORMANCE.md). Ela não certifica valores de telemetria de um veículo real.

## Lighthouse 13.0.3

Uma navegação por perfil, sem avisos de execução, com o servidor local na porta 4173. A auditoria mede a tela de entrada antes da interação. As cenas 3D e o vídeo são carregados após o início da experiência. A edição HTML com todos os recursos incorporados tem outro perfil de carregamento.

| Indicador | [Desktop](audits/lighthouse-desktop.json) | [Celular](audits/lighthouse-mobile.json) |
| --- | ---: | ---: |
| Performance | 100 | 97 |
| Acessibilidade | 100 | 100 |
| Boas práticas | 100 | 100 |
| SEO | 100 | 100 |
| FCP | 0,389 s | 1,571 s |
| LCP | 0,527 s | 2,408 s |
| CLS | 0 | 0 |
| Tempo total de bloqueio (TBT) | 0,0 ms | 21,0 ms |
| Transferência inicial | 257.088 bytes | 257.088 bytes |

O perfil desktop usa 1350 × 940, RTT de 40 ms e 10.240 kbit/s. O perfil móvel emula 412 × 823, RTT de 150 ms, 1.638,4 kbit/s e CPU quatro vezes mais lenta. Os valores são medições de laboratório. Não há dados de campo suficientes para afirmar um INP real nem uma taxa sustentada de 60 quadros por segundo. A acessibilidade dos capítulos interativos também depende de testes manuais com tecnologias assistivas. Os relatórios JSON preservam oportunidades de melhoria, inclusive código não usado na carga inicial.

## Reproduction

Use the [setup guide](../README.md) to install Node dependencies and a Chromium browser with H.264/AAC playback and WebGL 2. Run the following from the project directory.

```sh
npm run lint
npm test
npm run portable
npm run test:e2e
npm run test:portable
```

For the web audits, run `npm run preview` and use the same URL in a second terminal.

```sh
npx lighthouse@13.0.3 http://127.0.0.1:4173/ --preset=desktop --output=json --output-path=desktop.json --chrome-flags="--headless"
npx lighthouse@13.0.3 http://127.0.0.1:4173/ --output=json --output-path=mobile.json --chrome-flags="--headless"
```

The desktop and mobile reports cover the initial web page. The portable test runs the embedded document in an offline Chromium context. Neither Windows shell integration nor user field performance was measured.

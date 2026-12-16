# APEX — The McLaren P1 Experience

[English](README.md) · [Fontes técnicas](TECHNICAL_SOURCES.md) · [Relatório de validação](docs/VALIDATION.md)

![Abertura do APEX com as lanternas da P1 refletidas no asfalto molhado](docs/screens/ignition.jpg)

**Engineering the impossible.** Uma experiência interativa e independente sobre a McLaren P1, criada por [Ykaro Steffano Souza da Silva](https://ykaro-ayres.github.io/Portifolio/). Em oito capítulos, você acompanha a engenharia por trás das formas do carro. Abra as portas, observe o ar passando pelo aerofólio, desmonte um modelo didático de V8 biturbo e cronometre uma arrancada simulada.

Este projeto de portfólio não tem vínculo oficial com a McLaren Automotive.

## Abrir no Windows

1. Clique com o botão direito no ZIP e escolha **Extrair Tudo**.
2. Abra **`APEX.html`** no Microsoft Edge ou Google Chrome atualizado. O arquivo incorpora o aplicativo, o filme, o áudio, as fontes, as fotos, o código dos modelos e os créditos. A experiência funciona sem instalação, servidor ou internet. Os links externos de referências e do portfólio precisam de conexão.
3. Selecione **PT-BR**. Clique em **Ligar motor** ou **Entrar sem áudio**. Role para acompanhar a narrativa ou abra o menu para ir diretamente a um laboratório.

O idioma inicial é inglês. O navegador memoriza as escolhas de idioma e som quando permite o armazenamento local. Use Tab para percorrer os controles, Enter ou Espaço para ativar os botões e as setas para ajustar os controles deslizantes. A interface respeita a preferência de movimento reduzido do sistema operacional.

O `index.html` da raiz é a entrada do projeto Vite. A pasta `dist/` contém a versão para servidor web. Se o computador bloquear páginas locais, siga as instruções de desenvolvimento abaixo.

## Edição Full HD

A abertura usa o vídeo enviado em 1920 × 1080, com áudio estéreo e 24 quadros por segundo. No capítulo 03, **Cabine** leva a câmera para dentro do modelo. **Interior** abre a [foto da cabine](docs/screens/interior.jpg) e o [detalhe do painel](docs/screens/interior-panel.jpg). Use as setas, as miniaturas ou um gesto lateral para trocar de foto. A lupa amplia a imagem. Arraste para examinar os detalhes. Esc sai da ampliação e depois fecha a galeria.

## Roteiro da experiência

| Capítulo | O que experimentar |
| --- | --- |
| 01 · Ignição | Repita a partida ou pause o filme. Uma transição entre os quadros finais mantém as lanternas acesas sem repetir a partida do motor. |
| 02 · O ícone | Consulte potência combinada, torque e aceleração com base nas [especificações publicadas pela McLaren](TECHNICAL_SOURCES.md). |
| 03 · Estúdio de design | Arraste para girar a câmera, ajuste o zoom e alterne os ângulos. Compare sete acabamentos, mude a iluminação, abra as portas e levante o aerofólio. |
| 04 · Esculpida pelo ar | Varie a velocidade, oculte ou mostre as linhas de fluxo e explore as entradas de ar e o difusor. |
| 05 · O coração | Controle a desmontagem de 0 a 100%. Busque um pistão, isole a peça e navegue pelo catálogo. Remonte o motor e anime o mecanismo. |
| 06 · Inteligência híbrida | Acompanhe a propulsão elétrica, a entrega combinada e a recarga. A vista do V8 mostra sua contribuição em separado. |
| 07 · Laboratório de desempenho | Ligue o motor e mantenha o acelerador ou a tecla ↑ pressionados. Solte para frear. O painel registra os tempos até 100, 200 e 300 km/h. |
| 08 · O legado | Escolha um ano entre 2012 e 2015 para conhecer a trajetória da P1, da apresentação em Paris à última unidade de produção em Woking. |

| Estúdio de design | O coração |
| --- | --- |
| ![P1 em 3D e controles de pintura](docs/screens/studio.jpg) | ![Vista explodida do V8 didático](docs/screens/exploded.jpg) |
| **Inteligência híbrida** | **Laboratório de desempenho** |
| ![Fluxos de energia do sistema híbrido](docs/screens/hybrid.jpg) | ![Instrumentos virtuais e curvas de desempenho](docs/screens/performance.jpg) |

[Celular](docs/screens/mobile.jpg) · [Estúdio no celular](docs/screens/studio-mobile.jpg) · [Filme](docs/screens/film.jpg) · [O ícone](docs/screens/icon.jpg) · [Aerodinâmica](docs/screens/air.jpg) · [Motor montado](docs/screens/heart.jpg) · [Linha do tempo](docs/screens/legacy.jpg)

## Desenvolvimento local

Use Node.js 24 LTS com npm, a mesma versão da integração contínua. Confira as faixas de versões compatíveis no [package.json](package.json). Abra o terminal na pasta que contém `package-lock.json` e execute os comandos abaixo. A instalação de dependências requer internet.

```sh
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Use Ctrl+C para encerrar o servidor. Para conferir a versão de produção no navegador, execute `npm run build` e depois `npm start`. Para gerar novamente o arquivo para Windows, execute `npm run portable`. Esse comando também recompila `dist/`. As duas saídas geradas ficam fora do controle de versão.

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` · `npm run lint` | Verifica a tipagem e as regras do ESLint. |
| `npm run format` | Aplica o Prettier aos arquivos de código, scripts e testes. |
| `npm test` | Executa os testes determinísticos do Vitest. |
| `npm run build` | Verifica os tipos e gera o site estático, os metadados e os avisos de licença. |
| `npm run preview` | Serve a compilação web existente sem abrir o navegador. |
| `npm run screens` | Recria a galeria de capturas e a imagem de compartilhamento a partir da versão portátil. Recompile para incluir a nova imagem. |

### Testes no navegador

```sh
npx playwright install chromium
npm run portable
npm run test:e2e
npm run test:portable
```

O Playwright inicia um servidor de prévia na porta 4173. Encerre prévias antigas antes de testar uma nova compilação. É possível definir `CHROMIUM_PATH` para usar um executável do Chromium já instalado ou `TEST_URL` para testar um servidor web em execução.

Na validação da entrega, passaram **16 de 16 testes do Vitest** e **16 de 16 testes do Playwright**. Os cenários cobrem vídeo e preferências, navegação, interações com WebGL, recuperação sem o GLB, zoom na galeria, montagem do motor, fluxos híbridos, aceleração e diagramas SVG. A verificação de responsividade usa os diagramas em 320, 375, 390, 768, 1024, 1440, 1920 e 2560 px. O teste da edição portátil verifica separadamente a emulação de toque e o funcionamento offline. Consulte o [relatório de validação](docs/VALIDATION.md) para conhecer o ambiente, o escopo e as métricas.

## Arquitetura

- [App.tsx](src/App.tsx) coordena a visibilidade dos capítulos, o carregamento sob demanda, as preferências de movimento e a detecção de WebGL. A aplicação usa React 19, TypeScript e Vite. O [Zustand](src/stores/experience.ts) gerencia idioma e som.
- [Sections](src/sections/) reúne o filme, a ficha técnica e a linha do tempo. [Services](src/services/) integra GSAP ScrollTrigger e Lenis e resolve os caminhos de mídia nas versões web e portátil.
- [Vehicle](src/vehicle/) carrega o modelo fornecido e gera as malhas alternativas quando necessário. [Studio](src/studio/) compartilha os controles de câmera e materiais entre o configurador e o túnel de vento. Three.js, React Three Fiber e GLSL renderizam as vistas interativas conforme a visibilidade dos capítulos.
- [Engine](src/engine/) contém metadados, posições originais, lógica de montagem, seleção das peças e representação esquemática. [Hybrid](src/hybrid/) define os trajetos da energia tanto em 3D quanto nos diagramas.
- [Performance](src/performance/) separa o cálculo da física, as curvas dos instrumentos em D3 e a síntese pelo Web Audio. [Scripts](scripts/) reúne o preparo da mídia, a geração de metadados e a criação do HTML portátil.

## Fidelidade e limitações

O [veículo](docs/VEHICLE.md) foi convertido do FBX e das texturas enviados. As articulações são aproximadas. Caso o GLB não possa ser carregado, o estúdio usa a interpretação autoral anterior. O [motor](docs/ENGINE.md) é um **demonstrador provisório** com 55 unidades selecionáveis. Não foi possível obter uma montagem do M838TQ com dimensões verificadas, peças independentes e autorização de redistribuição. A documentação do motor explica a substituição por um GLB na versão web. Um modelo externo precisa ser incorporado separadamente à versão offline.

As linhas de ar e os trajetos da energia são didáticos. O motorista da P1 não dispõe de um modo exclusivo a combustão. O [simulador de arrancada](docs/PERFORMANCE.md) calcula aderência, marchas, massa e resistências em intervalos de 5 ms. A plena carga, ele estima 2,87 s de 0 a 100 km/h. A McLaren divulgou 2,8 s. O laboratório sintetiza o som do motor. Já a abertura reproduz a trilha do vídeo fornecido.

A inspeção completa em 3D exige WebGL 2. Em dispositivos incompatíveis, diagramas SVG interativos permitem explorar os sistemas. O filme requer suporte a H.264/AAC. A imagem de abertura continua disponível se a reprodução falhar.

## GitHub Pages

**O projeto não foi publicado.** Antes de disponibilizar o código ou o site publicamente, verifique os direitos do modelo, das texturas, das fotos do interior, do vídeo, do áudio, do pôster e das capturas derivadas. A pasta privada `public/local/` é ignorada pelo Git e bloqueada na publicação pelo fluxo do Pages. Sem essa pasta, um novo build usa a interpretação 3D autoral e omite a galeria do interior. O ZIP, o HTML portátil e `dist/` desta entrega contêm os recursos privados. Preserve os [créditos dos recursos](ASSET_LICENSES.md) e as [atribuições das fotos](docs/PHOTOGRAPHS.md).

1. Após aprovação, envie o código-fonte ao repositório escolhido. Em **Settings → Pages**, selecione **GitHub Actions**.
2. O fluxo [Verify APEX](.github/workflows/verify.yml) verifica os envios de código e as solicitações de integração. Ele não publica o site.
3. Em **Actions → Publish APEX manually**, selecione a branch padrão, marque a confirmação de direitos e publicação e execute o [fluxo de publicação](.github/workflows/pages.yml). Ele compila, testa e envia apenas `dist/` ao Pages.

O fluxo obtém `VITE_SITE_URL` e `VITE_REPO_URL` diretamente do GitHub. Defina a variável de repositório `VITE_LINKEDIN_URL` apenas quando o endereço do perfil estiver confirmado. Para outros provedores, configure essas variáveis públicas em `.env.local` antes da compilação. O endereço final válido permite gerar o link canônico, o mapa do site e o endereço absoluto da imagem de compartilhamento. Os links de perfil e repositório sem configuração ficam ocultos.

## Créditos e direitos

Design e desenvolvimento de **[Ykaro Steffano Souza da Silva](https://ykaro-ayres.github.io/Portifolio/)**. A [licença do projeto](LICENSE) reserva os direitos sobre a obra original. Fotografias de Rutger van der Maar, Norbert Aepli e Axion23, com recortes de ReneeWrites e Tony Patt. As [licenças dos recursos](ASSET_LICENSES.md) detalham as permissões Creative Commons, as fontes, as bibliotecas e a mídia fornecida. A compilação gera os avisos das dependências em `dist/info/THIRD_PARTY.txt`.

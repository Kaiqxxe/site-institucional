# Design: Visão Informática (Architectural Bench Showcase)

Sistema visual institucional da **Visão Informática** (Pimenta Bueno, RO) em **página única (`index.html`)** com página de erro dedicada (`404.html`), derivado diretamente da arquitetura física e da identidade cromática da sede atual na Av. Presidente Kennedy, 292.

## Paleta & Superfícies (`css/tokens.css`)
- **Superfícies claras:** `#F5F8FC` (página), `#FCFDFE` (superfícies e painéis) e `#EBF0F7` (respiro editorial), sempre com bordas hairline (`rgba(11, 25, 44, 0.1)`).
- **Faixas institucionais escuras:** `#002147` (azul-marinho da fachada), `#082D59` (painéis elevados) e `#001836` (rodapé e campos).
- **Acento e sinal:** `#0A46B0` (azul cobalto para ações primárias e seleção) e `#F5C400` (amarelo da trilha de circuito da fachada, restrito a detalhes e trilhas em fundo `#002147`).

## Tipografia & Ícones
- **Tipografia principal:** `Manrope` (`400`, `500`, `600`, `700`) aplicada por classes tipográficas nomeadas (`heading-1` a `heading-5`, `title-1` a `title-3`, `body-2` a `body-6`, `button-md`, `button-sm`, `caption-2`, `caption-4`).
- **Monospace restrito:** `Geist Mono` (`400`, `500`) apenas em códigos técnicos (`PC 01`, `NB 02`, `UPS 03`, `PRT 04`, etapas `01` a `03` e rótulo de prévia).
- **Ícones:** `Phosphor Icons` (`@phosphor-icons/web@2.1.1`) + símbolo SVG dedicado do WhatsApp + ilustração isométrica em `js/hairline-kernel.js` e `js/bancada.js`.

## Arquitetura de Seções & Interações (`js/main.js`)
0. **Barra Superior Sempre Visível:** navegação fixa no topo durante toda a rolagem com marcador de seção em efeito glass translúcido acompanhando continuamente o cursor no hover e a seção ativa (`Processo`, `Bancada`, `A loja`, `Dúvidas`), botão dedicado para **Área do cliente** (`https://glpi.visaoinformaticapb.com.br/`) e botão compacto de **WhatsApp**.
1. **Hero Arquitetônico (`#inicio`):** dobra inicial otimizada para `1280×800` e `1440×900`, com fachada e interior integrados sem sobreposição e microinterações MicroKit (Modelo A): CTA principal `Aurora` em camadas azuis, link secundário `Read More Swap`, 4 atalhos de equipamento com destaque contínuo `Hover Glide Cards` (máscara SVG) e `Preview Hover Toolbar` sobre a foto da fachada (Ampliar no Lightbox, Google Maps e Ligar).
2. **Fluxo com Trilha PCB 45° (`#processo`):** trilha de circuito SVG em `#F5C400` desenhada no scroll (GSAP ScrollTrigger) conectando os 3 estágios do atendimento (`01` Triagem, `02` Diagnóstico, `03` Execução e testes).
3. **Laboratório Interativo (`#servicos`):** bancada isométrica (`Hairline`) com suporte a ponteiro, toque, abas e navegação por teclado sincronizada ao Dossiê Técnico dinâmico + faixa inferior com as 4 linhas sempre visíveis.
4. **Manifesto Editorial (`#compromisso`):** destaque tipográfico com revelação progressiva palavra por palavra no scroll e fallback integral em `prefers-reduced-motion`.
5. **Estrutura & Trajetória (`#sobre`):** galeria fotográfica em linha única proporcional às imagens reais (widescreen + retrato com altura controlada para caber integralmente em uma dobra), ampliação em Lightbox (`<dialog>`) e os 4 pilares do atendimento.
6. **Perguntas Frequentes (`#faq`):** layout split sticky com acordeão hairline e JSON-LD completo (`LocalBusiness` + `FAQPage`).
7. **Triagem Interativa & Rodapé (`#contato`):** canais oficiais com cópia rápida, construtor de mensagem para WhatsApp com chips dinâmicos por equipamento e prévia ao vivo, botão flutuante contextual e modais nativos (`<dialog>`) de Privacidade e Termos.

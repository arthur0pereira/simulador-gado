# Lote Certo — Manual Compacto da Marca

> Guia prático para uso digital, relatórios PDF, redes sociais e impressos. Todos os arquivos vetoriais mestres estão em `brand/masters/`, 100% em curvas (sem dependência de fontes instaladas) e auditados com **100/100** no `svg_audit.py`.

---

## 1. A marca

- **Ideia central:** Uma cabeça de boi geométrica limpa e carismática (rosto e orelhas em **Verde Pasto** com chifres em **Ouro Campo**), combinada ao nome direto **Lote Certo** — unindo clareza imediata no campo, estética pop de aplicativo e confiança financeira para decisões de recria e engorda.
- **Versões oficiais (`brand/masters/`):**
  - **Horizontal (primária):** `lote-certo-horizontal.svg` (uso padrão em cabeçalhos, site, página de vendas e relatórios PDF) e `lote-certo-horizontal-dark.svg` (fundos escuros).
  - **Empilhada (vertical):** `lote-certo-stacked.svg` (formatos quadrados, capa de PDF, redes sociais, bonés e adesivos).
  - **Símbolo isolado:** `lote-certo-symbol.svg` (padrão), `lote-certo-symbol-small.svg` (corte óptico simplificado para 16–32 px / favicon) e `lote-certo-symbol-reversed.svg` (versão negativa para fundos escuros e ícone de app verde).
  - **Wordmark isolado:** `lote-certo-wordmark.svg` (quando o símbolo já estiver presente no contexto).
- **Variantes e ícones prontos:**
  - `brand/variants/` — versões `color`, `mono-236436`, `black` e `white` em SVG e PNG transparente de alta resolução (`512`, `1024`, `1200 px`).
  - `brand/web-icons/` — pacote completo de `favicon.ico`, `favicon.svg`, PNGs `16/32/48/180/192/512`, `maskable-512.png`, `site.webmanifest` e `head-snippet.html`.

---

## 2. Área de proteção (respiro)

Mantenha uma zona livre proporcional de **1 × `u`** em todos os lados da marca, onde **`u` = metade da altura da letra `o` minúscula** no wordmark (ou a largura aproximada da ponta do chifre no símbolo isolado). A área de proteção escala junto com o tamanho da marca — nunca use uma margem fixa.

---

## 3. Tamanhos mínimos

| Versão | Tela (digital) | Impresso | Observação |
|---|---|---|---|
| **Horizontal** | 120 px de largura | 30 mm de largura | Abaixo disso, use o símbolo isolado |
| **Empilhada** | 84 px de largura | 22 mm de largura | Ideal para formatos quadrados |
| **Wordmark** | 92 px de largura | 24 mm de largura | — |
| **Símbolo** | 16 px × 16 px | 6 mm × 6 mm | De 16 a 32 px, use `lote-certo-symbol-small.svg` |

---

## 4. Paleta de cores

Harmonizada exatamente com o token `--accent` (`#236436` = `oklch(0.45 0.1 150)`) do aplicativo, garantindo leitura limpa sob o sol (**WCAG AAA 7,12 : 1** no branco).

### Primárias (marca e interface)

| Nome | HEX | RGB | CMYK (aprox.) | Pantone (aprox.) | Uso |
|---|---|---|---|---|---|
| **Verde Pasto** | `#236436` | `35, 100, 54` | `65, 0, 46, 61` | `350 C / 7734 C` | Símbolo (cabeça/orelhas), palavra *Certo*, ícone de app e botões |
| **Ouro Campo** | `#C6861C` | `198, 134, 28` | `0, 32, 86, 22` | `7556 C` | Chifres do símbolo em fundos claros e destaques pontuais |
| **Grafite Campo** | `#16211B` | `22, 33, 27` | `33, 0, 18, 87` | `Black 7 C` | Palavra *Lote*, títulos principais e fundos escuros |

### Apoio e modo escuro

| Nome | HEX | RGB | CMYK (aprox.) | Uso |
|---|---|---|---|---|
| **Ouro Sol** | `#E8AF44` | `232, 175, 68` | `0, 25, 71, 9` | Chifres do símbolo sobre **Verde Pasto** ou **Grafite Campo** |
| **Cinza Pasto** | `#545A55` | `84, 90, 85` | `7, 0, 6, 65` | Textos secundários e rótulos de apoio |
| **Papel Campo** | `#F6F7F4` | `246, 247, 244` | `0, 0, 1, 3` | Fundo padrão do app, cartões e préloader |
| **Verde Claro** | `#46AD76` | `70, 173, 118` | `60, 0, 32, 32` | Destaques em modo escuro |

*(CMYK e Pantone são aproximações — valide sempre em catálogo físico antes de impressão offset, serigrafia ou bordado.)*

### Combinações aprovadas de fundo
- **Principal:** Marca colorida sobre **Branco (`#FFFFFF`)** ou **Papel Campo (`#F6F7F4`)**.
- **Negativa colorida:** Cabeça/orelhas em **Branco (`#FFFFFF`)** + chifres em **Ouro Sol (`#E8AF44`)** sobre **Verde Pasto (`#236436`)** ou **Grafite Campo (`#16211B`)**.
- **1 cor:** Tudo **Verde Pasto (`#236436`)**, tudo **Preto (`#000000`)** em documentos/carimbos ou tudo **Branco (`#FFFFFF`)** sobre fotos escuras.

---

## 5. Tipografia da marca

- **Família principal:** **Outfit Variable** (licença aberta **SIL Open Font License 1.1**, livre para uso comercial, web e impresso).
  - **No lockup (já em curvas nos SVGs):** *Lote* em peso `680` (Bold customizado) e *Certo* em peso `440` (Regular/Medium customizado), com kerning óptico ajustado (`Lo`, `Ce`, `rt`, `to`).
  - **Na interface:** Corpo em peso `300`/`400`, números e botões em `450`–`550`.
- **Fallback de sistema:** `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`.

---

## 6. O que evitar

- Não distorcer, esticar ou achatar o símbolo ou o texto.
- Não recriar o wordmark digitando a fonte solta — use sempre os SVGs oficiais em curvas.
- Não alterar a proporção ou o espaçamento entre o boi e o texto *Lote Certo*.
- Não adicionar contornos extras, sombras pesadas, degradês ou efeitos 3D sobre a marca.
- Não inverter as cores dos chifres e da cabeça fora das combinações aprovadas.

---

## 7. Notas de entrega e registro

- **Auditoria vetorial:** Todos os 7 arquivos mestres em `brand/masters/` passaram com **100/100** no `svg_audit.py` (zero `<text>`, zero rasters, ângulos limpos de 15° e centralização óptica).
- **Domínio e marca:** Antes de registrar campanhas ou impressos em escala, confira a disponibilidade de `lotecerto.com.br` e realize busca de anterioridade no **INPI**.

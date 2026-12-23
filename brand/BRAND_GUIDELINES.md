# Arroba Real — Manual Compacto da Marca

> Guia prático para uso digital, relatórios PDF e impressos. Todos os arquivos vetoriais mestres estão em `brand/masters/`, prontos para produção (100% em curvas, sem dependência de fontes instaladas).

---

## 1. A marca

- **Ideia central:** O símbolo da arroba (`@`) redesenhado como um peso/mostrador geométrico de precisão com um ponto circular que completa o arco — unindo a unidade da pecuária (`@`) ao lucro *real* (R$ líquido depois de custos e CDI) e aos controles deslizantes (*"E se mudar? Arraste"*) do simulador.
- **Versões oficiais (`brand/masters/`):**
  - **Horizontal (primária):** `arroba-real-horizontal.svg` (uso padrão em cabeçalhos, site, página de vendas e relatórios PDF) e `arroba-real-horizontal-dark.svg` (fundos escuros).
  - **Empilhada (vertical):** `arroba-real-stacked.svg` (formatos quadrados, capa de PDF, redes sociais, adesivos).
  - **Símbolo isolado:** `arroba-real-symbol.svg` (padrão), `arroba-real-symbol-small.svg` (corte óptico para 16–32 px / favicon) e `arroba-real-symbol-reversed.svg` (negativa afinada para fundos escuros ou verde da marca).
  - **Wordmark isolado:** `arroba-real-wordmark.svg` (quando o símbolo já estiver presente no contexto).
- **Variantes prontas:**
  - `brand/variants/` — versões em cores, 1 cor (`#236436`), preta (`#000000`) e branca (`#FFFFFF`) em SVG e PNG transparente em alta resolução.
  - `brand/web-icons/` — pacote completo de `favicon.ico`, `favicon.svg`, PNGs 16/32/48/180/192/512, `maskable-512.png`, `site.webmanifest` e trecho `<head>` (`head-snippet.html`).

---

## 2. Área de proteção (respiro)

Mantenha uma zona livre de **1 × `d`** em todos os lados da marca, onde **`d` = diâmetro do ponto dourado do símbolo** (equivalente a `28` unidades na grade de `256` do símbolo, ou cerca de metade da altura da letra `o` minúscula no lockup horizontal).

A área de proteção é sempre proporcional ao tamanho aplicado — nunca use uma medida fixa em pixels ou milímetros.

---

## 3. Tamanhos mínimos

| Versão | Tela (digital) | Impresso | Observação |
|---|---|---|---|
| **Horizontal** | 120 px de largura | 30 mm de largura | Abaixo disso, use o símbolo isolado |
| **Empilhada** | 80 px de largura | 22 mm de largura | Ideal para formatos quadrados |
| **Wordmark** | 96 px de largura | 25 mm de largura | — |
| **Símbolo** | 16 px × 16 px | 6 mm × 6 mm | De 16 a 32 px, use `arroba-real-symbol-small.svg` |

---

## 4. Paleta de cores

Harmonizada exatamente com o token `--accent: oklch(0.45 0.1 150)` já usado no app (`app/globals.css`), garantindo contraste **WCAG AAA (7,12 : 1)** em telas claras sob sol forte.

### Primárias (marca e interface principal)

| Nome | HEX | RGB | CMYK (aprox.) | Pantone (aprox.) | Uso |
|---|---|---|---|---|---|
| **Verde Pasto** | `#236436` | `35, 100, 54` | `65, 0, 46, 61` | `350 C / 7734 C` | Símbolo `@`, palavra *Real*, botões e destaques (`--accent`) |
| **Ouro Arroba** | `#C6861C` | `198, 134, 28` | `0, 32, 86, 22` | `7556 C` | Ponto de precisão do símbolo em fundos claros e detalhes pontuais |
| **Grafite Campo** | `#16211B` | `22, 33, 27` | `33, 0, 18, 87` | `Black 7 C` | Palavra *Arroba*, textos principais e fundos escuros |

### Apoio e modo escuro (≈ 10–20 % do layout)

| Nome | HEX | RGB | CMYK (aprox.) | Uso |
|---|---|---|---|---|
| **Ouro Sol** | `#E8AF44` | `232, 175, 68` | `0, 25, 71, 9` | Ponto do símbolo sobre **Verde Pasto** ou **Grafite Campo** |
| **Cinza Pasto** | `#545A55` | `84, 90, 85` | `7, 0, 6, 65` | Textos secundários (`--muted: oklch(0.46 0.01 150)`) |
| **Papel Campo** | `#F6F7F4` | `246, 247, 244` | `0, 0, 1, 3` | Superfícies suaves, cartões e fundos de apresentação |
| **Verde Claro** | `#46AD76` | `70, 173, 118` | `60, 0, 32, 32` | Destaques acessíveis em modo escuro |

*(Conversões CMYK e referências Pantone são aproximações — valide sempre em catálogo físico antes de impressão offset ou serigrafia.)*

### Combinações aprovadas de fundo
- **Principal:** Marca colorida sobre **Branco (`#FFFFFF`)** ou **Papel Campo (`#F6F7F4`)**.
- **Negativa colorida:** Símbolo branco afinado + ponto **Ouro Sol (`#E8AF44`)** sobre **Verde Pasto (`#236436`)** ou **Grafite Campo (`#16211B`)**.
- **1 cor:** Tudo **Verde Pasto (`#236436`)**, tudo **Preto (`#000000`)** em documentos/carimbos ou tudo **Branco (`#FFFFFF`)** sobre fotos escuras.
- **Sobre fotos:** Aplique apenas em área calma/homogênea em branco puro ou dentro do contêiner arredondado **Verde Pasto**.

---

## 5. Tipografia da marca

- **Família principal (UI, títulos e corpo):** **Outfit Variable** (licença aberta **SIL Open Font License 1.1**, já instalada no projeto via `@fontsource-variable/outfit` — livre para uso comercial, web e impresso).
  - **No lockup (já convertido em curvas nos SVGs):** *Arroba* em peso `660` (SemiBold customizado) e *Real* em peso `430` (Regular/Medium customizado), com kerning óptico manual.
  - **Na interface do app:** Corpo em peso `300`/`400` (leitura limpa no sol), rótulos e números em `450`–`550` conforme `app/globals.css`.
- **Fallback de sistema:** `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`.

---

## 6. O que evitar

- Não distorcer, esticar ou achatar a marca fora de proporção.
- Não recriar o wordmark digitando a fonte solta — use sempre os SVGs oficiais em curvas.
- Não alterar o espaçamento, a posição ou o tamanho relativo entre o símbolo e o texto nos lockups.
- Não aplicar sombras projetadas, contornos extras, brilhos ou degradês sobre a marca.
- Não usar cores fora da paleta oficial nem colocar o símbolo colorido sobre fundos vermelhos, verdes vibrantes ou fotos poluídas.
- Não girar ou espelhar o símbolo `@`.

---

## 7. Notas de entrega e avisos legais

- **Auditoria técnica:** Todos os 7 arquivos mestres em `brand/masters/` atingiram **100/100** no `svg_audit.py` (vetores puros, zero `<text>`, zero rasters/filtros, ângulos e margens limpos).
- **Registro de marca:** Este kit não substitui busca oficial de anterioridade. Antes de imprimir em escala ou lançar campanhas pagas, confirme a disponibilidade do domínio `arrobareal.com.br` e realize busca no banco de marcas do **INPI** (classe 9 / 42 / 36).

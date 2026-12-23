# Plano de ação: Simulador de Recria e Engorda (B2C)

Valores e limites consultados em 19/12/2026. Confira antes de cada decisão de compra ou lançamento.

## Decisões

| Tema | Definição |
|---|---|
| Produto | R$ 47,90, pagamento único, acesso vitalício, sem versão grátis |
| Versão 1 | Simulador atual, salvar simulações e gerar PDF |
| Stack | Next.js, TypeScript e Tailwind, em um projeto só (sem API separada) |
| Hospedagem | Cloudflare Workers, plano grátis |
| Banco | Neon, plano grátis |
| Cálculo | Roda no navegador; a página só abre para quem pagou |
| Compra | Paga primeiro, cadastra depois |
| Login | E-mail e senha, com o mesmo e-mail da compra |
| Pagamento | InfinitePay (Checkout Integrado), Pix e cartão, recebendo com CPF |
| Afiliados | Link `/?ref=código`, sem desconto; 20% (R$ 9,58) ajustável por afiliado; último clique, 30 dias; com login e acesso ao simulador |
| Painel | Administrador: clientes, vendas, afiliados, repasses, reenvio de acesso. Afiliado: só os próprios números |
| Domínio | `.com.br` (único custo fixo) |
| Componentes | HeroUI v3, na calculadora e no painel |
| Layout | Preenchimento em passos (opção A) e tela de resultado (opção C) |

## Design

Referência visual: [quadro de opções](https://claude.ai/artifact/NLPy2PJij2JrcDK3cTNZca) (privado; desenhos inspirados no estilo, com dados de exemplo no painel).

O público é o agricultor, muitas vezes no celular e no sol:

- Três passos, poucos campos por vez, custos já preenchidos.
- Resultado sempre visível, com frase direta além da cor.
- Campos numéricos em formato brasileiro (R$ e vírgula) e teclado numérico.
- Tema claro como padrão, texto de pelo menos 16 px e botões de pelo menos 48 px.
- Fonte Outfit, leve no texto e um pouco mais forte em números, rótulos e botões.
- Tela de resultado com controles de arrastar para preço da arroba, ganho por dia e preço do bezerro.

## Pendências que podem mudar o plano

Resolver na Fase 0.

- [x] **Conta no gateway.** Confirmada como pronta pelo dono do projeto em 19/12/2026 (a documentação pública não cita CPF). Conferir na Fase 0 que "checkout integrado" está habilitado.
- [x] **Peso do HeroUI.** Cabe com folga, já incluído na medida acima.
- [ ] **Senha no plano grátis da Cloudflare.** Hash (bcrypt) movido para o Neon com `pgcrypto`, funcionando na prévia local. Falta medir o limite de 10 ms de CPU na versão publicada.
- [x] **Tamanho do app.** Cerca de 641 KiB compactado (limite 3.072 KiB), com `vinext`.
- [ ] **Privacidade do código.** Deixar o repositório privado e retirar do ar versões publicadas do `index.html`.

## Como o pagamento funciona

1. A pessoa informa o e-mail na página de vendas. O sistema grava um pedido (`order_nsu`) com o afiliado, se houver.
2. O servidor cria o link em `POST https://api.checkout.infinitepay.io/links`, com valor 4790 (centavos), `order_nsu`, `redirect_url` e `webhook_url`.
3. A pessoa paga na InfinitePay.
4. O webhook chega. Ele **não tem assinatura**, então o servidor:
   - confirma em `POST https://api.checkout.infinitepay.io/payment_check`;
   - exige `paid: true` e `amount` igual a 4790, para um `order_nsu` existente;
   - ignora repetições do mesmo aviso;
   - responde rápido (a documentação pede menos de 1 segundo).
5. O acesso é liberado e um e-mail é enviado com o link para criar a senha.

Outros pontos:

- **Não há ambiente de teste.** Testar com compra real a partir de R$ 1,00 e estornar pelo app. Usar o valor de teste só fora de produção.
- **Reembolso** é feito no app ou na conta web, não pela API. O painel precisa permitir bloquear o acesso à mão.

## Andamento

- Fase 0: funcionando localmente. Falta publicar e medir o limite de CPU.
- Fase 1: simulador portado (passos e resultado), com o cálculo igual ao do `index.html` em 2000 cenários. Os dados ficam no navegador; salvar na conta é a Fase 3.

- Fase 2: salvar, reabrir, excluir e baixar em PDF, funcionando localmente.
- Painel do administrador (`/admin`, conta com o e-mail de `ADMIN_EMAIL`): visão geral, clientes (criar, bloquear, redefinir senha) logs de erros e financeiro (recebido por dia, sobra estimada, repasses e registros; vazio até o checkout; preço e InfiniteTag editáveis, chaves só na env), funcionando localmente.
- Afiliados: cadastro e ficha em `/admin/afiliados`, painel do afiliado em `/afiliado`, contagem de cliques, QR code e repasses, funcionando localmente. Vendas e comissões ficam zeradas até o checkout.

- Fase 5 (pagamento): compra em `/comprar`, aviso em `/api/checkout/webhook`, volta em `/pagamento`, cadastro só com pedido pago e botão de reembolso no financeiro. Testado localmente com uma InfinitePay simulada. Falta uma compra real com o site publicado.

## Afiliados

- Conta 1 clique por visitante por dia, sem guardar IP; robôs conhecidos são ignorados.
- A comissão é gravada em cada venda, fica "a liberar" por 7 dias e não vale para venda reembolsada, para afiliado pausado nem para quem compra pelo próprio link.
- Ao criar o pedido, o checkout lê o cookie `ref` e grava o afiliado e a comissão junto do pagamento.
- A política de privacidade precisa citar os cookies `ref` (indicação) e `vid` (visitante), de 30 dias.

## Como rodar

| Comando | Para quê |
|---|---|
| `npm run dev` | Desenvolvimento em `http://localhost:3000` (cadastro aberto) |
| `npm run build` e `npm run start` | Prévia da versão publicada (cadastro só para `ADMIN_EMAIL`) |
| `npm run typecheck` | Conferir os tipos |
| `npm test` | Comparar o cálculo com o `index.html` |
| `npm run db:generate` e `npm run db:migrate` | Criar e aplicar mudanças no banco |

## Fases

O pagamento é a última etapa (decisão do dono do projeto em 19/12/2026).

| Fase | O que fazer | Pronto quando |
|---|---|---|
| 0. Teste técnico | Publicar a versão de teste e medir o login | Login funciona dentro dos limites grátis |
| 1. Simulador | Cálculo em TypeScript, preenchimento em passos, resultado e animações | Feito |
| 2. Cliente | Salvar simulações e gerar PDF no navegador | O cliente salva, reabre e baixa |
| 3. Afiliados e painel | Links, clientes, liberação manual de acesso, repasses | O link fica registrado e o painel funciona com vendas de exemplo |
| 4. Preparar lançamento | Domínio, página de vendas, termos e política de privacidade (LGPD) | Páginas no ar no domínio, com e-mail verificado |
| 5. Pagamento | Checkout, webhook, verificação, e-mail de criação de senha, bloqueio por reembolso | Uma compra real libera o acesso e aparece ligada ao afiliado |

## Custos e margem

| Item | Valor |
|---|---|
| Domínio | cerca de R$ 40 por ano |
| Cloudflare Workers | grátis até 100 mil requisições por dia |
| Neon | grátis: 1 GB e 100 CU-horas por mês (há páginas antigas com 0,5 GB) |
| Resend (e-mail) | grátis: 3.000 por mês, 100 por dia |
| InfinitePay, Pix | sem taxa |
| InfinitePay, cartão à vista recebendo em 1 dia útil | 4,20% (parcelado custa mais) |

Sobra por venda com afiliado, antes de impostos: **R$ 38,32 no Pix** e **R$ 36,31 no cartão à vista**.

## Gestão

- GitHub Issues com um quadro, uma tarefa por item de cada fase.
- Ambientes de teste e produção separados, com um branch do Neon para testes.
- Toda semana, comparar as vendas na InfinitePay com os acessos liberados.
- Uma vez por mês, pagar afiliados por Pix, só vendas com mais de 7 dias (prazo de reembolso).
- Antes do lançamento, falar com um contador sobre vender e pagar comissões como pessoa física.

## Fontes

- [Limites do Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits)
- [OpenNext para Cloudflare](https://opennext.js.org/cloudflare)
- [Guia da Cloudflare para Next.js](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/index.md)
- [Plano grátis do Neon](https://neon.com/docs/introduction/free-plan)
- [Cotas do Resend](https://resend.com/docs/knowledge-base/account-quotas-and-limits)
- [Documentação do Checkout da InfinitePay](https://www.infinitepay.io/checkout-documentacao)
- [Taxas da InfinitePay](https://www.infinitepay.io/.well-known/taxas.md)
- [Preço do domínio .br](https://teletime.com.br/14/10/2026/br-6-milhoes/)

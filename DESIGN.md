# DESIGN.md — Direção de Arte Autoral do Focli ("Da pilha ao foco")

> **Status:** Portão 1 (Planejamento e Direção de Arte — nenhum arquivo de código do site alterado até aprovação).  
> **Branch:** `feat/site-autoral` (a partir da `main` em `fb21cc5`) · **Workspace:** `C:\Users\gusta\focli-site-v2`  
> **Referências de técnica (sem cópia visual):** `build-withjad` (técnicas de engenharia de craft) + filme *"Hoje, só 5."* (`hoje-so-5` / `hoje-so-5-cor` via `motion-studio`).

---

## 1. Conceito Central — "Da pilha ao foco"

O estudante que chega ao Focli não precisa de mais um SaaS genérico de "otimize sua jornada". Ele chega cansado de uma **pilha física e mental de apostilas do ENEM** e precisa sentir, nos primeiros 3 segundos, o alívio de um corte limpo:

**A pilha de apostilas coloridas → pausa (o ponto azul `#006EFE`) → 5 cartões de questão claros → o acerto verde `#248A3D` → começar hoje.**

O site e o filme *"Hoje, só 5."* passam a falar **exatamente a mesma língua**:
- Mesmas **4 cores de área** das apostilas 3D + caderno misto listrado.
- Mesmo **ponto azul `#006EFE`** como fio condutor cinético da rolagem.
- Mesma **dobra em 5 cartões numerados** (`01` a `05`) e mesmo **verde de acerto `#248A3D`**.
- Toda decisão visual existe para aumentar **conversão** (criar conta gratuita e iniciar a primeira questão; desejar o Focli Plus com clareza) ou **retenção** (prazer tátil ao responder). Tudo que for apenas enfeite sai.

---

## 2. Regras Inegociáveis Preservadas

| Pilar | Travas mantidas intactas |
|---|---|
| **Tokens de cor** | Fundo claro `#F2F2F7`, botão azul `#006EFE`, texto azul `#0066CC`, fundo escuro `#000000`, azul escuro `#096FFA`, verde de acerto `#248A3D`. |
| **SEO congelado** | Nenhum `title`, `meta description`, `H1` de páginas indexadas (`"5 questões do ENEM em ~10 min"` na home), URL, `canonical`, `sitemap` ou link interno será alterado. Os 3 artigos pilares em `/materiais` permanecem intocados (congelados até 13/03/2027). |
| **Copy e marca** | Sempre `"3.100+ questões"`; sempre `"Plus"` (nunca `"Premium"` em texto visível); Caderno de Erros sempre marcado explicitamente como exclusivo do Plus; zero promessa de nota/aprovação; zero menção a Redação, Timer, Volti ou `"simulados"`; nunca `"sem cadastro"` / `"sem conta"`; sem promessa de prêmio na Arena; artigos assinados por `"Equipe Focli"`. |
| **Backend / Negócio** | Intocados: checkout, Cakto, webhooks, Supabase, auth, limite diário de 5 questões, preços (`R$ 19,90/mês, R$ 49,90 trimestral ou R$ 149,90 anual`), IDs de plano, rota `/premium`, GA4 `G-DHFJY10C0W`, `.env`. |
| **Qualidade & A11y** | Contraste WCAG AA, `prefers-reduced-motion` respeitado em 100% das animações, foco visível, `alt` semântico, 0 erros de hidratação, 485+ testes Vitest + lint + Prettier + build verdes. |

---

## 3. Objeto-Herói — Componente `<stack-to-five>`

O "picolé" autoral do Focli: uma peça 3D tátil e fotográfica que transforma a pilha de apostilas do ENEM em 5 cartões limpos de questão conforme o visitante rola a página.

### 3.1 Estética e Materiais (Renderizados Offline em Three.js)
- **Pipeline offline (zero Three.js e zero GSAP no bundle do site):** script Node/Chrome + Three.js (`RoomEnvironment`, `RoundedBoxGeometry`, luz de estúdio 3 pontos, sombras de contato suaves com disco AO radial e profundidade de campo sutil) gera os quadros em alpha/fundo limpo antes do build.
- **Paleta oficial das apostilas e cartões:**
  - **Matemática:** `#FF5A4E` (coral-vermelho editorial)
  - **Ciências da Natureza:** `#0FA3B1` (azul-petróleo mineral)
  - **Ciências Humanas:** `#F5A524` (âmbar ocre)
  - **Linguagens:** `#7B5CFF` (violeta elétrico contido)
  - **5º caderno (Bloco Misto):** listrado nas 4 cores da área (identificado visualmente como `"Caderno Misto"` / `"Bloco Misto"` — sem usar a palavra proibida `"simulados"`).
  - **Miolo de páginas:** creme fosco estriado `#F4EEDF` com post-its discretos e lombadas tipográficas (`PROVAS OFICIAIS · INEP`).
  - **Fio condutor:** esfera azul brilhante `#006EFE` (claro) / `#096FFA` (escuro) que desliza da base da pilha → pulsa no centro da compressão → coroa o leque dos 5 cartões com o check `#248A3D` no Cartão `01`.

### 3.2 Stills de Aprovação (Portão 1)
- **Still 01 — A Pilha (`p = 0.0`):** pilha 3/4 de 10 apostilas reais com lombadas, miolo creme estriado, marcadores de página e o ponto azul chegando à esquerda.
- **Still 02 — A Dobra (`p = 0.5`):** separação arquitetônica limpa (zero intersecção): 5 camadas coloridas comprimidas à esquerda → pulso azul `#006EFE` no centro → 5 cartões cerâmicos emergindo em cascata à direita.
- **Still 03 — Hoje, só 5 (`p = 1.0`, claro e escuro):** leque aberto de 5 cartões totalmente legíveis (`01 Matemática` em destaque com check verde `#248A3D`, `02 Natureza`, `03 Humanas`, `04 Linguagens`, `05 Bloco Misto`) coroados pelo ponto azul.

### 3.3 Engenharia do Componente `<stack-to-five>` (Padrão `popsicle-spin`, reescrito do zero)
- **Renderização:** `<canvas>` fixo centralizado na zona narrativa, com `devicePixelRatio` limitado a `<= 2`, desenhado exclusivamente dentro de `requestAnimationFrame` disparado por `scroll` `{ passive: true }` e `resize`.
- **`stop-before="#planos"`:** calcula dinamicamente `stopTop = stopEl.getBoundingClientRect().top + scrollY`. Quando a rolagem atinge o limite antes da seção `#planos`, aplica `overshoot = scrollY - stopScroll` via `translate3d(0, -overshoot, 0)` para que o objeto **estacione suavemente acima dos planos** sem jamais cobrir botões ou preços.
- **Carregamento pós-LCP e orçamento rigoroso:**
  - **Desktop:** máximo **48 quadros** em `.webp` (560×560 ou 640×640, qualidade 82, ~22–25 KB/quadro → ~1,1 MB total sob demanda).
  - **Mobile (`< 768px`):** máximo **32 quadros** em `.webp` (420×420, ~18–22 KB/quadro → ~680 KB total sob demanda).
  - **Sequência de carga:**
    1. O **H1 em texto puro** pinta imediatamente como **LCP** (o canvas nunca bloqueia nem compete pelo LCP).
    2. Apenas o **Quadro 01** (leve, `< 25 KB`) carrega logo no início para evitar layout shift (`CLS = 0`).
    3. Após o evento `load` / `requestIdleCallback` (pós-LCP), o componente decodifica os demais quadros em **2 passes**: primeiro 1 a cada 6 (`k += 6`, garantindo fluidez imediata para quem rola rápido) e depois os quadros intermediários.
- **Acessibilidade (`prefers-reduced-motion: reduce`):** nenhum quadro em sequência é baixado nem animado; renderiza diretamente o **quadro final estático** (Still 03 — os 5 cartões abertos com o check verde) com `alt` descritivo.

---

## 4. Cenário Contínuo — Um Único Mundo de Luz

Em vez de faixas horizontais fatiadas por `border-t` idênticos e sombras repetidas, a Home vira **um único espaço contínuo** cuja luz ambiente muda sutilmente de temperatura conforme o capítulo da rolagem (interpolada por `--chapter-t` ou gradientes de fundo suaves sem emendas duras):

| Capítulo | Scroll | Modo Claro (base `#F2F2F7`) | Modo Escuro (base `#000000`) | Sensação |
|---|---|---|---|---|
| **01 · A Pilha (Hero + Passo 1)** | `0% – 30%` | Bruma fria sutil `rgba(186, 206, 240, 0.34)` no topo fundindo em `#F2F2F7` | Halo frio profundo `rgba(26, 48, 96, 0.22)` sobre `#000000` | Peso organizado, foco técnico |
| **02 · A Dobra (Passo 2)** | `30% – 68%` | Neutro limpo `#F2F2F7` com ponto de luz `#006EFE` a `7%` atrás do canvas | Preto puro `#000000` com halo `#096FFA` a `12%` atrás do canvas | Clareza, respiração, corte limpo |
| **03 · O Acerto (Passo 3 + Apostilas)** | `68% – 86%` | Calor editorial leve `rgba(255, 246, 228, 0.55)` + toque verde `rgba(36, 138, 61, 0.06)` | Halo discreto `rgba(36, 138, 61, 0.14)` sobre `#000000` | Alívio, recompensa, confiança |
| **04 · Planos & Dúvidas** | `86% – 100%` | Retorno sereno ao `#F2F2F7` puro para decisão limpa | Preto puro `#000000` para contraste máximo nos cards de plano | Transparência e decisão |

> **Regra restritiva:** proibido qualquer gradiente roxo/rosa genérico de IA. O violeta `#7B5CFF` aparece **exclusivamente** na apostila/cartão de Linguagens.

---

## 5. Tipografia (100% Self-Hosted OFL, Zero Google Fonts em Runtime)

1. **Remoção obrigatória:** apagar as 3 tags `<link>` de `fonts.googleapis.com` / `fonts.gstatic.com` (`Source Serif 4`) em `src/routes/__root.tsx:107-113`. Zero chamadas externas de fonte em runtime.
2. **Família de interface e corpo (preservada):** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", system-ui, sans-serif` (zero peso de rede, nativa e nítida em iOS/macOS/Windows).
3. **Voz editorial autoral (1 fonte nova, local):** **Instrument Serif Italic** (SIL Open Font License 1.1), baixada e hospedada localmente em `public/fonts/instrument-serif-italic-latin.woff2` (~18 KB, `font-display: swap`, `unicode-range` latino).
   - **Regra de uso rigorosa:** no máximo **1 palavra ou frase curta por seção**, sempre em itálico editorial, nunca em corpo de texto nem em botões. Exemplos: *"Hoje, só 5."* (Hero), *"sem atrito."* (Narrativa), *"hoje"* (Apostilas), *"Plus"* (Planos).
4. **Escala e contraste tipográfico real:**
   - **H1 Hero (`"5 questões do ENEM em ~10 min"`):** `clamp(2.75rem, 6.2vw, 5.25rem)` → **44–52 px no mobile** e **76–84 px no desktop**, `line-height: 1.01`, `letter-spacing: -0.045em`, `font-weight: 700`.
   - **H2 de capítulos:** `clamp(2rem, 3.6vw, 3rem)`, `letter-spacing: -0.035em`.
   - **Corpo:** `16–18 px`, `line-height: 1.55`, contraste ≥ 7:1 no principal e ≥ 4.5:1 no secundário (WCAG AA garantido em claro e escuro).

---

## 6. Movimento com Intenção (CSS + rAF Puro)

| Elemento | Coreografia | Curva / Duração | `prefers-reduced-motion` |
|---|---|---|---|
| **Entrada do H1 no Hero** | Palavra por palavra com `blur(8px) translateY(28px)` → pouso nítido (`0px`), stagger variado (`0ms, 55ms, 105ms, 165ms, 210ms, 260ms`) — nunca linear. | `cubic-bezier(0.16, 1, 0.3, 1)` (`expo.out`), `480 ms` (≤ 600 ms). | Renderiza imediatamente com `opacity: 1; filter: none; transform: none`. |
| **Saída cinética ao rolar** | Inspirada na técnica do `withjad`: nos primeiros `360px` de rolagem desktop, a linha editorial *"Hoje, só 5."* e o H1 deslizam suavemente letra/palavra à esquerda com leve blur (`Math.pow(q, 0.7)` em rAF passivo), abrindo espaço para a pilha assumir o centro. | Scroll-driven (rAF passivo). | Desativada (scroll normal de documento). |
| **Card de questão interativo (Hero)** | Ao clicar em qualquer alternativa da Q140 (ENEM 2024): micro-pop (`scale(0.985 → 1.01 → 1)`) com curva `spring` (`320 ms`), desenho do check verde `#248A3D` via `stroke-dashoffset` (`280 ms`) na alternativa certa (`B · Muito bom e regular`) ou feedback honesto imediato caso escolha outra, e atualização animada do selo **`1/5`** no topo do card. Clicar em **`Confirmar resposta`** continua levando direto para `/questoes?sessao=missao` (mantendo 100% do funil e do teste `enem-home.test.tsx`). | `cubic-bezier(0.22, 1, 0.36, 1)` (`spring`), `280–340 ms`. | Estado imediato sem `scale`/`dashoffset`. |
| **Nav em pílula de vidro** | Pílula flutuante centralizada com `backdrop-filter: blur(22px) saturate(180%)`, borda especular vertical em `::before` (`mask-composite: exclude`) e `inset 0 1px 1px` adaptados aos tokens claro (`#F2F2F7`) e escuro (`#000000`). | Transição de sombra/altura `220 ms` ao sair do topo. | Sem transição de escala. |
| **4 Apostilas clicáveis** | Elevação sutil (`translateY(-4px) rotate(-0.6deg)`) e sombra direcional no hover, revelando o miolo creme `#F4EEDF` na borda direita. | `spring`, `240 ms`. | Apenas realce de borda/foco, sem rotação. |

> **Regra de ouro:** nenhuma animação atrasa o clique na primeira questão ou no CTA `"Começar 5 questões grátis"`. Todos os botões são clicáveis no frame 0.

---

## 7. Quebra do Template de IA (Composição da Nova Home)

1. **Fim dos 6 eyebrows repetidos:** a Home atual tem 6 rótulos em caixa alta acima de cada dobra (`ESTUDO DIÁRIO PARA O ENEM`, `SUA ROTINA DE ESTUDO`, `DIRETO DAS PROVAS DO INEP`, `AS QUATRO ÁREAS DO ENEM`, `GRATUITO E PLUS`, `ANTES DA PRIMEIRA QUESTÃO`). Na nova Home, **eliminamos todos os eyebrows decorativos** (ficando com **0 a no máximo 1** indicador funcional discreto onde realmente informa contexto, como a referência da questão `ENEM 2024 • QUESTÃO 140`).
2. **Hero com 1 CTA principal sempre acima da dobra:**
   - Desktop `1440×900`: coluna esquerda com *"Hoje, só 5."* + H1 + subtítulo direto + botão único `#006EFE` (`Começar 5 questões grátis`) + link secundário discreto (`Já tenho conta`) + 4 chips factuais curtos; coluna direita com prévia da pilha 3D + card interativo da Q140 (com check verde `#248A3D` e contador `1/5`).
   - Mobile `390×844`: *"Hoje, só 5."* + H1 (`40–48px`) + subtítulo de 2 linhas + CTA full-width `#006EFE` + micro-linha honesta + topo do `<stack-to-five>` — **tudo acima dos 844px**, sem empurrar o botão para baixo da dobra.
   - Removemos a lista genérica de 3 bolinhas verdes no hero e os dois mini-cards empilhados sob a questão (Progresso + Caderno) que poluem a primeira dobra; essas provas concretas passam para chips factuais limpos e para a narrativa guiada pelo objeto.
3. **Sequência narrativa no lugar dos 3 cards iguais:**
   - Sai o grid de 3 caixas `"01 / 02 / 03 — Pratique. Entenda. Tente de novo."`.
   - Entra o palco `<stack-to-five>` fixo no centro, com 3 blocos editoriais curtos alternando **Esquerda → Direita → Esquerda** (respiro assimétrico real) acompanhando a transformação da pilha em 5 cartões.
4. **4 Apostilas reais clicáveis no lugar de ícones em quadradinho:**
   - Saem os 4 cards genéricos com ícone Lucide (`Calculator`, `BookText`, `Atom`, `Globe2`) dentro de quadradinho colorido que nem sequer eram clicáveis.
   - Entram **4 apostilas táteis** com lombada lateral, capa fosca na paleta exata do 3D (`#FF5A4E`, `#0FA3B1`, `#F5A524`, `#7B5CFF`) e corte de páginas creme `#F4EEDF`, cada uma sendo um `<Link>` direto para o banco oficial da área (`/questoes?area=Matemática`, `/questoes?area=Ciências da Natureza`, `/questoes?area=Ciências Humanas`, `/questoes?area=Linguagens`).
5. **Chips factuais curtos (padrão `withjad`, zero adjetivo vazio):**
   - `3.100+ questões oficiais` · `Provas oficiais do Inep` · `Gabarito comentado` · `PPL e 2ª aplicação` (apenas fatos já presentes no site).
6. **Planos (`#planos`) — Plus desejável, Grátis transparente:**
   - `stop-before="#planos"` estaciona o `<stack-to-five>` acima do título de planos.
   - Grid assimétrico (`0.92fr` Grátis / `1.08fr` Focli Plus): o Plus ganha superfície Liquid Glass com borda luminosa `#006EFE` (claro) / `#096FFA` (escuro) e selo claro **`Exclusivo Plus: Caderno de Erros`**. No card Grátis, o Caderno de Erros aparece explicitamente com ícone de cadeado indicando que pertence ao Plus (nunca parece grátis). Preços inalterados.

---

## 8. Trocas de Copy (Antes → Depois)

> **Preservados intactos (SEO e contratos de teste):**
> - H1: `"5 questões do ENEM em ~10 min"`
> - Micro-linha: `"5 questões grátis por dia com conta gratuita • Funciona no celular e PC"`
> - CTA principal: `"Começar 5 questões grátis"` · Link: `"Já tenho conta"` → `/entrar`
> - Questão de exemplo: `"ENEM 2024 • Questão 140"`, botão `"Confirmar resposta"`, link `"Ver prova oficial do Inep"`
> - Menções obrigatórias mantidas: `"3.100+ questões oficiais"`, `"Caderno de Erros automático no Plus"`, `"R$ 19,90/mês, R$ 49,90 trimestral ou R$ 149,90 anual"`.

| Onde | Antes (produção `main`) | Depois (autoral, específico) | Motivo |
|---|---|---|---|
| **Hero — linha acima do H1** | Pílula eyebrow `"ESTUDO DIÁRIO PARA O ENEM"` | Voz editorial em Instrument Serif itálico: *"Hoje, só 5."* | Elimina eyebrow genérico e conecta site ao filme *"Hoje, só 5."* |
| **Hero — subtítulo** | `"No navegador, no celular ou no PC. 3.100+ questões oficiais com prova e gabarito do Inep."` | `"3.100+ questões oficiais do Inep com prova original e gabarito. Crie sua conta grátis e feche as 5 de hoje."` | Mais direto, verbo concreto ("feche as 5 de hoje"), deixa claro que responder usa conta grátis. |
| **Hero — 3 bullets de check verde** | Lista vertical de 3 frases longas repetindo "no navegador" e "3.100+ questões" | 4 chips curtos e factuais: `3.100+ questões oficiais` · `Provas oficiais do Inep` · `Gabarito comentado` · `PPL e 2ª aplicação` | Corta redundância e elimina lista de check padrão SaaS. |
| **Seção narrativa — eyebrow + H2** | `"SUA ROTINA DE ESTUDO"` + `"Pratique. Entenda. Tente de novo."` | Sem eyebrow. H2: `"Da pilha ao foco, sem atrito."` (`sem atrito.` em Instrument Serif itálico) | Mata tríade clássica de IA e eyebrow repetitivo. |
| **Passo 1** | `"Comece com uma missão"` — `"Pratique com um bloco curto de questões oficiais do ENEM."` | `"3.100+ questões oficiais do Inep num só lugar"` — `"Provas Regular, Digital, PPL e 2ª aplicação reunidas por área e assunto. Sem PDF perdido no celular."` | Factual, sem prometer "tudo do Inep" e focado na dor real do estudante. |
| **Passo 2** | `"Entenda a resposta"` — `"Confira o gabarito depois de responder e acompanhe seu progresso por área."` | `"A pilha vira 5 cartões claros"` — `"Em ~10 minutos você fecha a meta de hoje: uma questão por vez, com gabarito oficial na hora."` | Sincroniza o texto exatamente com o que o `<stack-to-five>` faz na tela. |
| **Passo 3** | `"Revise seus erros"` — `"No Plus, consulte os comentários disponíveis e tente de novo no Caderno de Erros."` | `"Errou? O Plus guarda para revisar"` — `"Caderno de Erros automático no Plus: cada erro volta organizado com os comentários disponíveis para tentar de novo."` | Benefício concreto + deixa inequívoco que Caderno de Erros é exclusivo do Plus. |
| **Seção de Áreas — eyebrow + H2** | `"AS QUATRO ÁREAS DO ENEM"` + `"Escolha o que praticar."` | Sem eyebrow. H2: `"Escolha a apostila de hoje"` (`hoje` em itálico) | Conecta com as 4 apostilas físicas coloridas clicáveis. |
| **Descrições das 4 Áreas** | `"Números, formas e raciocínio"`, `"Português, literatura e idiomas"`, `"Biologia, física e química"`, `"História, geografia, filosofia e sociologia"` | **Matemática:** `"Funções, geometria, escala e probabilidade das provas oficiais."` · **Natureza:** `"Física, Química e Biologia no formato contextualizado do Inep."` · **Humanas:** `"História, Geografia, Filosofia e Sociologia sem decoreba solta."` · **Linguagens:** `"Interpretação, literatura, artes, inglês e espanhol."` | Mais concreto e fiel ao ENEM real (mantendo o nome oficial de cada área como título). |
| **Seção Planos — eyebrow + H2** | `"GRATUITO E PLUS"` + `"Pratique no seu ritmo."` | Sem eyebrow. H2: `"Comece grátis. Vire Plus quando quiser acelerar."` (`Plus` em itálico) | Elimina o clichê de IA `"no seu ritmo"` e foca em conversão clara. |
| **Card Grátis — subtítulo** | `"Uma missão curta por dia para criar sua rotina."` | `"5 questões oficiais por dia na sua conta gratuita."` | Factual, zero floreio. |
| **Card Plus — subtítulo** | `"Mais tentativas e um lugar para revisar suas dificuldades."` | `"Prática ilimitada, comentários disponíveis e Caderno de Erros automático no Plus."` | Concreto e direto ao valor do upgrade. |
| **FAQ — eyebrow** | `"ANTES DA PRIMEIRA QUESTÃO"` + `"Perguntas frequentes."` | Sem eyebrow. H2: `"Antes de começar"` (mantendo os 6 itens de `HOME_FAQ` e o schema `FAQPage` intactos). | Remove o último eyebrow repetitivo sem quebrar o JSON-LD/FAQPage. |

---

## 9. Extensão da Linguagem (Portão 3 — Após Aprovação do Portão 2)

Quando a Home estiver aprovada no Portão 2, estenderemos **a mesma gramática visual** (sem quebrar rotas, testes ou artigos congelados) para:
1. **`/questoes` (antes e depois de responder + banco):** nav em pílula de vidro, chip de área na paleta oficial das 4 apostilas (`#FF5A4E`, `#0FA3B1`, `#F5A524`, `#7B5CFF`), remoção do excesso de eyebrows, feedback de acerto com desenho verde `#248A3D` e micro-pop idêntico ao card da Home, barra de progresso limpa com o ponto azul `#006EFE`.
2. **`/premium`:** remoção dos eyebrows redundantes, hierarquia clara entre Grátis e Plus com o mesmo tratamento Liquid Glass da Home, Caderno de Erros marcado com selo/cadeado Plus, preços e fluxo Cakto/Stripe 100% intocados.
3. **Páginas de área (`/assuntos/materia/$materia`):** faixa de cor da apostila correspondente no cabeçalho (ex.: `#FF5A4E` em Matemática), sem alterar `title`, `meta description`, `H1` (`"Matemática no ENEM"`), JSON-LD nem breadcrumbs.
4. **Tela de limite diário (`DailyLimitPaywall`):** troca do bloco frio genérico por card de fechamento de missão com selo `5/5 concluídas hoje`, destaque visual calmo para o Plus (Caderno de Erros + ilimitado) e retorno claro para continuar grátis amanhã — sem alterar a regra de contagem nem o evento GA4 `free_limit_reached`.
5. **Fora de escopo (congelado):** os 3 artigos pilares em `/materiais` e todo o código de checkout/auth/Supabase/migrations.

---

## 10. Metas Mensuráveis (Portões 2 e 3)

- **Lighthouse Mobile (Home):** Performance ≥ 85 · LCP < 2,5 s · CLS < 0,05 · Acessibilidade ≥ 95.
- **Peso dos assets novos:**
  - `instrument-serif-italic-latin.woff2`: ~18 KB.
  - Sequência `<stack-to-five>`: ≤ 48 quadros desktop (~25 KB/quadro) e ≤ 32 quadros mobile (~20 KB/quadro), **carregados após o LCP**.
  - `0 KB` de Three.js ou GSAP no bundle JS.
- **Testes automatizados:** `npm test` (485+ testes passando), `npm run lint`, Prettier e `npm run build` verdes, zero warnings de hidratação.

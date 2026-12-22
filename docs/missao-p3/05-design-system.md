# MISSÃO P3 — ETAPA ZERO: Design System

## 1. Introdução

Criação de um Design System profissional, moderno e consistente para o frontend do B3 Opções Pro. Este documento define tokens visuais, tipografia, componentes e padrões de estilo para garantir coerência em toda a aplicação, suportando temas claro e escuro.

**Data**: 2026-12-22
**Objetivo**: Padronizar visualidade para redesign incremental da MISSÃO P3.

---

## 2. Paleta Visual (Tokens de Cor)

### 2.1 Cores Primárias

| Token | Valor | Uso | Comentário |
|-------|-------|-----|------------|
| `--color-navy` | `#0A0E17` | Fundo primário, header | Azul-marinho profundo — fundo oficial |
| `--color-petrol` | `#0F172A` | Fundos secundários, cards | Azul-petróleo — para cards e superfícies |
| `--color-steel` | `#5A5E7D` | Texto secundário, borders | Azul acinzentado — texto em segundo plano |
| `--color-slate` | `#F1F5F9` | Fundos leves, overlays | Cinza claro — fundos de página clara |

### 2.2 Cores de Estado

| Token | Valor | Uso | Comentário |
|-------|-------|-----|------------|
| `--color-sucesso` | `#10B981` | Resultados positivos, ganhos | Verde discreto — 60% saturação máximo |
| `--color-risco` | `#F87171` | Riscos, perdas, alertas | Vermelho moderado — sem vermelho puro #FF0000 |
| `--color-amber` | `#F59E0B` | Alertas, atenção, warnings | Âmbar — para chamar atenção sem agressividade |
| `--color-info` | `#60A5FA` | Informações, links, highlights | Azul claro — para links e highlights |

### 2.3 Cores de Fundo por Tema

#### Tema Claro

| Token | Valor | Uso |
|-------|-------|-----|
| `--bg-page` | `#F8FAFC` | Fundo principal da página |
| `--bg-card` | `#FFFFFF` | Cartões e superfícies |
| `--bg-hover` | `#F1F5F9` | Hover states |
| `--bg-input` | `#FFFFFF` | Campos de input |
| `--bg-selected` | `#E2E8F0` | Linhas/itens selecionados |

#### Tema Escuro

| Token | Valor | Uso |
|-------|-------|-----|
| `--bg-page` | `#0A0E17` | Fundo principal (cor --color-navy) |
| `--bg-card` | `#131A27` | Cartões e superfícies |
| `--bg-hover` | `#1E293B` | Hover states |
| `--bg-input` | `#1E293B` | Campos de input |
| `--bg-selected` | `#1D4ED8` | Linhas/itens selecionados |

### 2.4 Cores de Texto por Tema

#### Tema Claro

| Token | Valor | Uso |
|-------|-------|-----|
| `--text-primary` | `#0F172A` | Texto principal |
| `--text-secondary` | `#64748B` | Texto secundário/auxiliar |
| --text-muted | `#94A3B8` | Texto em desuso/placeholder |
| --text-inverse | `#FFFFFF` | Texto em fundos escuros |

#### Tema Escuro

| Token | Valor | Uso |
|-------|-------|-----|
| `--text-primary` | `#F8FAFC` | Texto principal |
| --text-secondary | `#94A3B8` | Texto secundário/auxiliar |
| --text-muted | `#64748B` | Texto em desuso/placeholder |
| --text-inverse | `#0F172A` | Texto em fundos claros |

### 2.5 Cores de Ação

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-btn-primary` | `#1E3A5F` | Botões principais |
| `--color-btn-primary-hover` | `#2D4A78` | Hover botão principal |
| `--color-btn-secondary` | `#475569` | Botões secundários |
| `--color-btn-danger` | `#EF4444` | Ações perigosas (excluir, remover) - usar com moderação |
| `--color-btn-success` | `#10B981` | Ações bem-sucedidas (salvar, confirmar) |

### 2.6 Gradientes e Finais

**Proibido/Restrito**:
- ❌ Gradientes lineares múltiplos como elemento principal
- ❌ Fundo completamente preto como padrão obrigatório
- ❌ Brilhos exagerados ou efeitos neon
- ✅ Gradientes sutis apenas como detalhe secundário (máximo 10% da superfície)
- ✅ Sombras leves (0 1px 2px rgba(0,0,0,0.05))

---

## 3. Tipografia

### 3.1 Família de Fontes

| Token | Fonte | Peso | Tamanho | Line Height |
|-------|-------|------|---------|-------------|
| `--font-base` | Inter | 400 (Regular) | 16px (1rem) | 24px (1.5rem) |
| `--font-medium` | Inter | 500 (Medium) | 14px | 20px |
| `--font-semibold` | Inter | 600 (Semi-Bold) | 12px | 16px |
| `--font-bold` | Inter | 700 (Bold) | 18px | 24px |

### 3.2 Escala Tipográfica

| Token | Tamanho | Uso |
|-------|---------|-----|
| `--text-xs` | 12px | Rótulos pequenos, metadados |
| `--text-sm` | 14px | Texto support, captions |
| `--text-base` | 16px | Corpo do texto, usado por `--font-base` |
| `--text-lg` | 18px | Títulos de seção, headers menores |
| `--text-xl` | 20px | Títulos de módulo |
| `--text-2xl` | 24px | Títulos de página |
| `--text-3xl` | 32px | Títulos principais |
| `--text-4xl` | 40px | Heading destaque (raro) |

### 3.3 Números Tabulares

**Regra**: Todos os componentes que exibem valores financeiros deverão usar números tabulares quando possível.

**Implementação**:
- Classe CSS: `.font-numerals` com `font-variant-numeric: tabular-numbers tabular-digit`
- Aplicar em: `MetricCard`, valores de payoff, gregos, preços, variações
- Exemplo: `R$ 1.234,56` alinhado verticalmente em múltiplos cards

**Exemplo Prático**:
```css
.metric-value {
  font-variant-numeric: tabular-numbers tabular-digit;
  text-align: right;
}
```

### 3.4 Hierarquia Visual

```
--text-4xl --text-3xl --text-2xl --text-xl --text-lg --text-base --text-sm --text-xs
      |           |           |           |           |           |           |           |
  Headings       Títulos   Sub-títulos   Texto normal   Legenda   Rótulo    Caption   Small
```

### 3.5 Linha Altura

- `--leading-tight`: 1.25 — para texto inline, buttons
- `--leading-normal`: 1.5 — para corpo do texto (padrão)
- `--leading-relaxed`: 1.625 — para longos parágrafos (se houver)

---

## 4. Componentes do Design System

### 4.1 Layout e Estrutura

#### 4.1.1 Container

```css
/* Largura máxima responsiva */
.container {
  max-width: 100%;
  padding-left: var(--spacing-4);
  padding-right: var(--spacing-4);
  margin-left: auto;
  margin-right: auto;
}

/* Quebras de pontos */
@media (min-width: 640px) { .container { max-width: 640px; } }
@media (min-width: 768px) { .container { max-width: 768px; } }
@media (min-width: 1024px) { .container { max-width: 1024px; } }
@media (min-width: 1280px) { .container { max-width: 1440px; } }
```

#### 4.1.2 Grid System

```css
/* Sistema de grid de 12 colunas */
.grid {
  display: grid;
  gap: var(--spacing-3);
}

.col-1 { grid-column: span 1; }
.col-2 { grid-column: span 2; }
.col-3 { grid-column: span 3; }
.col-4 { grid-column: span 4; }
.col-5 { grid-column: span 5; }
.col-6 { grid-column: span 6; }
.col-7 { grid-column: span 7; }
.col-8 { grid-column: span 8; }
.col-9 { grid-column: span 9; }
.col-10 { grid-column: span 10; }
.col-11 { grid-column: span 11; }
.col-12 { grid-column: span 12; }

/* Quebras */
@media (min-width: 768px) { .grid { grid-template-columns: repeat(12, 1fr); } }
@media (min-width: 1024px) { .grid { grid-template-columns: repeat(12, 1fr); } }
```

#### 4.1.3 Espaçamento (Spacing Scale)

| Token | Valor (px) | Uso |
|-------|------------|-----|
| `--spacing-1` | 4px | Inter-item spacing mínimo |
| `--spacing-2` | 8px | Padding pequeno, borders |
| `--spacing-3` | 12px | Espaçamento padrão de componentes |
| `--spacing-4` | 16px | Container padding, margin de seção |
| `--spacing-5` | 20px | Espaçamento entre seções |
| `--spacing-6` | 24px | Margem de página, cards |
| `--spacing-8` | 32px | Espaçamento generoso |
| `--spacing-10` | 40px | Layouts amplos |

---

### 4.2 Componentes Comuns

#### 4.2.1 Botão (Button)

**Variantes**:

| Variante | Classe | Cores |
|----------|--------|-------|
| Primary | `.btn-primary` | `--color-btn-primary` bg, `--color-inverse` text |
| Secondary | `.btn-secondary` | `--color-btn-secondary` bg, `--text-primary` text |
| Success | `.btn-success` | `--color-btn-success` bg, `--text-inverse` text |
| Danger | `.btn-danger` | `--color-btn-danger` bg, `--text-inverse` text |
| Link | `.btn-link` | `background: transparent`, `--color-primary` text |

**Estados**:

| Estado | Estilo |
|--------|--------|
| Default | Cores da variante |
| Hover | `--color-btn-primary-hover` (primary), slightly darker secondary |
| Active | 10% mais escuro que hover |
| Disabled | 50% opacity, cursor not-allowed |
| Focus | `outline: 2px solid var(--color-primary)`, `outline-offset: 2px` |

**Tipologia**:

```html
<!-- Exemplo -->
<button class="btn-primary">Ação Principal</button>
<button class="btn-secondary">Ação Secundária</button>
<button class="btn-success">Confirmar</button>
<button class="btn-danger">Excluir</button>
```

#### 4.2.2 Card (Card)

**Estrutura**:

```html
<div class="card">
  <div class="card-header">
    <h3 class="card-title">Título do Card</h3>
  </div>
  <div class="card-body">
    Conteúdo do card
  </div>
  <div class="card-footer">
    Ações ou rodapé do card
  </div>
</div>
```

**Estilos**:

```css
.card {
  background-color: var(--bg-card);
  border: 1px solid var(--color-steel);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: box-shadow var(--transition-fast);
}

.card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
              0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
```

**Radii**:

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-sm` | 4px | Borders, inputs pequenos |
| `--radius-md` | 8px | Cards, modais (padrão) |
| `--radius-lg` | 12px | Modais grandes, sections |
| `--radius-full` | 9999px | Avatars, chips |

#### 4.2.3 Input e Formulário

**Input Base**:

```css
.input {
  width: 100%;
  background-color: var(--bg-input);
  border: 1px solid var(--color-steel);
  border-radius: var(--radius-md);
  padding: var(--spacing-2) var(--spacing-3);
  color: var(--text-primary);
  font: var(--font-base);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary, rgba(75, 85, 105, 0.1));
}

.input::placeholder {
  color: var(--text-muted);
}
```

**Textarea**:

```css
.textarea {
  min-height: 120px;
  padding: var(--spacing-2) var(--spacing-3);
  resize: vertical;
}
```

**Label**:

```css
.label {
  display: block;
  margin-bottom: var(--spacing-1);
  color: var(--text-secondary);
  font: var(--font-sm);
}
```

#### 4.2.4 Select e Dropdown

```css
.select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 8l6 6-6 6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 40px;
}
```

#### 4.2.5 Toggle (Interruptor Tema)

```css
.toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-2);
}

.toggle-label {
  font: var(--font-sm);
  color: var(--text-secondary);
}

.toggle-input {
  width: 48px;
  height: 28px;
  background-color: var(--bg-input);
  border-radius: var(--radius-full);
  position: relative;
  padding: 2px;
}

.toggle-input-checked {
  background-color: var(--color-primary);
}

.toggle-ball {
  width: 20px;
  height: 20px;
  background-color: white;
  border-radius: var(--radius-full);
  position: absolute;
  top: 2px;
  left: 2px;
  transition: transform var(--transition-fast);
}

.toggle-input-checked .toggle-ball {
  transform: translateX(20px);
}
```

#### 4.2.6 Badge e Chip

```css
.badge {
  display: inline-inline-flex;
  padding: var(--spacing-1) var(--spacing-2);
  background-color: var(--bg-hover);
  color: var(--text-primary);
  border-radius: var(--radius-full);
  font: var(--font-sm);
  font-weight: 500;
}
```

#### 4.2.6 Tooltip e Popover

```css
.tooltip {
  position: relative;
  cursor: help;
}

.tooltip::after {
  position: absolute;
  width: max-content;
  padding: var(--spacing-1) var(--spacing-2);
  background-color: var(--bg-card);
  color: var(--text-primary);
  font: var(--font-sm);
  border-radius: var(--radius-sm);
  content: var(--tooltip-text);
  opacity: 0;
  visibility: hidden;
  transition: opacity var(--transition-fast);
  white-space: nowrap;
}

.tooltip:hover::after {
  opacity: 1;
  visibility: visible;
}
```

---

### 4.3 Componentes de Gráfico e Dados

#### 4.3.1 MetricCard (Cartão de Métricas)

**Estrutura**:

```html
<div class="metric-card">
  <div class="metric-label">R$ 1.234.567</div>
  <div class="metric-change">▲ 12,5%</div>
</div>
```

**Estilos**:

```css
.metric-card {
  padding: var(--spacing-4);
  background-color: var(--bg-card);
  border: 1px solid var(--color-steel);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-2);
  transition: background-color var(--transition-fast);
}

.metric-card:hover {
  background-color: var(--bg-hover);
}

.metric-label {
  font: var(--font-sm);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-change {
  font: var(--font-xl);
  font-variant-numeric: tabular-numbers tabular-digit;
  color: var(--color-sucesso);
}

.metric-change.t-negative {
  color: var(--color-risco);
}
```

#### 4.3.2 CandlestickChart

- Manter integração com `recharts` existente
- Cores de vela: verde (`--color-sucesso`) para alta, vermelho (`--color-risco`) para baixa
- Coreografia de tooltips: `--color-primary` para dados, `--bg-card` para fundo
- Eixo e grid: `--color-steel` para linhas, `--bg-page` para fundos

#### 4.3.3 PayoffChart

- Estrutura similar ao CandlestickChart
- Área de prejuízo preenchida com `--color-risco` (opacity 0.2)
- Área de lucro com `--color-sucesso` (opacity 0.8)
- Eixo e grid com `--color-steel`

---

### 4.4 Tabela Avançada

**Estrutura Básica**:

```html
<table class="advanced-table">
  <thead>
    <tr>
      <th>Ativo</th>
      <th>Preço</th>
      <th>Var.%</th>
      <th>Volume</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>PETR4</td>
      <td>R$ 34.50</td>
      <td>▲ 2,45%</td>
      <td>1.2M</td>
    </tr>
  </tbody>
</table>
```

**Estilos**:

```css
.advanced-table {
  width: 100%;
  border-collapse: collapse;
}

.advanced-table th,
.advanced-table td {
  padding: var(--spacing-3);
  border-bottom: 1px solid var(--color-steel);
  text-align: left;
}

.advanced-table th {
  font: var(--font-sm);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.advanced-table td {
  color: var(--text-primary);
}

.advanced-table tbody tr:hover {
  background-color: var(--bg-hover);
}

.advanced-table tbody tr:last-child td {
  border-bottom: none;
}

/* Números tabulares */
.advanced-table .numeric {
  font-variant-numeric: tabular-numbers tabular-digit;
  text-align: right;
}
```

---

### 4.5 Indicadores de Tendência

```css
.trend-up {
  color: var(--color-sucesso);
  ::after {
    content: "▲";
    display: inline-block;
    margin-left: 2px;
  }
}

.trend-down {
  color: var(--color-risco);
  ::after {
    content: "▼";
    display: inline-block;
    margin-left: 2px;
  }
}

.trend-neutral {
  color: var(--color-info);
  ::after {
    content: "●";
    display: inline-block;
    margin-left: 2px;
  }
}
```

---

## 5. Temas Claro e Escuro

### 5.1 Implementação do ThemeContext

O tema atual já utiliza `ThemeContext` (`src/contexts/ThemeContext.tsx`). O Design System deve estender este contexto com os tokens definidos acima.

**Estrutura do Context**:

```tsx
const ThemeContext = createContext({
  theme: 'light' | 'dark',
  setTheme: (theme: 'light' | 'dark') => void,
  // Tokens derivados automaticamente
  colors: {
    navy: '#0A0E17',
    petrol: '#0F172A',
    // ... todos os tokens definidos
  },
  typography: {
    fontBase: 'Inter',
    fontSizeBase: 16,
    // ... escala tipográfica
  },
  spacing: {
    size1: 4,
    size2: 8,
    // ... escala de espaçamento
  },
});
```

### 5.2 Preferências do Usuário

- Tema salvo no `localStorage` ou `sessionStorage`
- Persistência entre sessões
- Override forçado (ex: "sempre claro", "sempre escuro", "seguir sistema")
- Accessibility: usuário com preferência de contraste alta pode forçar tema específico

### 5.3 Transição de Tema

- Animação discreta de 300ms nas mudanças de tema
- `prefers-color-scheme` media query como fallback
- Botão de troca de tema no header/sidebar

---

## 6. Componentes UI Already Implementados (Mapeamento)

Os seguintes componentes já estão implementados e devem ser **consolidados** conforme o Design System:

| Componente | Status | Ação |
|------------|--------|------|
| `AppShell` | Implementado | Reestilizar usando tokens do DSS |
| `Sidebar` | Implementado | Ajustar widths, cores usando variáveis |
| `MobileNav` | Implementado | Reestilizar para consistência |
| `CandlestickChart` | Implementado | Aplicar cores do DSS (green/red para velas) |
| `PayoffChart` | Implementado | Aplicar cores do DSS (lucro/prejuízo) |
| `MetricCard` | Implementado | Aplicar tipografia tabular, cores consistentes |
| `DataStateView` | Implementado | Manter estados, estilizar com tokens |
| `GlobalAssetSearch` | Implementado | Manter busca, ajustar styling |
| `MetricCard` | Implementado | Consolidar estilos no DSS |
| `OfflineIndicator` | Implementado | Manter, usar cores do DSS |
| `PWAInstallButton` | Implementado | Manter, usar cores do DSS |
| `SyncStatusBar` | Implementado | Manter, usar cores do DSS |
| `ThemeToggle` | Implementado | Substituir pelo componente do DSS |
| `DataModeBanner` | Implementado | Manter, usar cores do DSS |
| `StateDisplay` | Implementado | Manter, usar cores do DSS |
| `DataModeBanner` | Implementado | Manter, ajustar ao DSS |

**Ação**: Criar arquivos de mapeamento `src/styles/dss-tokens.css` e atualizar gradualmente os componentes para usar as variáveis em vez de valores hardcoded em Tailwind/classes CSS.

---

## 7. Diretrizes de Acessibilidade no Design System

### 7.1 Contraste de Cores

- **WCAG AA**: razão mínima 4.5:1 para texto normal, 3:1 para texto grande (18pt+ ou 14pt negrito)
- **WCAG AAA**: razão mínima 7:1 para texto normal, 4.5:1 para texto grande
- Todas as cores do DSS devem ser validadas contra esses requisitos

### 7.2 Tamanho Mínimo de Fonte

- Corpo do texto: mínimo 16px (--text-base)
- Rótulos e captions: mínimo 14px (--text-sm)
- Nunca abaixo de 12px (--text-xs) exceto para metadados

### 7.3 Foco Visível

- Todos os componentes interativos devem ter outline focado
- Cor de foco: `var(--color-primary)` com `outline-offset: 2px`
- Estados :focus visible (não :focus apenas quando mouse está ativo)

### 7.4 Labels e Textos Alternativos

- Todos os inputs têm label associado (visualmente ou via `aria-label`)
- Ícones decorativos têm `aria-hidden="true"`
- Ícones informativos têm texto descritivo ou `aria-label`
- Charts têm descrições textuais para leitores de tela

### 7.5 Keyboard Navigation

- Tab order lógico (header → main content → sidebar/footer)
- `Tab` e `Shift+Tab` navegam entre elementos interativos
- `Enter` e `Space` acionam buttons e inputs
- `Esc` fecha modais, dropdowns, tooltips
- `Ctrl+K/Cmd+K` foca na busca global (atalho existente)

### 7.6 Redução de Movimento

- Respeitar `prefers-reduced-motion` media query
- Animações de tema têm alternativa sem movimento
- Spinners e loaders têm estado estático quando reduzido movimento está ativo

---

## 8. Validação e Testes do Design System

### 8.1 Validação de Cores

- Executar auditoria de contraste automatizada (axe, lighthouse)
- Validar todas as combinações de texto sobre fundo e fundo sobre texto
- Documentar razões de contraste em cada token

### 8.2 Testes Visuais

- Testar em múltiplas resoluções (375px, 768px, 1440px)
- Testar toggle theme claro/escuro
- Testar estados hover, focus, active, disabled em todos componentes
- Testar responsividade do grid e layout

### 8.3 Documentação

- Este documento serve como referência central
- Complementar com exemplos de código em `src/styles/`
- Manter tabela de tokens atualizada quando novas cores/componentes forem adicionados
- Versionamento do Design System (v1.0 para esta auditoria)

---

## 9. Migração Gradual

### 9.1 Fase 1 — Tokens (ETAPA ZERO - Concluída)

- Definir todos os tokens em `docs/missao-p3/05-design-system.md`
- Criar arquivo `src/styles/dss-tokens.css` com variáveis CSS
- Documentar todos os tokens e suas finalidades

### 9.2 Fase 2 — Componentes (P3-D)

- Atualizar `ThemeContext` para usar tokens do DSS
- Substituir cores hardcoded em componentes pelo `var(--token-name)`
- Atualizar tipografia para usar escala do DSS
- Implementar componentes novos usando DSS desde o início

### 9.3 Fase 3 - Consolidamento (P3-F)

- Remover CSS/JS duplicado do design anterior
- Garantir que 100% dos componentes utilizem tokens do DSS
- Auditar e remover estilos não utilizados
- Otimizar performance (menor CSS enviado)

### 9.4 Fase 4 - Publicação (P3-H)

- Documentação final do Design System publicada
- Equipe treinada nos padrões
- Design System tratado como dependência interna

---

## 10. Referências e Inspiração

- **Cockpits financeiros institucionais** — paletas sóbrias, foco em dados
- **Plataformas SaaS premium** — consistência, microinteractions sutis
- **Interfaces modernas de IA** — transparência, explicabilidade visual
- **Tailwind CSS** — já utilizado, agora com tokens definidos formalmente
- **Recharts** — bibliotecas de gráficos financeiros existente

---

## 11. Próximos Passos

1. ✅ **Paleta visual** — definida com 25+ tokens de cor
2. ✅ **Tipografia** — escala completa com números tabulares
3. ✅ **Componentes** — mapa de 15+ componentes com estilos DSS
4. ⏳ **Implementação no código** — Fase 1: criar `src/styles/dss-tokens.css` e atualizar `ThemeContext`
5. ⏳ **Migração de componentes** — Fase 2: atualizar componentes existentes para usar tokens
6. ⏳ **Testes de acessibilidade** — validar contraste e keyboard navigation
7. ⏳ **Integração com navegação** — aplicar design system ao novo layout de navegação (Documento 04)

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*
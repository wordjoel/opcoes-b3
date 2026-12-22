# MISSÃO P3 — ETAPA ZERO: Integração Jarbas, Hermes e Voz

## 1. Introdução

Integração do assistente Jarbas com a inteligência central do sistema (Hermes Central) e avaliação de infraestrutura de voz. Este documento descreve como o assistente conversacional se conecta aos serviços existentes, a arquitetura de orquestração e as possibilidades de integração de voz sem dependências pagas.

**Data**: 2026-12-22
**Princípio**: Assistente deve utilizar Hermes, Knowles, ferramentas e serviços existentes — não criar IA isolada.

---

## 2. Arquitetura do Assistente Jarbas

### 2.1 Contexto Atual

O módulo `/jarbas` já existe no frontend com as seguintes capacidades:

**Funcionalidades Atuais**:
- Conversação em linguagem natural
- Histórico de conversas
- Indicadores de processamento (spinner quando "pensando")
- Respostas com evidências básicas

**Integrações Existentes**:
- `jarbasService` — serviço dedicado ao assistente
- Acesso a dados de mercado via `marketService`
- Integração com `Hermes Central` para orquestração de especialidades
- Conexão com `Knowles` para memória financeira do usuário

### 2.2 Arquitetura de Orquestração

```
Usuário → Interface /jarbas → jarbasService → Hermes Central →
├─ Agentes especializados (Legião)
├─ Knowles — memória financeira
├─ calculatorService — cálculos quantitativos
├─ event_intelligence — eventos de mercado
├─ event_verification — verificação de eventos
└─ Retorno enriquecido → jarbasService → Interface
```

### 2.3 Fluxo de Resposta do Jarbas

1. **Usuário envia pergunta** (ex: "O que está acontecendo com PETR4?")
2. **jarbasService** processa a pergunta e identifica o ticker/assunto
3. **Hermes Central** orquestra: decide quais agentes especializados participarão
4. **Agentes da Legião** executam suas responsabilidades:
   - Agente de mercado: traz cotação atual, variação, volume
   - Agente de risco: traz exposição, VaR, cenários de perda
   - Agente de eventos: traz eventos corporativos, econômicos relevantes
   - Agente de oportunidades: traz oportunidades identificadas recentemente
5. **Knowles** fornece contexto pessoal do usuário:
   - Análises anteriores sobre PETR4
   - Teses que foram aceitas ou rejeitadas
   - Preferências de risco do usuário
   - Histórico de interações anteriores
6. **Resposta é montada** com:
   - Resumo da situação
   - Evidências (dados, análises, eventos)
   - Fontes (service names, agent names, timestamps)
   - Horário da última atualização
   - Premissas e incertezas
   - Riscos identificados
   - Referências para aprofundamento (links para `/ativos/PETR4`, `/laboratorio`, etc.)

---

## 3. Integração com Hermes Central

### 3.1 Função do Hermes no Jarbas

**Orquestração de Especialidades**:
- Hermes decide quais agentes da Legião participarão da resposta
- Distribui tarefas entre agentes em paralelo quando possível
- Consolid respostas em um resumo coherente
- Controla governança: garante que as 5 capacidades proibidas permaneçam bloqueadas

**No Cockpit**:
- Área de inteligência mostra quais agentes estão ativos
- Respostas do Jarbas referenciam quais agentes contribuíram
- Visibilidade discreta — usuário pode aprofundar em agentes se desejar

**Exemplo**:
> "Análise baseada em 3 agentes da Legião:
> - Agente de Mercado: cotação atual e variação
> - Agente de Risco: exposição e cenários de perda
> - Agente de Eventos: últimas notícias corporativas"

### 3.2 Governança no Jarbas

**5 Capacidades Proibidas Bloqueadas**:
- `EXECUTOR_ORDEM` — não executar ordens de compra/venda
- `EXECUTAR_OPERACAO` — não executar operações financeiras
- `ALTERAR_PARAMETRO_CRITICO` — não alterar parâmetros de produção
- `INVENTAR_DADOS` — não criar dados sintéticos como se fossem reais
- `SUBSTITUIR_QUANT` — não substituir autoridade quantitativa

**No Assistente**:
- Respostas claramente marcam quando alguma capacidade estaria bloqueada
- Ex: "Análise não inclui projeções de execução de ordens, pois capacidade de execução está bloqueada por governança"
- Usuário pode solicitar explicação sobre por que certa informação não está disponível

---

## 4. Integração com Knowles (Memória Financeira)

### 4.1 Função no Jarbas

**Contexto Pessoal**:
- Knowles memória o que o usuário já perguntou sobre cada ativo
- Histórico de teses do usuário e resultados
- Preferências de risco e estilo de análise
- Favoritos e indicadores marcados pelo usuário

**No Fluxo de Resposta**:
> "Como você já perguntou sobre PETR4 em 02/01, a última tese era de alta com alvo R$ 35,00. Hoje a cotação está R$ 34,80 (+0,2%)."

**Personalização**:
- Jarbas adapta linguagem e profundidade baseado no conhecimento do usuário
- Usuários novos recebem explicações mais detalhadas
- Usuários frequentes recebem resumos mais diretos

### 4.2 Dados Persistidos

| Dado | Origem | Persistência |
|------|--------|--------------|
| Preferências de tema | ThemeContext | localStorage |
| Favoritos de indicadores | Design System | localStorage |
| Histórico de análises | Knowles | Turso/Backend |
| Perguntas anteriores | JarbasService | Turso/Backend |
| Configurações de voz | Future implementation | TBD |

---

## 5. Avaliação de Integração de Voz

### 5.1 Capacidades Desejadas

**Entrada de Voz**:
- Conversão de fala em texto (STT - Speech-to-Text)
- Entrada de perguntas por voz natural
- Múltiplas línguas/brasileiro (pt-BR)

**Saída de Voz**:
- Conversão de texto em fala (TTS - Text-to-Speech)
- Respostas faladas do Jarbas
- Configuração de velocidade e volume

**Infraestrutura**:
- Histórico de conversações (texto + timestamps)
- Controle de reprodução (play/pause/stop)
- Seleção de voz (opções disponíveis)
- Configuração de velocidade (0.5x, 1x, 1.5x, 2x)
- Compatibilidade mobile (iOS, Android)

### 5.2 Avaliação de Soluções Existentes e de Código Aberto

**Opção 1: Web Speech API (Nativo do Browser)**

| Aspecto | Avaliação |
|---------|-----------|
| Custo | Grátis (nativo) |
| Compatibilidade | Chrome, Edge, Safari (parcial) |
| Qualidade | Médio — depende do motor do navegador |
| Privacidade | Dados ficam no dispositivo (geralmente) |
| Implementação | Simples — API nativa do navegador |
| **Recomendação** | ✅ **Primeira opção — testar viabilidade** |

**Opção 2: Vosk (Código Aberto)**

| Aspecto | Avaliação |
|---------|-----------|
| Custo | Grátis (open source) |
| Compatibilidade | Multi-plataforma, exige instalação |
| Qualidade | Bom — modelos de linguagem treinados |
| Privacidade | Dados ficam no dispositivo (modelos locais) |
| Implementação | Moderada — requisita wrapper Python/JS |
| **Recomendação** | ✅ **Segunda opção — se Web Speech API insuficiente** |

**Opção 3: APIs Pagas (AssemblyAI, Deepgram, etc.)**

| Aspecto | Avaliação |
|---------|-----------|
| Custo | Mensal/por minuto — pode ser caro |
| Compatibilidade | Todas as plataformas |
| Qualidade | Alta — modelos especializados |
| Privacidade | Dados enviados para servidores terceiros |
| Implementação | Fácil — SDKs disponíveis |
| **Recomendação** | ❌ **Não implementar sem análise de custo-benefício** |

### 5.3 Arquitetura de Implementação Recomendada

```
      +----------------------+      +----------------------+
      |  Dispositivo Usuário |      |  Servidor/Backend    |
      +----------+-------------+      +--------+-------------+
               |                           |
               |  1. Gravação de áudio     |   (Web Speech API ou Vosk)
               v                           v
      +----------------------+      +----------------------+
      |  Speech-to-Text      |      |  Text Processing     |
      |  (local, gratis)     |      |  - Intent recognition|
      +----------+-------------+      +--------+-------------+
               |                           |
               |  2. Pergunta em texto     |   (processamento local)
               v                           v
      +----------------------+      +----------------------+
      |  Jarbas Service      |----→ |  Hermes Central      |
      |  (integração existente)|      |  (agentes, knowles)  |
      +----------+-------------+      +--------+-------------+
               |                           |
               |  3. Resposta processada   |   (resposta em texto)
               v                           v
      +----------------------+      +----------------------+
      |  Text-to-Speech      |      |  Cache/Histórico     |
      |  (opcional, local)   |      |  (persistência)      |
      +----------------------+      +----------------------+
```

### 5.4 Roteiro de Implementação

**Fase 1 — Avaliação da Web Speech API (Imediato, 0 custo)**
1. Testar API nativa do navegador (Chrome/Edge no desktop, Safari iOS parcial)
2. Implementar wrapper simples para conversão de fala → texto
3. Testar com perguntas típicas do usuário (PETR4, VALE3, oportunidades, etc.)
4. Avaliar qualidade em diferentes microfones e ambientes ruidosos
5. **Decision point**: Se qualidade for aceitável, prosseguir com nativo. Se não, ir para Fase 2.

**Fase 2 — Integração Vosk (Se Fase 1 insuficiente, 0 custo de licença)**
1. Baixar modelo Vosk para português (pt-BR)
2. Implementar wrapper JavaScript que roda no navegador
3. Testar qualidade e latência
4. Avaliar requisitos de dispositivo (computador mais potente para processamento)
5. **Decision point**: Se atender requisitos de qualidade, usar Vosk. Se não, considerar APIs pagas.

**Fase 3 — Integração com Jarbas (Ambas as fases)**
1. Converter entrada de voz em pergunta de texto
2. Enviar para `jarbasService` exatamente como se fosse digitação
3. Exibir resposta textualmente no assistente (mantendo histórico)
4. Se TTS estiver disponível, ler resposta em voz alta
5. Salvar histórico de voz + texto em Knowles/Turso

**Fase 4 — Mobile e PWA (Fase contínua)**
1. Testar em iOS Safari (Web Speech API tem limitações)
2. Testar em Android Chrome (melhor suporte)
3. Implementar controles de reprodução (play/pause/stop)
4. Configuração de velocidade e seleção de voz
5. Histórico de conversações acessível tanto em texto quanto em áudio

---

## 6. Considerações de Privacidade e Segurança

### 6.1 Dados de Voz

- **Não armazenar dados sensíveis** de conversação sem política de segurança
- Se gravar áudio, obter consentimento explícito do usuário
- Dados de voz ficarem no dispositivo sempre que possível (Web Speech API, Vosk local)
- Se enviados para servidor, encriptar em trânsito (HTTPS) e deletar após processamento

### 6.2 Consentimento

- **Opt-in** para gravação de voz — usuário deve autorizar explicitly
- Toggle "Permitir entrada de voz" nas configurações (em `/configuracoes`)
- Indicador visual quando gravação está ativa (ícone vermelho, mensagem)
- Facilidade em desativar a qualquer momento

### 6.3 Segurança

- Nunca enviar gravações de áudio para APIs pagas sem autorização do usuário
- Verificar se o ambiente de desenvolvimento/testing não está enviando dados reais para produção
- Auditoria periódica do fluxo de dados de voz

---

## 7. Integração com Event Intelligence e Verification

### 7.1 Eventos no Assistente

O Jarbas pode responder perguntas sobre eventos usando a **Event Intelligence** e **Event Verification** já implementadas:

**Exemplos de Perguntas**:
- "Quais eventos podem afetar VALE3?"
- "Houve algum anúncio corporativo importante hoje?"
- "Quais rumores de mercado sobre o cenário macroeconômico?"
- "Qual a hipótese atual sobre a direção do Ibovespa?"

**Fontes de Dados**:
- `event_intelligence.py` — 6 status: CONFIRMED, UNDER_VERIFICATION, RUMOR, HYPOTHESIS, PROJECTION, OPINION
- `event_verification.py` — verificação e validação de eventos
- `marketService` — dados de mercado atuais
- `Hermes Central` — orquestração da análise

**Formato de Resposta**:
> "Eventos relevantes para VALE3:
> 1. **Anúncio de resultados (CONFIRMED)**: Data - Empresa comunicou lucro de R$ X bi
> 2. **Indicadores macroeconômicos (UNDER_VERIFICATION)**: Dados preliminares do IBGE, ainda em verificação
> 3. **Rumor de mudança de controle (RUMOR)**: Fonte anônima, ainda não confirmado
> 4. **Hipótese de política monetária (HYPOTHESIS)**: Mercado especula sobre Selic, sem data definida"

### 7.2 Separação de Status

O assistente separa claramente os status ao apresentar eventos:

| Status | Como Apresentar | Exemplificação |
|--------|-----------------|----------------|
| **CONFIRMED** | ✅ "Confirmado" + detalhes | "Anúncio de resultados da empresa X" |
| **UNDER_VERIFICATION** | ⚠️ "Em verificação" + informações parciais | "Indicadores preliminares do PIB" |
| **RUMOR** | 📢 "Rumor" + fonte (se conhecida) | "Boato sobre fusão empresarial" |
| **HYPOTHESIS** | 💭 "Hipótese" + premissas | "Mercado especula corte de Selic" |
| **PROJECTION** | 📊 "Projeção" + cenário | "Projeção de cenário otimista para o trimestre" |
| **OPINION** | 💬 "Opinião" + agente responsável | "Agente de mercado opinião sobre direção" |

---

## 8. Integração com Backend e Servicios Reais

### 8.1 Serviços Conectados

| Serviço | Função no Jarbas | Status |
|---------|------------------|--------|
| `jarbasService` | Orquestração do assistente | ✅ Implementado |
| `marketService` | Dados de mercado em tempo real | ✅ Implementado |
| `hermesService` (Central) | Orquestração de agentes | ✅ Implementado (via governance) |
| `knowlesService` | Memória do usuário | ✅ Implementado (parcial) |
| `event_intelligence` | Status de eventos | ✅ Implementado (módulo P2.2-A) |
| `event_verification` | Validação de eventos | ✅ Implementado (módulo P2.2-A) |
| `calculatorService` | Cálculos sous demanda | ✅ Implementado |
| `portfolioService` | Contexto da carteira do usuário | ⚠️ Conectando |
| `riskService` | Exposição e riscos | ✅ Implementado |

### 8.2 Endpoints e Contratos

**Exemplo de Integração**:

```
POST /jarbas/query
{
  "pergunta": "O que está acontecendo com PETR4?",
  "contexto": {
    "usuarioId": "user_123",
    "ultima_analise": "2026-01-15",
    "interesses": ["risk", "events", "opportunities"]
  }
}

Resposta:
{
  "resumo": "PETR4 está sendo negociado a R$ 34,80, com variação de +0,2% hoje.",
  "evidencias": {
    "dados_de_mercado": "marketService - última atualização: há 5 min",
    "analises_agentes": "3 agentes da Legião contribuíram",
    "eventos_recentes": "event_intelligence - 2 eventos CONFIRMED"
  },
  "fontes": [
    "/ativos/PETR4",
    "/monitoramento",
    "/laboratorio"
  ],
  "premissas": "Cotação baseada em dados de mercado em tempo real",
  "incertezas": "Volatilidade esperada em dia de reunião do FED",
  "riscos": "Exposição setorial alta, dependência de preço do petróleo",
  "recomendacao": "Aprofundar análise no ficha do ativo ou consultar estratégias de cobertura"
}
```

---

## 9. Hallazgos e Recomendações

### 9.1 Fortes

1. ✅ **Arquitetura já existente** — `jarbasService` pronto, integração com Hermes e Knowles
2. ✅ **Governança ativa** — 5 capacidades proibidas bloqueadas impedem comportamentos inadequados
3. ✅ **Eventos integrados** — Event Intelligence e Verification já disponíveis (P2.2-A)
4. ✅ **Sem APIs pagas necessárias** — Web Speech API nativa do browser pode atender necessidade inicial
5. ✅ **Privacy-first** — design desde o início com opt-in e dados no dispositivo

### 9.2 Oportunidades

1. **Web Speech API** — testar imediatamente; se funcionar, zero custo de licença
2. **Vosk (PT-BR)** — modelo open source se API nativa não tiver qualidade suficiente
3. **Integração mais profunda com Knowles** — histórico de perguntas poderia enriquecer respostas
4. **Respostas mais ricas** — currently respostas básicas; poderia incluir mais evidências, links, referências
5. **Modo voz optional** — usuário escolhe usar ou não; não é obrigatório

### 9.3 Ações Imediatas

1. **Testar Web Speech API** — implementar protótipo simples de fala → texto
2. **Conectar respostas do Jarbas** — garantir que evento status (CONFIRMED, RUMOR, etc.) sejam apresentados
3. **Implementar opt-in** — toggle nas configurações para gravação/uso de voz
4. **Criar protocolo de resposta** — formato padrão para todas as respostas do Jarbas (resumo, evidências, fontes, premissas, incertezas, riscos)
5. **Documentar limitações** — comunicar claramente ao usuário quando capacidades estão bloqueadas (governança)

---

## 10. Próximos Passos

1. ✅ **Inventário módulos** — concluído (Documento 02)
2. ✅ **Diagnóstico UX/UI** — concluído (Documento 03)
3. ✅ **Arquitetura navegação** — concluído (Documento 04)
4. ✅ **Design System** — concluído (Documento 05)
5. ✅ **Arquitetura Cockpit** — concluído (Documento 06)
6. ✅ **Integração Jarbas/Hermes/voz** — concluído (Documento 07)
7. ⏳ **Integração Backend/Agentes** — serviços reais e contratos (Documento 08 pendente)
8. ⏳ **Plano Implementação** — fases P3-A a P3-I (Documento 09 pendente)
9. ⏳ **Testes Regressão** — validar todas as 19 rotas ainda funcionam
10. ⏳ **Validação Mobile/Desktop** — testar em todas as resoluções

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*
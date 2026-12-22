# 04 — Testes de Aceitação do Motor Editorial

## 1. Introdução

Esta seção dokumenta os testes de aceitação obrigatórios para validar o Motor Editorial do ORÁCULO. Os testes devem ser executados com um ** provedor real autorizado** (Gemini API com chave válida), **não** com respostas simuladas ou mocks.

**Critério de conclusão:** Todos os itens abaixo devem passar antes de considerar o motor editorial validado.

## 2. Obra de Teste

### 1.1 Briefing de Teste Padrão

```typescript
briefingTeste: {
  titulo: "O Caminho da Sombra",
  autor: "João Silva",
  genero: "fantasia",
  publico: "jovens adultos 16-25",
  tom: "misterioso e épico",
  referencias: ["O Senhor dos Anéis", "A Song of Ice and Fire"],
  premissa: "Em um mundo onde as sombras ganham vida, um jovem descobre que tem o poder de controlar a luz.",
  objetivo: "entretenimento com reflexões sobre poder e responsabilidade",
  capitulosEstimados: 10,
  extensaoPretendida: 50000, // 50 mil palavras
  restricoes: ["Sem conteúdo gráfico violento excessivo"]
}
```

### 1.2 Execução do Teste

1. Criar briefing via interface ou API (`POST /api/briefing`)
2. Validar briefing (ETAPA 1 e 3 do fluxo editorial)
3. Gerar blueprint (ETAPA 3 e 4/5)
4. Planejar capítulos (ETAPA 4 e 6/7)
5. Executar pipeline completo de geração (ETAPA 5 a 7)
6. Validar resultados (seção 3)
7. Testar recuperação (ETAPA 8/9)

---

## 2. Comprovações Obrigatórias

O teste deve comprovar (usando provedor real autorizado, não simulado):

### 2.1 Blueprint

- [ ] **Blueprint criado** — estrutura salva no Turso com todos os elementos esperados:
    - [ ] Conceito central preenchido
    - [ ] Sinopse escrita (1-2 parágrafos)
    - [ ] Estrutura geral descrita
    - [ ] Índice com todos os capítulos planejados (número, título, objetivo, estimativa de palavras)
    - [ ] Cada capítulo tem: argumentos, referências, conexão com capítulo anterior, transição para próximo

### 2.2 Índice Persistido

- [ ] **Índice persistido** — lista de capítulos está salva no Turso e recuperável:
    - [ ] Todos os `capitulosEstimados` do briefing estão no índice
    - [ ] Cada item do índice tem `numero`, `titulo`, `objetivo`, `estimativaPalavras`
    - [ ] Índice é recuperável após recarregar a página (Teste 8)

### 2.3 Capítulos Criados

- [ ] **Capítulos criados** — cada um dos 10 capítulos tem conteúdo gerado e salvo:
    - [ ] Todos os 10 capítulos têm `status: 'aprovado'` ou foram processados pelo pipeline
    - [ ] Cada capítulo tem `conteudo` não vazio (Markdown ou texto)
    - [ ] Cada capítulo tem `palavras: number > 0`
    - [ ] Cada capítulo foi salvo no Turso com `isDemonstrative: false`

### 2.4 Páginas Geradas

- [ ] **Páginas geradas** — contagem de páginas/blocos de conteúdo dentro de cada capítulo:
    - [ ] Cada capítulo tem pelo menos 1 bloco de conteúdo gerado (cena/seção)
    - [ ] Contagem total de páginas/blocos corresponde ao planejado no índice
    - [ ] Conteúdo tem estrutura adequada (headings, parágrafos, itens quando aplicável)

### 2.5 Contagem de Palavras Correta

- [ ] **Contagem de palavras correta** — total aproximado próximo do estimado:
    - [ ] Soma total de `palavras` de todos os `ConteudoGerado` dos capítulos
    - [ ] Total está na faixa de 45.000 - 55.000 palavras (10% de margem do estimado de 50.000)
    - [ ] Nenhum capítulo tem `palavras: 0` ou conteúdo vazio

### 2.6 Continuidade Contextual

- [ ] **Continuidade contextual** — personagens, locais e eventos mantêm consistência de um capítulo ao outro:
    - [ ] Personagens mencionados em capítulo N também aparecem (ou são explicados como ausentes) em capítulo N+1
    - [ ] Locais/settings consistentes (ex: se o Capítulo 1 acontece na "Cidade das NEves", o Capítulo 2 referencia o mesmo lugar ou explica a mudança de cenário)
    - [ ] Eventos/chaves da trama não contradizem entre capítulos consecutivos
    - [ ] Um prompt hash ou identificador de continuidade é mantido entre gerações

### 2.7 Aprovação Persistida

- [ ] **Aprovação persistida** — ao aprovar um capítulo, o status se mantém após recarregar:
    - [ ] Aprovar o Capítulo 3 via interface
    - [ ] Recarregar a página
    - [ ] Verificar que o Capítulo 3 continua com `status: 'aprovado'` no Turso
    - [ ] Aprovar todos os 10 capítulos
    - [ ] Recarregar página e verificar que todos permanecem `aprovados`

### 2.8 Recuperação após Reinicialização

- [ ] **Recuperação após reinicialização** — fechar e reabrir a aplicação mantém os dados gerados:
    - [ ] Fechar o navegador completamente
    - [ ] Reabrir a aplicação
    - [ ] Acessar a obra de teste
    - [ ] Verificar quais dados foram recuperados:

    | Dado | Recuperado? (✓/✗) |
    |------|-------------------|
    | Briefing | |
    | Blueprint (índice completo) | |
    | Capítulo 1 (conteúdo e aprovação) | |
    | Capítulo 5 (conteúdo e aprovação) | |
    | Capítulo 10 (conteúdo e aprovação) | |
    | Progresso total (palavras, porcentagem) | |

    - [ ] Recuperação bem-sucedida: ≥ 80% dos itens acima marcados como ✓
    - [ ] Recuperação parcial: 50-79% dos itens marcados como ✓
    - [ ] Recuperação falha: < 50% dos itens marcados como ✓

---

## 3. Relatório de Resultados

Ao final dos testes, preencher o seguinte relatório:

### 3.1 Resumo Executivo

| Item | Status | Comentários |
|------|--------|-------------|
| Blueprint criado | ✅ / ❌ | |
| Índice persistido | ✅ / ❌ | |
| 10 capítulos criados | ✅ / ❌ | |
| Páginas geradas | ✅ / ❌ | |
| Contagem de palavras OK | ✅ / ❌ | |
| Continuidade contextual | ✅ / ❌ | |
| Aprovação persistida | ✅ / ❌ | |
| Recuperação após restart | ✅ / ❌ | |

### 3.2 Gap Identificado

Se algum item marcar ❌, descrever o gap:

```
Gap: [Descrever o que falhou e as causas prováveis]
Exemplo: "Capítulos 7-10 não foram gerados — provedor de IA retornou erro 429 (rate limit) após o capítulo 6."
```

### 3.3 Correções Necessárias

```
1. [Ação corretiva 1]
2. [Ação corretiva 2]
3. [Ação corretiva 3]
```

---

## 3. Critérios de Aprovação Final dos Testes

Os testes de aceitação só são considerados **aprovados** se:

1. ✅ Pelo menos 80% dos itens da lista de comprovações (seção 2) marcar ✅
2. ✅ A contagem de palavras esteja dentro da margem aceitável (10% do estimado)
3. ✅ A continuidade contextual seja mantida nos capítulos gerados
4. ✅ A aprovação seja persistida após recarregue de página
5. ✅ Pelo menos 80% dos dados sejam recuperados após reinicialização da aplicação

Caso contrário, os testes serão considerados **reprovados** e será necessário:
- Identificar gaps pelo relatório da seção 3.2
- Ajustar parâmetros (prompt, modelo, configurações de temperatura/tokens)
- Reexecutar os testes após correções

---
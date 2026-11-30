# PWA, Cache Offline, Limitações iOS e Verificação

## 1. Implementação Técnica PWA

- **Plugin**: `vite-plugin-pwa` configurado em `vite.config.ts` com `registerType: 'autoUpdate'` e `devOptions.enabled: true`.
- **Manifest**:
  - `id: '/'`, `start_url: '/'`, `scope: '/'`
  - `name: 'B3 Opções Pro'`, `short_name: 'B3 Opções'` (9 caracteres)
  - `display: 'standalone'`, `theme_color: '#0A0E17'`, `background_color: '#0A0E17'`
  - Ícones separados por propósito: `pwa-192x192.png` (`any`), `pwa-512x512.png` (`any`), `pwa-maskable-512x512.png` (`maskable` com margem segura de 16%), `apple-touch-icon.png` (180x180 PNG) e `icon.svg`.
- **Instalação in-app**: `usePWAInstall.ts` + `PWAInstallButton.tsx` (exibe botão de instalação no Android/Windows Chrome/Edge quando `beforeinstallprompt` é disparado e modal guiado no iOS Safari; oculta automaticamente quando em modo `standalone`).
- **Conectividade e Atualização**: `useOnlineStatus.ts` + `OfflineIndicator.tsx` exibe aviso não intrusivo offline e prompt de atualização quando há nova versão do Service Worker.

## 2. Segurança de Cache Financeiro

- O Workbox realiza precache apenas dos ativos estáticos do aplicativo (`js`, `css`, `html`, `ico`, `png`, `svg`, `woff`, `woff2`).
- Rotas de API (`/api/.*`) estão configuradas como `NetworkOnly`, garantindo que dados financeiros sensíveis nunca fiquem em cache público e que cotações antigas nunca sejam exibidas como tempo real quando offline.

## 3. Limitações Específicas no iOS (Safari / WebKit)

1. O iOS Safari não suporta o evento `beforeinstallprompt`; a instalação exige ação manual do usuário em **Compartilhar > Adicionar à Tela de Início**.
2. Navegadores baseados em WebKit no iOS (incluindo Chrome/Edge no iOS) compartilham o mesmo motor; recomenda-se abrir pelo **Safari** para garantir a opção de tela de início.
3. O Safari pode remover o armazenamento do Service Worker caso o PWA não seja aberto por algumas semanas.
4. Notificações Web Push no iOS exigem iOS 16.4+ e funcionamento apenas após o app estar instalado na Tela de Início com permissão explícita do usuário.

## 4. Versão PWA Enxuta (`/lite`)

Para uso rápido em dispositivos móveis e conexões restritas, o aplicativo disponibiliza uma versão enxuta dedicada na rota `/lite` (acessível pelo menu lateral, por Configurações e pelo atalho do ícone instalado `shortcuts` no Android/Windows):

- Shell mobile próprio e leve, sem dependências de gráficos pesados (curva de payoff em SVG inline com motor Black-Scholes).
- Navegação inferior direta entre 4 abas essenciais: **Resumo**, **Scanner**, **Payoff** e **Alertas**.
- Carregamento sob demanda (`React.lazy`) para os módulos avançados da plataforma completa.

## 5. Checklist de Verificação e Testes Executados

- Compilação TypeScript estrita (`npm run lint` / `tsc --noEmit`).
- Build de produção com geração de manifest e Service Worker (`npm run build` / `vite build`).
- Verificação de todas as 11 rotas da plataforma completa + rota `/lite` da Versão PWA Enxuta.
- Teste matemático dos cálculos Black-Scholes, multi-pernas e exportação CSV UTF-8 BOM.
- Suíte de testes automatizados (`npm test` / `vitest`): 27 testes cobrindo o núcleo numérico
  (`blackScholes`, `optionsMath`, `technicalIndicators`), formatadores PT-BR e um smoke test de
  componente (`MetricCard`). A suíte garante a "verdade numérica" (paridade put-call, gregas,
  break-even e RSI=100 sem perdas) e é executada em ambiente jsdom.

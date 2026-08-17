# El Niño Monitor 🌊🛰️

Um Dashboard Climático Real desenvolvido para analisar os impactos globais do El Niño e sua reverberação em escala local (Bahia, Recôncavo Baiano e Salinas da Margarida).

## 🎯 Objetivo
Prover uma plataforma educacional e de monitoramento séria, onde pesquisadores, alunos e professores podem comparar como a anomalia térmica no Oceano Pacífico altera diretamente os padrões de chuva e temperatura em suas regiões.

## 🚀 Tecnologias e Stack
- **Frontend:** Vite + React + TypeScript
- **Estilização:** Tailwind CSS v4 (Glassmorphism, Dark Mode, Paleta Oceânica)
- **Gráficos:** Recharts (Análise visual de tendências de chuva e temperatura)
- **APIs de Dados Reais:** Open-Meteo (Marine API e Forecast API)

## 📊 Escalas de Monitoramento
O Dashboard opera em 4 quadrantes de "zoom" geográfico:
1. **Global (Oceano Pacífico - Niño 3.4):** Leitura de temperatura da superfície do mar para determinar o status do El Niño.
2. **Estadual (Bahia):** Temperatura e precipitação média atual.
3. **Regional (Recôncavo Baiano):** Gráfico de tendência de temperatura máxima para a semana.
4. **Local (Salinas da Margarida):** Dados atuais de chuva e gráfico de previsão de precipitação acumulada para os próximos 7 dias.

## 🛠️ Como Instalar e Rodar

1. Clone ou baixe o projeto.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Rode localmente:
   ```bash
   npm run dev
   ```

## 📅 Changelog
- **v3.0.0:** Pivotagem completa. Remoção de mecânicas de jogo (Auth, Supabase, XP). Inclusão do **Recharts** e reestruturação do layout para um Dashboard de 4 escalas (Mundo, Bahia, Recôncavo, Salinas).
- **v2.0.0:** Integração de PWA e Supabase (obsoleto na v3).
- **v1.0.0:** Lançamento inicial (App gamificado Offline).

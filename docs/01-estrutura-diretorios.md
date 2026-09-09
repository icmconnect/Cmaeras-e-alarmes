# Estrutura de Diretórios - VSaaS Cam Nuvem

Este projeto é estruturado utilizando Next.js App Router para acomodar tanto o Frontend (SPA React) quanto o Backend (API Routes) em um único Monorepo simplificado.

```text
vsaas-cam-nuvem/
│
├── app/
│   ├── api/
│   │   ├── alarm/
│   │   │   └── control/
│   │   │       └── route.ts         # Endpoint de alarme (CircuitBreaker / Retry / Idempotency)
│   │   └── stream/
│   │       └── hls/
│   │           └── [camId]/
│   │               └── [...path]/
│   │                   └── route.ts # Proxy HLS Reverso para mascarar token do Frontend
│   │
│   ├── globals.css                  # Estilos globais Tailwind
│   ├── layout.tsx                   # Layout principal
│   └── page.tsx                     # Página principal do sistema
│
├── components/
│   ├── RecordingCalendar.tsx        # Seletor de data/hora e chamada ao proxy HLS
│   └── VideoPlayer.tsx              # Player HLS isolado com tratamento de erros (hls.js)
│
├── lib/
│   ├── CircuitBreaker.ts            # Implementação de Circuit Breaker (HALF_OPEN, timeout)
│   ├── hddService.ts                # Cliente nativo fetch isolando lógica e auth do HDDMaster
│   └── resilience.ts                # Utilitário de Exponential Backoff para reconexões seguras
│
├── docs/                            # Guias de documentação da arquitetura e deploy
│   ├── 01-estrutura-diretorios.md
│   └── 02-deploy-hostinger.md
│
├── .env.example                     # Variáveis de ambiente
├── next.config.ts                   # Configurações do framework Next.js
└── package.json                     # Dependências
```

## Responsabilidades por Camada

- **Frontend (components/ & app/page.tsx)**: Consome apenas JSON e URLs de stream proxy locais. Nunca guarda tokens de infraestrutura. Lida com os eventos de UI e a biblioteca de vídeo (hls.js).
- **Backend (app/api/)**: Única camada que conhece o `HDDMASTER_TOKEN`. Recebe o link limpo do frontend e faz o proxy do `.m3u8` mascarando as credenciais. Lida com persistência de retry e Circuit Breaking para APIs externas.
- **Serviços (lib/)**: Isola toda a comunicação, retentativas, abort controllers e resiliência de rede do sistema.

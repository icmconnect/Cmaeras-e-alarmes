# Guia de Deploy com Docker e Docker Compose — Connectid Cam Nuvem

Este documento descreve os passos para build e execução de todos os serviços da plataforma Connectid Cam Nuvem em containers Docker.

---

## 1. Arquitetura dos Containers

| Serviço | Imagem / Build | Porta Interna | Porta Externa | Finalidade |
|---|---|---|---|---|
| **mongodb** | `mongo:6.0` | 27017 | 27017 | Armazenamento de dados, logs e usuários |
| **backend** | `./backend/Dockerfile` | 3000 | 3000 | API Node.js, Circuit Breaker e Proxy HLS |
| **frontend**| `./frontend/Dockerfile`| 80 | 8080 / proxy | Aplicação web SPA / Next.js com Tailwind |
| **nginx**   | `nginx:alpine` | 80, 443 | 80, 443 | Reverse proxy com SSL e roteamento de rotas |

---

## 2. Pré-requisitos no Servidor

- Docker Engine 24+
- Docker Compose v2+
- Portas 80, 443, 3000 abertas no Firewall (UFW / Security Group)

---

## 3. Configuração das Variáveis de Ambiente

Crie o arquivo `.env` na raiz do projeto com as chaves:

```bash
# Banco de dados
MONGO_PASSWORD=sua_senha_segura_aqui

# Integração HDDMaster
HDDMASTER_TOKEN=seu_token_bearer_hddmaster_aqui

# Autenticação
JWT_SECRET=chave_secreta_jwt_longa_e_segura

# Ambiente
NODE_ENV=production
```

---

## 4. Inicialização do Ambiente

Para construir as imagens e iniciar os containers em segundo plano:

```bash
# Construção e subida dos containers
docker compose up -d --build

# Verificar o status dos containers
docker compose ps

# Acompanhar logs em tempo real
docker compose logs -f
```

---

## 5. Execução dos Testes Automatizados

Com os containers em execução, os testes unitários e de integração podem ser disparados:

```bash
# Testes da API (Rotas, Autenticação, Câmeras)
docker compose exec backend npm test backend/tests/api.test.js

# Testes de Integração com HDDMaster (Mocks e Resiliência)
docker compose exec backend npm test backend/tests/integration.test.js
```

---

## 6. Otimizações de Rede e HLS

O proxy reverso do Nginx foi configurado com:
- `proxy_buffering off` para segmentos de vídeo HLS `.ts` e playlists `.m3u8`
- `keepalive_timeout 65` para transmissões contínuas
- Mascaramento e injeção do token `HDDMASTER_TOKEN` estritamente no backend.

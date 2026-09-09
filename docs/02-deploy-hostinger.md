# Guia de Deploy - Hostinger VPS (Ubuntu)

Este guia cobre o processo de implantação do projeto VSaaS Cam Nuvem construído com Next.js em uma VPS Hostinger utilizando PM2 e Nginx.

## 1. Preparando a VPS

Acesse a sua VPS via SSH e atualize os pacotes do sistema:

```bash
ssh root@seu_ip_da_vps

sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx
```

Instale o Node.js (versão 20 LTS recomendada):
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Instale o PM2 globalmente:
```bash
sudo npm install -g pm2
```

## 2. Clonando o Repositório e Construindo o Projeto

Clone o seu código no diretório `/var/www`:

```bash
cd /var/www
git clone https://github.com/seu-usuario/vsaas-cam-nuvem.git
cd vsaas-cam-nuvem
```

Crie o seu ficheiro `.env` e defina as variáveis (incluindo o token):
```bash
cp .env.example .env
nano .env # (Edite e coloque o seu HDDMASTER_TOKEN)
```

Instale as dependências e faça o build do Next.js:
```bash
npm install
npm run build
```

## 3. Configurando o PM2 (Backend Node.js / Next.js)

Inicie o servidor de produção Next.js no PM2:
```bash
pm2 start npm --name "vsaas-cam-nuvem" -- start
```

Configure o PM2 para iniciar automaticamente junto ao sistema:
```bash
pm2 startup
pm2 save
```

## 4. Configurando o Nginx (Proxy Reverso)

Para que o Next.js (rodando por padrão na porta 3000) seja acessível na porta 80, configure o Nginx.

Edite as definições padrão do Nginx:
```bash
sudo nano /etc/nginx/sites-available/vsaas-cam-nuvem
```

Insira a seguinte configuração (substitua `seu_dominio.com` pelo seu domínio ou IP da VPS):

```nginx
server {
    listen 80;
    server_name seu_dominio.com; # Ou IP da Hostinger

    # Proxy reverso para o Node.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Timeout settings para streams longos
        proxy_read_timeout 86400s;
        proxy_send_timeout 86400s;
    }
}
```

Ative a configuração e reinicie o Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/vsaas-cam-nuvem /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Seu sistema Monorepo (Next.js gerindo Frontend e Backend) está agora a correr de forma segura e resiliente na Hostinger.

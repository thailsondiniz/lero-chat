# Lero Chat Messenger

Chat em tempo real no estilo MSN (React, Vite, Tailwind, Socket.IO). A API fica no projeto `lero-chat-api`.

## Recursos

- Sala geral para visitantes e usuários com conta
- Contas: ver quem está online, enviar e aceitar pedidos de contato e conversar 1v1
- Indicador de digitação, som, janela que treme e contador de não lidas

## Rodando

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL se preciso
npm run dev
```

Suba a API antes (veja o README dela).

## Publicação

- No build do frontend, defina `VITE_API_URL` com o endereço da API.
- Na API, defina `CORS_ORIGIN` com o endereço do frontend.

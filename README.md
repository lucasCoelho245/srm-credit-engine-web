# SRM Credit Engine — Web

> Interface Angular para o motor de precificação de recebíveis SRM.

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Azure](https://img.shields.io/badge/Azure-Static%20Web%20Apps-0078D4?logo=microsoftazure&logoColor=white)
![Deploy](https://img.shields.io/badge/deploy-live-brightgreen)

## Demo ao vivo

**[https://mango-hill-003c3da10.7.azurestaticapps.net/operator](https://mango-hill-003c3da10.7.azurestaticapps.net/operator)**

> A demo usa uma Azure Function (Node.js) como backend em memória — mesmas rotas, mesmo formato de dados que o backend Java. Para avaliação da regra de negócio completa (testes, Docker, Swagger), acesse o repositório da API: [srm-credit-engine-api](https://github.com/lucasCoelho245/srm-credit-engine-api).

---

## Telas

| Tela | Rota | Descrição |
|---|---|---|
| **Painel do Operador** | `/operator` | Simula e liquida recebíveis em tempo real |
| **Transações** | `/transactions` | Listagem paginada com filtros e destaque da última liquidação |
| **Câmbio** | `/exchange-rates` | Cadastra e consulta taxas de câmbio BRL/USD |

### Painel do Operador

- Formulário de simulação com preview instantâneo de Valor Presente e Deságio
- Botão **"Preencher demo"** — popula o formulário com dados de exemplo para apresentação rápida
- Suporte a operações **cross-currency**: selecione moeda do título e moeda de pagamento diferentes para acionar o câmbio automaticamente
- Layout responsivo — funciona em desktop e mobile

---

## Stack

| Componente | Tecnologia |
|---|---|
| Framework | Angular 17 |
| Linguagem | TypeScript 5 |
| Estilos | SCSS |
| HTTP | Angular HttpClient + proxy local |
| Build | Angular CLI |
| Deploy | Azure Static Web Apps Free |

---

## Rodando localmente

**Pré-requisitos:** Node.js 18+, npm, e o [backend Java](https://github.com/lucasCoelho245/srm-credit-engine-api) rodando em `http://localhost:8080`

```bash
npm install
npm start
```

Acesse: **http://localhost:4200**

O `proxy.conf.json` redireciona todas as chamadas `/api/v1/*` para o backend local — nenhuma configuração adicional é necessária.

---

## Arquitetura — local vs Azure

```
Local (desenvolvimento):
  [Angular :4200]  →  proxy.conf.json  →  [Spring Boot :8080]  →  [H2 / PostgreSQL]

Azure (demo pública):
  [Angular — CDN Azure]  →  [Azure Function Node.js /api/v1/*]  →  [dados em memória]
```

A Azure Function em `api/src/functions/srm-api.js` implementa exatamente as mesmas rotas que o backend Java — mesmos endpoints, mesmo formato de paginação, mesmos cálculos. Existe para viabilizar uma demo pública gratuita sem custo de App Service Java.

---

## Estrutura do repositório

```
srm-credit-engine-web/
├── src/
│   └── app/
│       ├── core/              → interceptors HTTP, serviços globais
│       └── features/
│           ├── operator-panel/    → tela de simulação e liquidação
│           ├── transactions/      → listagem e filtros
│           └── exchange-rates/    → gestão de câmbio
├── api/
│   └── src/functions/
│       └── srm-api.js         → Azure Function (backend da demo)
├── proxy.conf.json            → redirecionamento /api/v1 → localhost:8080
└── .github/workflows/         → CI/CD Azure Static Web Apps
```

---

## Deploy automático (Azure Static Web Apps)

Cada push para `main` dispara o workflow de CI/CD automaticamente:

```
.github/workflows/azure-static-web-apps-mango-hill-003c3da10.yml
```

Configuração do build:

```yaml
app_location: "/"                                    # raiz do Angular
api_location: "api"                                  # Azure Function
output_location: "dist/srm-credit-engine-frontend/browser"
```

O Azure compila o Angular, publica os estáticos na CDN e registra a Function — sem nenhum passo manual.

---

## Build local

```bash
npm run build
```

Saída: `dist/srm-credit-engine-frontend/browser`

---

## Backend

A regra de negócio completa, os testes, o Docker e o Swagger estão no repositório da API:

👉 **[srm-credit-engine-api](https://github.com/lucasCoelho245/srm-credit-engine-api)**

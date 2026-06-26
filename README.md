# SRM Credit Engine Web

Interface Angular do SRM Credit Engine para simular desagio, liquidar recebiveis, consultar transacoes e manter taxas de cambio.

Demo publicada:

```text
https://mango-hill-003c3da10.7.azurestaticapps.net/operator
```

## Repositorio

Este repositorio contem:

- Frontend Angular 17.
- Azure Function de demo em `api/src/functions/srm-api.js`.
- Workflow de deploy em `.github/workflows/azure-static-web-apps-mango-hill-003c3da10.yml`.

O backend Java principal fica no repositorio separado:

```text
https://github.com/lucasCoelho245/srm-credit-engine-api
```

## Rodando localmente

Requisitos:

- Node.js
- npm
- Backend rodando em `http://localhost:8080`

```bash
npm install
npm start
```

Acesse:

```text
http://localhost:4200
```

Durante o desenvolvimento, o frontend usa `proxy.conf.json` para encaminhar `/api/v1` para o backend local.

## Azure Static Web Apps

O deploy da demo usa Azure Static Web Apps Free.

Configuracao do workflow:

```text
app_location: /
api_location: api
output_location: dist/srm-credit-engine-frontend/browser
```

A Function em `api/` existe para a demo publica. Ela mantem dados em memoria e cobre o fluxo necessario para apresentacao:

- moedas e tipos de recebivel;
- simulacao;
- liquidacao;
- transacoes;
- extrato;
- cadastro simples de cambio.

Para avaliacao tecnica da regra de negocio, use o backend Java do repo `srm-credit-engine-api`.

## Telas

- `Operador`: simulacao em tempo real, botao `Preencher demo` e liquidacao.
- `Transacoes`: listagem paginada com filtros e destaque da ultima liquidacao.
- `Cambio`: cadastro e consulta de taxas BRL/USD.

## Testes

```bash
npm test
```

Com o backend rodando, tambem e possivel validar o caminho feliz integrado:

```bash
npm run test:happy-path
```

Esse fluxo verifica dados iniciais, simulacao sem persistencia, liquidacao, extrato e operacao USD -> BRL.

## Build

```bash
npm run build
```

O build final sai em:

```text
dist/srm-credit-engine-frontend/browser
```

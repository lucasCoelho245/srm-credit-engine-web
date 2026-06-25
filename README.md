# SRM Credit Engine Frontend

Aplicação Angular para simular deságio, liquidar recebíveis, consultar transações e manter taxas de câmbio.

Repositório da interface web do projeto SRM Credit Engine. A API fica separada
em `srm-credit-engine-api`.

## Requisitos

- Node.js
- npm
- Backend rodando em `http://localhost:8080`

## Rodando Localmente

```bash
npm install
npm start
```

Acesse:

```text
http://localhost:4200
```

Durante o desenvolvimento, o frontend usa `proxy.conf.json` para encaminhar `/api/v1` para o backend local.

## Telas

- `Operador`: simulação em tempo real e liquidação de recebíveis.
- `Transações`: listagem paginada com filtros e destaque da última liquidação.
- `Câmbio`: cadastro e consulta de taxas BRL/USD.

## Testes

```bash
npm test
```

Com o backend rodando, também é possível validar o caminho feliz integrado:

```bash
npm run test:happy-path
```

Esse fluxo verifica dados iniciais, simulação sem persistência, liquidação, extrato e operação USD -> BRL.

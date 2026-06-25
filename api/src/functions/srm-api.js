const { app } = require('@azure/functions');
const crypto = require('node:crypto');

const currencies = [
  { id: 'a0000000-0000-0000-0000-000000000001', code: 'BRL', name: 'Real Brasileiro', symbol: 'R$' },
  { id: 'a0000000-0000-0000-0000-000000000002', code: 'USD', name: 'Dólar Americano', symbol: 'US$' }
];

const productTypes = [
  { id: 'b0000000-0000-0000-0000-000000000001', name: 'Duplicata Mercantil', spreadMonthly: 0.015 },
  { id: 'b0000000-0000-0000-0000-000000000002', name: 'Cheque Pré-datado', spreadMonthly: 0.025 }
];

let exchangeRates = [
  {
    id: crypto.randomUUID(),
    fromCurrencyCode: 'USD',
    toCurrencyCode: 'BRL',
    rate: 5.410000,
    effectiveDate: '2026-01-01'
  },
  {
    id: crypto.randomUUID(),
    fromCurrencyCode: 'BRL',
    toCurrencyCode: 'USD',
    rate: 0.184843,
    effectiveDate: '2026-01-01'
  }
];

let transactions = [];

function json(status, body) {
  return {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
    jsonBody: body
  };
}

function page(content, pageNumber, pageSize) {
  return {
    content,
    totalElements: content.length,
    totalPages: Math.max(1, Math.ceil(content.length / pageSize)),
    size: pageSize,
    number: pageNumber
  };
}

function round(value, scale) {
  const factor = 10 ** scale;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function findCurrency(id) {
  const currency = currencies.find(item => item.id === id || item.code === id);
  if (!currency) throw new Error(`Moeda não encontrada: ${id}`);
  return currency;
}

function findProductType(id) {
  const productType = productTypes.find(item => item.id === id);
  if (!productType) throw new Error(`Tipo de produto não encontrado: ${id}`);
  return productType;
}

function latestRate(fromCode, toCode) {
  const rate = exchangeRates
    .filter(item => item.fromCurrencyCode === fromCode && item.toCurrencyCode === toCode)
    .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))[0];
  if (!rate) throw new Error(`Taxa de câmbio não encontrada para ${fromCode}->${toCode}`);
  return rate;
}

function calculate(payload) {
  const productType = findProductType(payload.productTypeId);
  const titleCurrency = findCurrency(payload.titleCurrencyId);
  const paymentCurrency = findCurrency(payload.paymentCurrencyId);

  const faceValue = Number(payload.faceValue);
  const baseRate = Number(payload.baseRate);
  const termMonths = Number(payload.termMonths);

  if (!Number.isFinite(faceValue) || faceValue <= 0) throw new Error('Valor de face deve ser maior que zero');
  if (!Number.isFinite(baseRate) || baseRate < 0 || baseRate > 9.9999) throw new Error('Taxa base inválida');
  if (!Number.isFinite(termMonths) || termMonths <= 0) throw new Error('Prazo deve ser maior que zero');

  const totalRate = baseRate + productType.spreadMonthly;
  const presentValue = round(faceValue / ((1 + totalRate) ** termMonths), 4);
  const discount = round(faceValue - presentValue, 4);
  const discountPercent = round((discount / faceValue) * 100, 2);

  let exchangeRateUsed = null;
  let presentValuePaymentCurrency = null;
  if (titleCurrency.code !== paymentCurrency.code) {
    const rate = latestRate(titleCurrency.code, paymentCurrency.code);
    exchangeRateUsed = round(rate.rate, 6);
    presentValuePaymentCurrency = round(presentValue * exchangeRateUsed, 4);
  }

  return {
    faceValue: round(faceValue, 4),
    presentValue,
    discount,
    discountPercent,
    presentValuePaymentCurrency,
    exchangeRateUsed,
    titleCurrencyCode: titleCurrency.code,
    paymentCurrencyCode: paymentCurrency.code,
    productTypeName: productType.name
  };
}

async function handle(request) {
  const path = (request.params.path || '').replace(/^\/+|\/+$/g, '');
  const method = request.method.toUpperCase();
  const url = new URL(request.url);

  try {
    if (method === 'GET' && path === 'v1/currencies') {
      return json(200, currencies);
    }

    if (method === 'GET' && path === 'v1/product-types') {
      return json(200, productTypes);
    }

    if (method === 'GET' && path === 'v1/exchange-rates') {
      return json(200, exchangeRates);
    }

    if (method === 'POST' && path === 'v1/exchange-rates') {
      const body = await request.json();
      if (body.fromCurrencyCode === body.toCurrencyCode) {
        return json(400, { message: 'Moeda origem e destino não podem ser iguais' });
      }

      const existing = exchangeRates.find(item =>
        item.fromCurrencyCode === body.fromCurrencyCode &&
        item.toCurrencyCode === body.toCurrencyCode &&
        item.effectiveDate === body.effectiveDate
      );

      if (existing) {
        existing.rate = round(Number(body.rate), 6);
        return json(200, existing);
      }

      const created = {
        id: crypto.randomUUID(),
        fromCurrencyCode: body.fromCurrencyCode,
        toCurrencyCode: body.toCurrencyCode,
        rate: round(Number(body.rate), 6),
        effectiveDate: body.effectiveDate
      };
      exchangeRates.push(created);
      return json(201, created);
    }

    if (method === 'POST' && path === 'v1/receivables/simulate') {
      return json(200, calculate(await request.json()));
    }

    if (method === 'POST' && path === 'v1/receivables/liquidate') {
      const body = await request.json();
      const result = calculate(body);
      const transaction = {
        id: crypto.randomUUID(),
        cedente: body.cedente,
        faceValue: result.faceValue,
        presentValue: result.presentValue,
        discount: result.discount,
        baseRate: Number(body.baseRate),
        termMonths: Number(body.termMonths),
        productTypeName: result.productTypeName,
        titleCurrencyCode: result.titleCurrencyCode,
        paymentCurrencyCode: result.paymentCurrencyCode,
        exchangeRateUsed: result.exchangeRateUsed,
        dueDate: body.dueDate,
        liquidatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      transactions.unshift(transaction);
      return json(201, transaction);
    }

    if (method === 'GET' && path === 'v1/transactions') {
      const size = Number(url.searchParams.get('size') || 20);
      const pageNumber = Number(url.searchParams.get('page') || 0);
      const start = pageNumber * size;
      return json(200, page(transactions.slice(start, start + size), pageNumber, size));
    }

    if (method === 'GET' && path === 'v1/reports/extract') {
      const size = Number(url.searchParams.get('size') || 20);
      const pageNumber = Number(url.searchParams.get('page') || 0);
      const cedente = (url.searchParams.get('cedente') || '').toLowerCase();
      const paymentCurrencyCode = url.searchParams.get('paymentCurrencyCode') || '';
      const filtered = transactions.filter(item => {
        const byCedente = !cedente || item.cedente.toLowerCase().includes(cedente);
        const byCurrency = !paymentCurrencyCode || item.paymentCurrencyCode === paymentCurrencyCode;
        return byCedente && byCurrency;
      });
      const start = pageNumber * size;
      return json(200, page(filtered.slice(start, start + size), pageNumber, size));
    }

    return json(404, { message: `Rota não encontrada: ${method} /api/${path}` });
  } catch (error) {
    return json(400, { message: error.message || 'Erro interno' });
  }
}

app.http('srmApi', {
  methods: ['GET', 'POST', 'OPTIONS'],
  authLevel: 'anonymous',
  route: '{*path}',
  handler: handle
});

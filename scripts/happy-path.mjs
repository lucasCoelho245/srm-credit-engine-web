const API_URL = process.env.SRM_API_URL ?? 'http://localhost:8080/api/v1';
const HEALTH_URL = API_URL.replace('/api/v1', '/actuator/health');

// Smoke test de apresentação: valida pela API o mesmo caminho feliz que a gente mostraria na tela.
const IDS = {
  brl: 'a0000000-0000-0000-0000-000000000001',
  usd: 'a0000000-0000-0000-0000-000000000002',
  duplicata: 'b0000000-0000-0000-0000-000000000001'
};

const money = value => Number(value).toFixed(4);
const rate = value => Number(value).toFixed(6);

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
    ...options
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(`${response.status} ${url}: ${body?.message ?? text}`);
  }

  return body;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function futureDate(monthsAhead = 3) {
  const date = new Date();
  date.setMonth(date.getMonth() + monthsAhead);
  return date.toISOString().slice(0, 10);
}

async function main() {
  console.log('1. Healthcheck');
  const health = await request(HEALTH_URL);
  assert(health.status === 'UP', 'Backend deve estar UP');

  console.log('2. Dados iniciais');
  const [currencies, productTypes] = await Promise.all([
    request('/currencies'),
    request('/product-types')
  ]);
  assert(currencies.some(currency => currency.code === 'BRL'), 'BRL deve estar cadastrado');
  assert(currencies.some(currency => currency.code === 'USD'), 'USD deve estar cadastrado');
  assert(productTypes.some(type => type.name === 'Duplicata Mercantil'), 'Duplicata deve estar cadastrada');

  console.log('3. Simulação sem persistir');
  const before = await request('/transactions?size=1');
  const simulatePayload = {
    cedente: 'Happy Path Automatizado',
    faceValue: 10000,
    baseRate: 0.01,
    termMonths: 3,
    productTypeId: IDS.duplicata,
    titleCurrencyId: IDS.brl,
    paymentCurrencyId: IDS.brl
  };
  const simulation = await request('/receivables/simulate', {
    method: 'POST',
    body: JSON.stringify(simulatePayload)
  });
  const afterSimulation = await request('/transactions?size=1');
  assert(money(simulation.presentValue) === '9285.9941', 'VP da simulação deve bater com o README');
  assert(money(simulation.discount) === '714.0059', 'Deságio da simulação deve bater com o README');
  assert(before.totalElements === afterSimulation.totalElements, 'Simulação não deve persistir transação');

  console.log('4. Liquidação e extrato');
  const cedente = `Happy Path Automatizado ${Date.now()}`;
  const liquidation = await request('/receivables/liquidate', {
    method: 'POST',
    body: JSON.stringify({ ...simulatePayload, cedente, dueDate: futureDate() })
  });
  assert(liquidation.cedente === cedente, 'Liquidação deve retornar o cedente salvo');
  assert(money(liquidation.presentValue) === '9285.9941', 'VP liquidado deve bater com a simulação');

  const extract = await request(`/reports/extract?cedente=${encodeURIComponent(cedente)}&size=5`);
  assert(extract.totalElements === 1, 'Extrato deve encontrar a transação liquidada');
  assert(extract.content[0].cedente === cedente, 'Extrato deve retornar a transação correta');

  console.log('5. Cross-currency USD -> BRL');
  const crossSimulation = await request('/receivables/simulate', {
    method: 'POST',
    body: JSON.stringify({
      cedente: 'Happy Path USD',
      faceValue: 1000,
      baseRate: 0.01,
      termMonths: 3,
      productTypeId: IDS.duplicata,
      titleCurrencyId: IDS.usd,
      paymentCurrencyId: IDS.brl
    })
  });
  assert(crossSimulation.titleCurrencyCode === 'USD', 'Moeda do título deve ser USD');
  assert(crossSimulation.paymentCurrencyCode === 'BRL', 'Moeda de pagamento deve ser BRL');
  assert(rate(crossSimulation.exchangeRateUsed) === '5.410000', 'Taxa USD->BRL esperada deve ser usada');
  assert(money(crossSimulation.presentValuePaymentCurrency) === '5023.7228', 'VP convertido deve ser calculado');

  console.log('Caminho feliz validado com sucesso.');
}

main().catch(error => {
  console.error(`Falha no caminho feliz: ${error.message}`);
  process.exit(1);
});

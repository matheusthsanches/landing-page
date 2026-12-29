const test = require('node:test');
const assert = require('node:assert/strict');
const regras = require('../js/regras.js');

const revisao = { id: 'revisao', nome: 'Revisão geral', preco: 18000, dias: 3, inclui: ['freio', 'cambio'] };
const freio = { id: 'freio', nome: 'Regulagem de freios', preco: 4500, dias: 1, inclui: [] };
const pneu = { id: 'pneu', nome: 'Troca de pneu', preco: 3000, dias: 1, inclui: [] };
const semana = { abre: 8, fecha: 18 };
const horarios = { 1: semana, 2: semana, 3: semana, 4: semana, 5: semana, 6: { abre: 8, fecha: 12 } };
// 2030-01-02 é uma quarta-feira.
const quarta10h = { data: '2030-01-02', dia: 3, minutos: 600 };

test('formata centavos em reais', () => {
  assert.equal(regras.formatarReais(0), 'R$ 0,00');
  assert.equal(regras.formatarReais(5), 'R$ 0,05');
  assert.equal(regras.formatarReais(123456789), 'R$ 1.234.567,89');
});

test('soma os serviços e usa o prazo do mais demorado', () => {
  const { total, dias } = regras.calcularOrcamento([revisao, pneu]);
  assert.equal(total, 21000);
  assert.equal(dias, 3);
});

test('não cobra de novo o serviço que a revisão já inclui', () => {
  const { itens, total } = regras.calcularOrcamento([revisao, freio]);
  assert.equal(total, 18000);
  assert.deepEqual(itens.map((item) => item.incluso), [false, true]);
});

test('aplica o acréscimo da bicicleta elétrica', () => {
  assert.equal(regras.calcularOrcamento([freio, pneu], 20).total, 9000);
});

test('arredonda o acréscimo para centavos inteiros', () => {
  assert.equal(regras.calcularOrcamento([{ ...pneu, preco: 3333 }], 20).total, 4000);
});

test('orçamento sem serviços é zero', () => {
  assert.deepEqual(regras.calcularOrcamento([]), { itens: [], total: 0, dias: 0 });
});

test('converte o horário para São Paulo, inclusive na virada do dia', () => {
  // 01:30 de quinta em UTC ainda é 22:30 de quarta em São Paulo.
  assert.deepEqual(regras.agoraNaOficina(new Date('2030-01-03T01:30:00Z')), { data: '2030-01-02', dia: 3, minutos: 1350 });
});

test('informa se a oficina está aberta', () => {
  const situacao = (dia, hora) => regras.situacaoDaOficina(horarios, { dia, minutos: hora * 60 });
  assert.equal(situacao(3, 8), 'Aberta agora, até as 18h');
  assert.equal(situacao(3, 7), 'Fechada agora. Abre hoje às 8h');
  assert.equal(situacao(3, 18), 'Fechada agora. Abre amanhã às 8h');
  assert.equal(situacao(6, 12), 'Fechada agora. Abre segunda às 8h');
  assert.equal(situacao(0, 10), 'Fechada agora. Abre amanhã às 8h');
  assert.equal(regras.situacaoDaOficina({}, quarta10h), 'Fechada');
});

test('aceita um pedido válido, inclusive para hoje', () => {
  assert.deepEqual(regras.validarPedido({ servicos: [freio], nome: 'Ana', data: '2030-01-02' }, quarta10h, horarios), {});
});

test('aponta todos os campos vazios de uma vez', () => {
  const erros = regras.validarPedido({ servicos: [], nome: '  ', data: '' }, quarta10h, horarios);
  assert.deepEqual(Object.keys(erros), ['servicos', 'nome', 'data']);
});

test('recusa datas impossíveis, passadas, em dia fechado ou depois do expediente', () => {
  const erro = (data, agora = quarta10h) => regras.validarPedido({ servicos: [freio], nome: 'Ana', data }, agora, horarios).data;
  assert.equal(erro('2030-02-30'), 'Escolha uma data válida.');
  assert.equal(erro('2030-01-01'), 'Essa data já passou.');
  assert.equal(erro('2030-01-06'), 'A oficina não abre de domingo. Escolha outro dia.');
  assert.equal(erro('2030-01-02', { ...quarta10h, minutos: 1080 }), 'A oficina já fechou hoje. Escolha outro dia.');
});

test('monta a mensagem com itens, total e prazo', () => {
  const mensagem = regras.montarMensagem({ nome: ' Ana ', data: '2030-01-02', tipo: 'comum' }, regras.calcularOrcamento([revisao, freio]));
  assert.equal(mensagem, [
    'Olá! Meu nome é Ana.',
    'Quero levar minha bicicleta (comum) no dia 02/01/2030.',
    '',
    '- Revisão geral: R$ 180,00',
    '- Regulagem de freios: incluso',
    '',
    'Total da mão de obra: R$ 180,00',
    'Prazo estimado: 3 dias úteis',
  ].join('\n'));
});

// Regras de negócio, sem acesso à página. Por isso podem ser testadas no Node.
// Valores em dinheiro ficam em centavos (inteiros) para não acumular erro de arredondamento.

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function formatarReais(centavos) {
  const [inteiro, decimal] = (centavos / 100).toFixed(2).split('.');
  return `R$ ${inteiro.replace(/\B(?=(\d{3})+$)/g, '.')},${decimal}`;
}

// Soma os serviços marcados. Se um deles já inclui outro, o incluído sai de graça.
// O prazo é o do serviço mais demorado, porque são feitos na mesma visita.
function calcularOrcamento(servicos, acrescimoPercentual = 0) {
  const inclusos = servicos.flatMap((servico) => servico.inclui);
  const itens = servicos.map((servico) => {
    const incluso = inclusos.includes(servico.id);
    const valor = incluso ? 0 : Math.round(servico.preco * (100 + acrescimoPercentual) / 100);
    return { nome: servico.nome, incluso, valor };
  });
  return {
    itens,
    total: itens.reduce((soma, item) => soma + item.valor, 0),
    dias: Math.max(0, ...servicos.map((servico) => servico.dias)),
  };
}

// Data, dia da semana e minutos no fuso de São Paulo, onde quer que o visitante esteja.
function agoraNaOficina(instante = new Date()) {
  const partes = {};
  const formato = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  });
  for (const { type, value } of formato.formatToParts(instante)) partes[type] = value;
  const data = `${partes.year}-${partes.month}-${partes.day}`;
  return { data, dia: diaDaSemana(data), minutos: Number(partes.hour) * 60 + Number(partes.minute) };
}

// Usa UTC nos dois lados para o fuso do visitante não mudar o dia.
// Devolve null se o texto não for uma data que existe.
function diaDaSemana(data) {
  const instante = new Date(`${data}T00:00:00Z`);
  if (Number.isNaN(instante.getTime()) || instante.toISOString().slice(0, 10) !== data) return null;
  return instante.getUTCDay();
}

// horarios: objeto { dia: { abre, fecha } }, em horas. Dia ausente = fechado.
function situacaoDaOficina(horarios, { dia, minutos }) {
  const hoje = horarios[dia];
  if (hoje && minutos >= hoje.abre * 60 && minutos < hoje.fecha * 60) return `Aberta agora, até as ${hoje.fecha}h`;
  if (hoje && minutos < hoje.abre * 60) return `Fechada agora. Abre hoje às ${hoje.abre}h`;
  for (let passo = 1; passo <= 7; passo++) {
    const proximo = (dia + passo) % 7;
    if (horarios[proximo]) {
      const quando = passo === 1 ? 'amanhã' : DIAS[proximo];
      return `Fechada agora. Abre ${quando} às ${horarios[proximo].abre}h`;
    }
  }
  return 'Fechada';
}

// Devolve um objeto com uma mensagem por campo inválido. Objeto vazio = tudo certo.
function validarPedido({ servicos, nome, data }, agora, horarios) {
  const erros = {};
  if (servicos.length === 0) erros.servicos = 'Marque pelo menos um serviço.';
  if (nome.trim().length < 2) erros.nome = 'Escreva seu nome.';

  const dia = diaDaSemana(data);
  if (dia === null) erros.data = 'Escolha uma data válida.';
  else if (data < agora.data) erros.data = 'Essa data já passou.';
  else if (!horarios[dia]) erros.data = `A oficina não abre de ${DIAS[dia]}. Escolha outro dia.`;
  else if (data === agora.data && agora.minutos >= horarios[dia].fecha * 60) erros.data = 'A oficina já fechou hoje. Escolha outro dia.';
  return erros;
}

function montarMensagem({ nome, data, tipo }, orcamento) {
  const itens = orcamento.itens.map((item) => `- ${item.nome}: ${item.incluso ? 'incluso' : formatarReais(item.valor)}`);
  return [
    `Olá! Meu nome é ${nome.trim()}.`,
    `Quero levar minha bicicleta (${tipo}) no dia ${data.split('-').reverse().join('/')}.`,
    '',
    ...itens,
    '',
    `Total da mão de obra: ${formatarReais(orcamento.total)}`,
    `Prazo estimado: ${textoDoPrazo(orcamento.dias)}`,
  ].join('\n');
}

function textoDoPrazo(dias) {
  return dias === 1 ? '1 dia útil' : `${dias} dias úteis`;
}

// No navegador as funções acima já são globais. No Node, são exportadas para os testes.
if (typeof module !== 'undefined') {
  module.exports = { formatarReais, calcularOrcamento, agoraNaOficina, diaDaSemana, situacaoDaOficina, validarPedido, montarMensagem, textoDoPrazo };
}

// Liga a página às regras de regras.js: lê o HTML, chama as funções e mostra o resultado.

const porId = (id) => document.getElementById(id);
const formulario = porId('formulario');
const horarios = lerHorarios();

function lerHorarios() {
  const resultado = {};
  for (const linha of document.querySelectorAll('#tabela-horarios tr[data-abre]')) {
    resultado[linha.dataset.dia] = { abre: Number(linha.dataset.abre), fecha: Number(linha.dataset.fecha) };
  }
  return resultado;
}

function lerPedido() {
  const marcados = [...formulario.querySelectorAll('[name=servico]:checked')];
  const opcao = porId('tipo').selectedOptions[0];
  return {
    servicos: marcados.map((campo) => ({
      id: campo.value,
      nome: campo.dataset.nome,
      preco: Number(campo.dataset.preco),
      dias: Number(campo.dataset.dias),
      inclui: (campo.dataset.inclui || '').split(' ').filter(Boolean),
    })),
    tipo: opcao.value === 'eletrica' ? 'elétrica' : 'comum',
    acrescimo: Number(opcao.dataset.acrescimo),
    nome: porId('nome').value,
    data: porId('data').value,
  };
}

function mostrarOrcamento() {
  const pedido = lerPedido();
  const orcamento = calcularOrcamento(pedido.servicos, pedido.acrescimo);
  porId('itens').replaceChildren(...orcamento.itens.map((item) => {
    const linha = document.createElement('li');
    const nome = document.createElement('span');
    const valor = document.createElement('span');
    nome.textContent = item.nome;
    valor.textContent = item.incluso ? 'incluso' : formatarReais(item.valor);
    linha.append(nome, valor);
    return linha;
  }));
  porId('total').textContent = formatarReais(orcamento.total);
  porId('prazo').textContent = orcamento.itens.length
    ? `Prazo estimado: ${textoDoPrazo(orcamento.dias)}`
    : 'Marque um serviço para ver o total.';
}

function mostrarErros(erros) {
  porId('erro-servicos').textContent = erros.servicos || '';
  for (const campo of ['nome', 'data']) {
    porId(`erro-${campo}`).textContent = erros[campo] || '';
    porId(campo).setAttribute('aria-invalid', String(Boolean(erros[campo])));
  }
}

function focarPrimeiroErro(erros) {
  if (erros.servicos) porId('s-revisao').focus();
  else if (erros.nome) porId('nome').focus();
  else if (erros.data) porId('data').focus();
}

function aoMudarPedido() {
  mostrarOrcamento();
  // A mensagem gerada deixa de valer quando o pedido muda.
  porId('resultado').hidden = true;
  atualizarErrosVisiveis();
}

// Depois de um envio recusado, tira cada erro assim que o campo é corrigido.
// Só mexe nos erros que já estão na tela, para não reclamar de campo que a pessoa ainda não preencheu.
function atualizarErrosVisiveis() {
  const erros = validarPedido(lerPedido(), agoraNaOficina(), horarios);
  for (const campo of ['servicos', 'nome', 'data']) {
    if (porId(`erro-${campo}`).textContent === '') delete erros[campo];
  }
  mostrarErros(erros);
}

formulario.addEventListener('input', aoMudarPedido);

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const pedido = lerPedido();
  const erros = validarPedido(pedido, agoraNaOficina(), horarios);
  mostrarErros(erros);
  focarPrimeiroErro(erros);
  porId('resultado').hidden = true;
  if (Object.keys(erros).length > 0) return;

  porId('mensagem').value = montarMensagem(pedido, calcularOrcamento(pedido.servicos, pedido.acrescimo));
  porId('aviso-copia').textContent = '';
  porId('resultado').hidden = false;
  porId('mensagem').focus();
});

porId('copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(porId('mensagem').value);
    porId('aviso-copia').textContent = 'Mensagem copiada.';
  } catch {
    // Alguns navegadores bloqueiam a cópia automática.
    porId('mensagem').select();
    porId('aviso-copia').textContent = 'Não deu para copiar sozinho. O texto está selecionado: use Ctrl+C ou a opção Copiar.';
  }
});

// As etiquetas da bicicleta já são links para o serviço. Aqui elas também o marcam.
for (const etiqueta of document.querySelectorAll('.peca')) {
  etiqueta.addEventListener('click', () => {
    porId(`s-${etiqueta.dataset.servico}`).checked = true;
    aoMudarPedido(); // marcar pelo código não dispara o evento input
  });
}

// Sem JavaScript o total e o botão não funcionariam, então só aparecem aqui.
porId('valores').hidden = false;
porId('gerar').hidden = false;

const agora = agoraNaOficina();
porId('data').min = agora.data;
porId('situacao').textContent = situacaoDaOficina(horarios, agora);
porId('situacao').hidden = false;
document.querySelector(`#tabela-horarios [data-dia="${agora.dia}"]`).classList.add('hoje');
mostrarOrcamento(); // o navegador pode ter restaurado campos marcados

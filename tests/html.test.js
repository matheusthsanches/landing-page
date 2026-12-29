// Confere no próprio index.html o que é fácil quebrar ao editar textos e preços.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { formatarReais } = require('../js/regras.js');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((achado) => achado[1]);
const enderecos = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((achado) => achado[1]);

test('não há ids repetidos', () => {
  assert.deepEqual(ids.filter((id, posicao) => ids.indexOf(id) !== posicao), []);
});

test('links internos apontam para ids que existem', () => {
  const internos = enderecos.filter((endereco) => endereco.startsWith('#'));
  assert.ok(internos.length > 0);
  for (const endereco of internos) assert.ok(ids.includes(endereco.slice(1)), endereco);
});

test('arquivos usados existem e têm caminho relativo', () => {
  const arquivos = enderecos.filter((endereco) => !endereco.startsWith('#') && !endereco.startsWith('https://'));
  assert.ok(arquivos.length > 0);
  for (const arquivo of arquivos) {
    assert.ok(!arquivo.startsWith('/'), `${arquivo} quebraria no GitHub Pages`);
    assert.ok(fs.existsSync(path.join(raiz, arquivo)), arquivo);
  }
});

test('o preço escrito é igual ao preço usado no cálculo', () => {
  const servicos = [...html.matchAll(/data-preco="(\d+)"[\s\S]*?<b>(.*?)<\/b>/g)];
  assert.equal(servicos.length, 6);
  for (const [, centavos, texto] of servicos) assert.equal(texto, formatarReais(Number(centavos)));
});

test('o horário escrito é igual ao horário usado no cálculo', () => {
  const linhas = [...html.matchAll(/data-abre="(\d+)" data-fecha="(\d+)".*?<td>(.*?)<\/td>/g)];
  assert.equal(linhas.length, 6);
  for (const [, abre, fecha, texto] of linhas) assert.equal(texto, `${abre}h às ${fecha}h`);
});

test('a revisão inclui os serviços que o texto promete', () => {
  const [, inclusos, texto] = html.match(/data-inclui="([^"]+)"[\s\S]*?<span>(.*?)<\/span>/);
  assert.match(texto, /Já inclui freios e câmbio/);
  assert.deepEqual(inclusos.split(' '), ['freio', 'cambio']);
  for (const id of inclusos.split(' ')) assert.ok(html.includes(`value="${id}"`), id);
});

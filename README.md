# Pedal Torto: landing page de uma oficina de bicicletas

**Português** | [English](README.en.md)

Landing page responsiva, com orçamento calculado na hora, feita com HTML, CSS e JavaScript puros. Não tem build nem biblioteca: é só publicar no GitHub Pages.

> **A oficina é fictícia.** Nome, preços, endereço e horários foram inventados para este projeto de portfólio.

![Topo da página no computador](prints/abertura.png)

| Orçamento preenchido | No celular |
|---|---|
| ![Orçamento com três serviços e a mensagem gerada](prints/orcamento.png) | ![Topo da página no celular](prints/celular.png) |

## O que a página faz

- **Calcula o orçamento** conforme os serviços marcados. A revisão geral já inclui freios e câmbio, então eles não são cobrados de novo. Bicicleta elétrica tem acréscimo de 20%.
- **Marca serviços pelo desenho**: clicar em "Câmbio", "Freios" ou "Pneus" na bicicleta seleciona o serviço.
- **Valida o pedido**: exige um serviço e um nome, e recusa datas passadas ou em dia fechado.
- **Gera uma mensagem para copiar.** Nada é enviado nem guardado, e a página avisa isso.
- **Mostra se a oficina está aberta agora**, no fuso de São Paulo.

## Como abrir

Baixe o projeto (**Code > Download ZIP**), extraia e abra o `index.html` com dois cliques.

## Como publicar no GitHub Pages

1. Crie um repositório público no GitHub.
2. Em **Add file > Upload files**, arraste todo o conteúdo desta pasta, inclusive as subpastas, e confirme em **Commit changes**. O `index.html` precisa ficar na raiz.
3. Em **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`, e salve.
4. Depois de alguns minutos, o endereço aparece nessa mesma tela.

## Como testar

Com o [Node.js](https://nodejs.org) 20 ou mais novo, dentro da pasta:

```
node --test
```

Não precisa instalar nada antes. São 18 testes: os de `regras.test.js` cobrem cálculo, validação e horários; os de `html.test.js` conferem links internos, caminhos dos arquivos, os serviços inclusos na revisão e se os preços e horários escritos são os mesmos usados no cálculo.

## Estrutura

```
index.html             conteúdo, preços e horários
css/estilo.css         visual e adaptação ao celular
js/regras.js           cálculo e validação, sem acesso à página
js/pagina.js           lê o formulário e mostra os resultados
tests/                 testes automatizados
fonts/                 fonte Overpass e a licença dela (SIL OFL 1.1)
img/                   ícone
prints/                imagens deste README
```

## Decisões

- **Regras separadas da página.** `regras.js` não toca no HTML, por isso pode ser testado no Node sem navegador.
- **Preços e horários só no HTML.** O JavaScript lê os atributos `data-*`, então não há uma segunda tabela para manter. Um teste avisa se o texto e o atributo ficarem diferentes.
- **Dinheiro em centavos inteiros**, para evitar erro de ponto flutuante.
- **Scripts comuns em vez de módulos ES**, porque módulos não carregam quando o arquivo é aberto com dois cliques.
- **Acessibilidade.** Formulário com rótulos, erros ligados aos campos, foco visível, link para pular ao conteúdo e respeito à opção de reduzir movimento.

## Limitações

- O horário não considera feriados.
- Pneu e alinhamento são calculados para uma roda só.
- Sem JavaScript, a página mostra os preços, mas não calcula o total.
- Para receber pedidos de verdade, seria preciso ligar o formulário a um serviço de envio.

## Licença

[MIT](LICENSE). A fonte Overpass tem licença própria: [SIL OFL 1.1](fonts/LICENSE-overpass.txt).

# Pedal Torto: landing page for a bicycle repair shop

[Português](README.md) | **English**

A responsive landing page with an instant quote calculator, made with plain HTML, CSS and JavaScript. There is no build step and no library: just publish it on GitHub Pages.

> **The shop is fictitious.** Its name, prices, address and opening hours were made up for this portfolio project.

The page itself is in Portuguese.

![Top of the page on a computer](prints/abertura.png)

| Completed quote | On a phone |
|---|---|
| ![Quote with three services and the generated message](prints/orcamento.png) | ![Top of the page on a phone](prints/celular.png) |

## What the page does

- **Calculates the quote** from the selected services. The full tune-up already includes brakes and gears, so they are not charged again. Electric bikes cost 20% more.
- **Lets you pick services on the drawing**: clicking "Câmbio" (gears), "Freios" (brakes) or "Pneus" (tires) on the bicycle selects the service.
- **Validates the request**: it requires a service and a name, and rejects past dates and days when the shop is closed.
- **Generates a message to copy.** Nothing is sent or stored, and the page says so.
- **Shows whether the shop is open now**, in the São Paulo time zone.

## How to open it

Download the project (**Code > Download ZIP**), extract it and double-click `index.html`.

## How to publish it on GitHub Pages

1. Create a public repository on GitHub.
2. In **Add file > Upload files**, drag in everything from this folder, including the subfolders, and confirm with **Commit changes**. The `index.html` file must be at the root.
3. In **Settings > Pages**, choose **Deploy from a branch**, the `main` branch and the `/ (root)` folder, then save.
4. After a few minutes, the address appears on that same screen.

## How to test

With [Node.js](https://nodejs.org) 20 or newer, inside the folder:

```
node --test
```

There is nothing to install first. There are 18 tests: those in `regras.test.js` cover calculation, validation and opening hours; those in `html.test.js` check internal links, file paths, the services included in the tune-up, and whether the prices and hours shown match the ones used in the calculation.

## Structure

```
index.html             content, prices and opening hours
css/estilo.css         styling and phone layout
js/regras.js           calculation and validation, with no access to the page
js/pagina.js           reads the form and shows the results
tests/                 automated tests
fonts/                 Overpass font and its license (SIL OFL 1.1)
img/                   icon
prints/                images used in this README
```

## Design decisions

- **Rules kept apart from the page.** `regras.js` does not touch the HTML, so it can be tested in Node without a browser.
- **Prices and hours only in the HTML.** The JavaScript reads the `data-*` attributes, so there is no second table to maintain. A test fails if the text and the attribute differ.
- **Money in whole cents**, to avoid floating-point errors.
- **Regular scripts instead of ES modules**, because modules do not load when the file is opened with a double click.
- **Accessibility.** Labeled form fields, errors linked to their fields, visible focus, a skip-to-content link and support for the reduced motion setting.

## Limitations

- Opening hours do not take public holidays into account.
- Tire and wheel truing services are priced for one wheel only.
- Without JavaScript, the page shows the prices but does not calculate the total.
- To receive real requests, the form would have to be connected to a delivery service.

## License

[MIT](LICENSE). The Overpass font has its own license: [SIL OFL 1.1](fonts/LICENSE-overpass.txt).

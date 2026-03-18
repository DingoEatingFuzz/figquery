# FigQuery

Quickly work with the Figma REST API using a familiar jQuery/`querySelector` style DSL.

## Get started

Add FigQuery to your project

```
npm install figquery
```

Fetch a figma file and related images from the Figma API. **Note:** FigQuery does not make API requests.

```js
let api = 'https://api.figma.com/v1'
let headers = { 'X-Figma-Token': '<your_api_token>' }

let file = await (await fetch(`${api}/files/<your_file_key>`, { headers })).json()
let imgs = await (await fetch(`${api}/files/<your_file_key>/images`, { headers })).json()
```

Use FigQuery to transform the API responses into optimized JS objects.

```js
import { compile } from 'figquery'

let api = 'https://api.figma.com/v1'
let headers = { 'X-Figma-Token': '<your_api_token>' }

let file = await (await fetch(`${api}/files/<your_file_key>`, { headers })).json()
let imgs = await (await fetch(`${api}/files/<your_file_key>/images`, { headers })).json()

// Create a FigmaDoc for working with
let doc = compile(file, imgs)
```

Now use a query to find nodes in the file.

```js
import { compile, fq } from 'figquery'

let api = 'https://api.figma.com/v1'
let headers = { 'X-Figma-Token': '<your_api_token>' }

let file = await (await fetch(`${api}/files/<your_file_key>`, { headers })).json()
let imgs = await (await fetch(`${api}/files/<your_file_key>/images`, { headers })).json()

// Create a FigmaDoc for working with
let doc = compile(file, imgs)
// Find all the instances of the Button component
let myButtons = fq('*Button', doc)
// Get the value of the 'label' property
console.log(myButtons[0].text('label')) // Login
```

## Example Queries

## Selector DSL Reference

- `>`: Match a canvas by name
- `#`: Match a frame by name
- `%`: Match a group by name
- `&`: Match a component definition by name
- `*`: Match a component instance by name
- `$`: Match a node by type ([node type reference](https://developers.figma.com/docs/rest-api/file-node-types/))
- `>Canvas`: Use a bare string when the name is a single word
- `>(My Canvas)`: Use parentheses when the name is multiple words
- `>(My Canvas) *Combobox`: Chain selectors with spaces (each selector searches within the result of the previous selector

### Matching attributes and component properties

- `*Combobox[name="Country"]`: Use CSS style attribute selectors to match attributes on objects
- `*Combobox[@(placeholder)="Country"]`: Use `@(<val>)` to match component properties on component instances

### Attribute matching operators

- `=`: Exact match
- `~=`: Exact word match
- `|=`: Match first slug (exact match or match to first `-`)
- `^=`: Match start of value
- `$=`: Match end of value
- `*=`: Match anywhere within value

_Attribute matching is borrowed from CSS, [read more on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/Attribute_selectors)._

## Working on FigQuery

Please start by reading the full source code in `/src` and `/tests`, it's a very small project!

Then, setup your environment using the provided `flake.nix` file (i.e., `nix develop`) or use [Bun](https://bun.sh/) in some other manner.

- Install deps: `bun install`
- Run tests: `bun test`

If you want a feature added to the selector DSL please open an issue before a pull request! The grammar has a very limited syntax space, so every character is coveted.

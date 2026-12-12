# Calculadora de CPF

> Projeto didático: descubra todos os CPFs válidos a partir dos dígitos que você conhece e aprenda, na prática, como funciona o cálculo dos dígitos verificadores.

[![Deploy no GitHub Pages](https://github.com/WilliamSampaio/calculadora-cpf/actions/workflows/deploy.yml/badge.svg)](https://github.com/WilliamSampaio/calculadora-cpf/actions/workflows/deploy.yml)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Sem dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-0f766e)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

**[Abrir a calculadora »](https://williamsampaio.github.io/calculadora-cpf/)**

![Prévia da calculadora mostrando os 18 CPFs válidos do exemplo](docs/preview.png)

---

## Sumário

- [O que você vai aprender](#o-que-você-vai-aprender)
- [Como usar](#como-usar)
- [Como funciona o CPF](#como-funciona-o-cpf)
- [Como funciona a busca](#como-funciona-a-busca)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Design system](#design-system)
- [Rodando localmente](#rodando-localmente)
- [Deploy](#deploy)
- [Desafios para praticar](#desafios-para-praticar)
- [Contribuindo](#contribuindo)
- [Licença](#licença)
- [Aviso](#aviso)

## O que você vai aprender

- O **algoritmo de validação do CPF** (módulo 11) passo a passo.
- **Força bruta** e como o número de combinações cresce (10ⁿ).
- Separar **regras de negócio** (funções puras) da **interface** (DOM).
- **Testes automatizados** com o test runner nativo do Node.js, sem instalar nada.
- **CSS moderno**: design tokens com variáveis CSS, abordagem *mobile first*, *container queries* e tema escuro automático.
- **Acessibilidade**: rótulos para leitores de tela, foco visível e navegação por teclado.
- **CI/CD**: testes e publicação automática no GitHub Pages com GitHub Actions.

Tudo em HTML, CSS e JavaScript puros: nenhum framework, nenhuma biblioteca, nenhuma etapa de build.

## Como usar

1. Digite os dígitos que você conhece. Os campos vazios (**?**) são tratados como desconhecidos.
2. Informe **pelo menos 5 dígitos**.
3. Clique em **Calcular**. A calculadora lista todos os CPFs válidos possíveis.

Dicas:

- Com os 11 dígitos preenchidos, a calculadora apenas diz se o CPF é válido.
- Dá para **colar** um CPF inteiro em qualquer campo, com ou sem pontuação. Use `*` para os dígitos que faltam: `03*.7*8.*12-50`.
- As setas ← → navegam entre os campos e o Backspace num campo vazio volta para o anterior.
- Clique em **Ver um exemplo** para preencher um caso pronto.

## Como funciona o CPF

O CPF tem 11 dígitos. Os 9 primeiros são a **base** e os 2 últimos são os **dígitos verificadores (DV)**, calculados a partir da base. É por isso que nem toda sequência de 11 números é um CPF válido: os DVs funcionam como uma "assinatura" que detecta erros de digitação.

```
5 2 9 . 9 8 2 . 2 4 7 - 2 5
└──────── base ───────┘   └DV┘
```

### 1º dígito verificador

1. Multiplique cada um dos 9 dígitos da base pelos pesos **10, 9, 8, 7, 6, 5, 4, 3, 2**.
2. Some os resultados.
3. Calcule o resto da divisão da soma por 11.
4. Se o resto for **0 ou 1**, o DV é **0**. Caso contrário, o DV é **11 − resto**.

```
dígitos:  5   2   9   9   8   2   2   4   7
pesos:   10   9   8   7   6   5   4   3   2
         50 +18 +72 +63 +48 +10  +8 +12 +14 = 295

295 % 11 = 9   →   11 − 9 = 2   →   1º DV = 2
```

### 2º dígito verificador

Mesmo processo, agora com os **10 primeiros dígitos** (a base + o 1º DV) e pesos de **11 a 2**:

```
dígitos:  5   2   9   9   8   2   2   4   7   2
pesos:   11  10   9   8   7   6   5   4   3   2
         55 +20 +81 +72 +56 +12 +10 +16 +21  +4 = 347

347 % 11 = 6   →   11 − 6 = 5   →   2º DV = 5
```

Resultado: **529.982.247-25** é válido.

### A regra extra

CPFs com todos os dígitos iguais (`000.000.000-00`, `111.111.111-11` etc.) passam no cálculo, mas são considerados inválidos. O código os rejeita com a expressão regular `/^(\d)\1{10}$/`.

Veja a implementação comentada em [`js/cpf.js`](js/cpf.js).

## Como funciona a busca

A função `encontrarCpfsValidos('03*7*8*1250')` recebe um padrão com `*` nos dígitos desconhecidos e:

1. Testa todas as combinações possíveis **apenas para os dígitos desconhecidos da base**.
2. Para cada base completa, **calcula** os DVs (em vez de testar as 100 combinações possíveis de DV).
3. Guarda o CPF se os DVs calculados batem com os informados.

Cada dígito desconhecido na base multiplica o trabalho por 10:

| Dígitos desconhecidos na base | Combinações testadas |
|:---:|---:|
| 1 | 10 |
| 3 | 1.000 |
| 5 | 100.000 |
| 6 | 1.000.000 |

Por isso a calculadora exige pelo menos 5 dígitos informados: no pior caso, 6 desconhecidos na base, cerca de 1 milhão de combinações, o que leva menos de meio segundo.

## Estrutura do projeto

```
calculadora-cpf/
├── index.html               # Estrutura da página (HTML semântico e acessível)
├── css/
│   ├── tokens.css           # Design tokens: cores, espaços, tipografia, tema escuro
│   └── style.css            # Componentes e layout (mobile first)
├── js/
│   ├── cpf.js               # Regras do CPF: funções puras, sem DOM
│   └── app.js               # Interface: eventos, campos, resultados
├── tests/
│   └── cpf.test.js          # Testes das regras (node:test)
├── docs/
│   └── preview.png          # Imagem usada neste README
├── .github/workflows/
│   └── deploy.yml           # Testa e publica no GitHub Pages
├── LICENSE                  # Licença MIT
├── .editorconfig            # Padrão de formatação entre editores
└── package.json             # Scripts: npm test / npm start
```

A divisão entre `cpf.js` e `app.js` é proposital: as regras não sabem que existe uma página, então podem ser testadas no Node.js e reaproveitadas em qualquer outro projeto.

## Design system

O visual é construído sobre **design tokens**, variáveis CSS definidas em [`css/tokens.css`](css/tokens.css):

| Categoria | Exemplos |
|---|---|
| Cores | `--color-primary`, `--color-accent`, `--color-success`, `--color-surface` |
| Espaçamento | `--space-1` (4px) até `--space-7` (48px) |
| Tipografia | `--font-sans`, `--font-mono`, `--text-sm` … `--text-display` |
| Formas | `--radius-sm`, `--radius-full`, `--shadow-md` |

Os componentes em [`css/style.css`](css/style.css) usam apenas tokens, nunca valores soltos. Para criar um novo tema basta trocar os valores dos tokens.

Outras decisões:

- **Mobile first**: os estilos padrão são para celular; telas maiores ganham ajustes com `min-width`.
- **Container queries**: os 11 campos do CPF se reorganizam conforme a largura do próprio formulário, e não da tela.
- **Tema escuro automático** via `prefers-color-scheme`.
- **Movimento reduzido** respeitado via `prefers-reduced-motion`.
- **Fontes do sistema**: carregamento instantâneo, sem requisições externas.

## Rodando localmente

Não há nada para instalar: basta abrir o `index.html` no navegador.

Se preferir um servidor local:

```bash
npm start                    # usa o pacote "serve" via npx
# ou
python3 -m http.server 8000  # e acesse http://localhost:8000
```

Para rodar os testes (requer [Node.js](https://nodejs.org/) 20 ou superior):

```bash
npm test
```

## Deploy

Todo push na branch `master` dispara o workflow [`deploy.yml`](.github/workflows/deploy.yml), que roda os testes e, se passarem, publica o site no **GitHub Pages**.

Para ativar em um fork: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Desafios para praticar

Quer treinar? Faça um fork e tente:

1. **Gerador de CPF**: um botão que gera um CPF válido aleatório usando `calcularDigitosVerificadores`.
2. **Validador de CNPJ**: o algoritmo é parecido, mas com 14 dígitos e outros pesos.
3. **Estado de origem**: o 9º dígito do CPF indica a região fiscal de emissão. Mostre o estado de cada resultado.
4. **Web Worker**: mova a busca para um *Web Worker* para a página nunca travar, mesmo no pior caso.
5. **Exportar CSV**: adicione um botão para baixar os resultados como arquivo.
6. **Mais testes**: escreva um teste que gere 1.000 CPFs aleatórios e confirme que todos são válidos.

## Contribuindo

Contribuições são bem-vindas, principalmente melhorias didáticas: explicações mais claras, comentários no código e novos testes.

1. Faça um fork do projeto.
2. Crie uma branch: `git checkout -b feature/minha-melhoria`.
3. Rode `npm test` e confira se tudo passa.
4. Abra um Pull Request descrevendo a mudança.

## Licença

Distribuído sob a licença [MIT](LICENSE): use, estude, modifique e compartilhe à vontade, mantendo o aviso de copyright.

## Aviso

Os CPFs gerados por esta ferramenta são apenas **matematicamente válidos**: isso não significa que existam ou pertençam a alguém. O projeto tem fins exclusivamente educacionais e de testes de software. Não use para fraudes ou para se passar por outra pessoa.

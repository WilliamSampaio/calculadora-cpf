# Calculadora de CPF

> Aprenda como funcionam os dígitos verificadores do CPF. Informe pelo menos cinco dígitos e veja quais combinações passam no cálculo. O resultado não confirma existência, titularidade ou situação cadastral.

[![Deploy no GitHub Pages](https://github.com/WilliamSampaio/calculadora-cpf/actions/workflows/deploy.yml/badge.svg)](https://github.com/WilliamSampaio/calculadora-cpf/actions/workflows/deploy.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

**[Abrir a calculadora »](https://williamsampaio.github.io/calculadora-cpf/)**

**Experimente sem usar dados pessoais.** Clique em **Ver um exemplo** e depois em **Calcular**. Das 1.000 combinações testadas, 18 passam na validação.

![Prévia da calculadora mostrando os 18 CPFs válidos do exemplo](docs/preview.png)

---

## Sumário

- [O que você vai aprender](#o-que-você-vai-aprender)
- [Como usar](#como-usar)
- [Como funciona o CPF](#como-funciona-o-cpf)
- [Como funciona a busca](#como-funciona-a-busca)
- [Desafios para praticar](#desafios-para-praticar)
- [Rodando localmente](#rodando-localmente)
- [Ajuda](#ajuda)
- [Contribuindo](#contribuindo)
- [Licença](#licença)
- [Aviso](#aviso)

## O que você vai aprender

- Como o CPF é formado: **base** e **dígitos verificadores**.
- O cálculo dos dígitos verificadores (**módulo 11**), passo a passo.
- Por que `111.111.111-11` passa na conta, mas é inválido.
- O que o 9º dígito revela sobre a **região fiscal** de emissão.
- Por que, com poucos dígitos conhecidos, existem milhares de CPFs possíveis.

## Como usar

1. Digite os dígitos que você conhece. Os campos vazios (**?**) são tratados como desconhecidos.
2. Informe **pelo menos 5 dígitos**.
3. Clique em **Calcular**. A calculadora lista todos os CPFs válidos possíveis.

Dicas:

- Com os 11 dígitos preenchidos, a calculadora apenas diz se o CPF é válido.
- Dá para **colar** um CPF inteiro em qualquer campo, com ou sem pontuação. Use `*` para os dígitos que faltam: `03*.7*8.*12-50`.
- Clique em **Ver um exemplo** para preencher um caso pronto.
- Use **Mostrar com pontuação** para alternar o formato sem refazer a busca.
- Depois de calcular, clique em **Copiar lista** para copiar os resultados.

Guia da [versão 1.0.0](https://github.com/WilliamSampaio/calculadora-cpf/releases/tag/v1.0.0) · [Histórico de versões](https://github.com/WilliamSampaio/calculadora-cpf/releases)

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

### A regra dos dígitos repetidos

CPFs com todos os dígitos iguais (`000.000.000-00`, `111.111.111-11` etc.) passam no cálculo, mas são considerados inválidos e nunca são emitidos.

### A região fiscal

O 9º dígito (o último da base) indica a região fiscal onde o CPF foi emitido:

| 9º dígito | Estados |
|:---:|---|
| 1 | DF, GO, MS, MT e TO |
| 2 | AC, AM, AP, PA, RO e RR |
| 3 | CE, MA e PI |
| 4 | AL, PB, PE e RN |
| 5 | BA e SE |
| 6 | MG |
| 7 | ES e RJ |
| 8 | SP |
| 9 | PR e SC |
| 0 | RS |

No exemplo acima, o 9º dígito de 529.982.247-25 é **7**: seria um CPF emitido no Espírito Santo ou no Rio de Janeiro.

Veja a implementação comentada em [`js/cpf.js`](js/cpf.js).

## Como funciona a busca

Quando alguns dígitos são desconhecidos, a calculadora:

1. Testa todas as combinações possíveis para os dígitos desconhecidos da **base**.
2. Para cada base completa, **calcula** os dois DVs.
3. Guarda o CPF se os DVs calculados batem com os que você informou (ou se eles também eram desconhecidos).

Cada dígito desconhecido na base multiplica as possibilidades por 10:

| Dígitos desconhecidos na base | Combinações testadas |
|:---:|---:|
| 1 | 10 |
| 3 | 1.000 |
| 5 | 100.000 |
| 6 | 1.000.000 |

Com os dois DVs conhecidos, em média só 1 a cada 100 combinações forma um CPF válido. É por isso que, no exemplo da calculadora, 3 dígitos desconhecidos (1.000 combinações) resultam em apenas 18 CPFs.

## Desafios para praticar

1. **Gerador de CPF**: gere uma base aleatória de 9 dígitos e calcule os DVs para obter um CPF válido.
2. **Região fiscal**: mostre, ao lado de cada resultado, os estados de emissão segundo o 9º dígito.
3. **Quantos CPFs existem?** Calcule quantos CPFs válidos são possíveis no total. Dica: cada base tem exatamente um par de DVs.
4. **Erros de digitação**: troque dois dígitos vizinhos de um CPF válido e verifique se a validação detecta o erro. Ela sempre detecta?
5. **Validador de CNPJ**: o CNPJ também usa módulo 11, mas com 14 dígitos e outros pesos. Implemente a validação.

## Rodando localmente

Não há nada para instalar: basta abrir o `index.html` no navegador.

Para rodar os testes (requer [Node.js](https://nodejs.org/) 20 ou superior):

```bash
npm test
```

O site é publicado automaticamente no GitHub Pages a cada push na branch `master`.

## Ajuda

Para dúvidas ou erros, [abra uma issue](https://github.com/WilliamSampaio/calculadora-cpf/issues/new). Informe o navegador, os passos para reproduzir, o resultado esperado e o observado. Use o exemplo da calculadora e remova dados pessoais das capturas.

Para falhas de segurança, [envie um relato privado](https://github.com/WilliamSampaio/calculadora-cpf/security/advisories/new).

## Contribuindo

Contribuições são bem-vindas, principalmente explicações mais claras sobre o CPF e novos testes.

1. Faça um fork do projeto.
2. Crie uma branch: `git checkout -b feature/minha-melhoria`.
3. Rode `npm test` e confira se tudo passa.
4. Abra um Pull Request descrevendo a mudança.

## Licença

Distribuído sob a licença [MIT](LICENSE): use, estude, modifique e compartilhe à vontade, mantendo o aviso de copyright.

## Aviso

Os CPFs gerados por esta ferramenta são apenas **matematicamente válidos**: isso não significa que existam ou pertençam a alguém. O projeto tem fins exclusivamente educacionais e de testes de software. Não use para fraudes ou para se passar por outra pessoa.

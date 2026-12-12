/*
 * ============================================================
 *  REGRAS DO CPF
 * ============================================================
 *  Este arquivo contém apenas funções "puras": recebem dados e
 *  devolvem um resultado, sem tocar na página (DOM). Isso as
 *  torna fáceis de entender, reaproveitar e testar.
 *
 *  Os testes ficam em tests/cpf.test.js  →  rode com: npm test
 * ============================================================
 */

'use strict';

/** Caractere que representa um dígito desconhecido no padrão. */
const DIGITO_DESCONHECIDO = '*';

/**
 * CPFs com todos os dígitos iguais (000.000.000-00, 111.111.111-11...)
 * passam no cálculo dos DVs, mas são inválidos por regra da Receita.
 * A expressão regular captura um dígito (\d) e exige que ele se repita
 * mais 10 vezes (\1{10}).
 */
const CPF_DIGITOS_REPETIDOS = /^(\d)\1{10}$/;

/**
 * Calcula UM dígito verificador.
 *
 * Os pesos começam em (quantidade de dígitos + 1) e descem até 2:
 *   - 1º DV: 9 dígitos  → pesos 10, 9, ..., 2
 *   - 2º DV: 10 dígitos → pesos 11, 10, ..., 2
 *
 * @param {string} digitos Os 9 ou 10 primeiros dígitos do CPF.
 * @returns {number} O dígito verificador (0 a 9).
 *
 * @example calcularDigitoVerificador('529982247') // 2
 */
function calcularDigitoVerificador(digitos) {
    const pesoInicial = digitos.length + 1;
    let soma = 0;

    for (let i = 0; i < digitos.length; i++) {
        soma += Number(digitos[i]) * (pesoInicial - i);
    }

    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
}

/**
 * Calcula os DOIS dígitos verificadores a partir da base.
 *
 * @param {string} base Os 9 primeiros dígitos do CPF.
 * @returns {string} Os dois DVs, ex.: '25'.
 *
 * @example calcularDigitosVerificadores('529982247') // '25'
 */
function calcularDigitosVerificadores(base) {
    const dv1 = calcularDigitoVerificador(base);
    const dv2 = calcularDigitoVerificador(base + dv1);
    return `${dv1}${dv2}`;
}

/**
 * Diz se um CPF (apenas números, 11 dígitos) é válido.
 *
 * @param {string} cpf Ex.: '52998224725'
 * @returns {boolean}
 */
function validarCpf(cpf) {
    if (!/^\d{11}$/.test(cpf)) return false;
    if (CPF_DIGITOS_REPETIDOS.test(cpf)) return false;

    const base = cpf.slice(0, 9);
    const dvs = cpf.slice(9);
    return calcularDigitosVerificadores(base) === dvs;
}

/**
 * Formata um CPF de 11 dígitos como 000.000.000-00.
 *
 * @param {string} cpf
 * @returns {string}
 */
function formatarCpf(cpf) {
    return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

/**
 * Encontra todos os CPFs válidos que se encaixam em um padrão.
 *
 * Estratégia:
 *   1. Testamos todas as combinações (força bruta) apenas para os
 *      dígitos desconhecidos da BASE (os 9 primeiros).
 *   2. Para cada base completa, CALCULAMOS os DVs, em vez de testar
 *      as 100 combinações possíveis de DV.
 *   3. Se os DVs calculados batem com os informados (ou se eles
 *      eram desconhecidos), o CPF é válido.
 *
 * Com N dígitos desconhecidos na base, são 10^N combinações.
 *
 * @param {string} padrao 11 caracteres: dígitos conhecidos e '*' nos
 *                        desconhecidos. Ex.: '03*7*8*1250'
 * @returns {{ cpfs: string[], combinacoesTestadas: number }}
 */
function encontrarCpfsValidos(padrao) {
    if (!/^[\d*]{11}$/.test(padrao)) {
        throw new Error('O padrão deve ter 11 caracteres, apenas dígitos ou "*".');
    }

    const base = padrao.slice(0, 9).split('');
    const dvsInformados = padrao.slice(9);

    // Posições (0 a 8) da base onde o dígito é desconhecido
    const posicoesDesconhecidas = [];
    base.forEach((caractere, posicao) => {
        if (caractere === DIGITO_DESCONHECIDO) posicoesDesconhecidas.push(posicao);
    });

    const quantidade = posicoesDesconhecidas.length;
    const combinacoesTestadas = 10 ** quantidade;
    const cpfs = [];

    for (let numero = 0; numero < combinacoesTestadas; numero++) {
        // Ex.: com 3 desconhecidos, o número 7 vira a combinação '007'
        const combinacao = String(numero).padStart(quantidade, '0');

        posicoesDesconhecidas.forEach((posicao, indice) => {
            base[posicao] = combinacao[indice];
        });

        const baseCompleta = base.join('');
        const dvs = calcularDigitosVerificadores(baseCompleta);
        const cpf = baseCompleta + dvs;

        if (combinaComPadrao(dvs, dvsInformados) && !CPF_DIGITOS_REPETIDOS.test(cpf)) {
            cpfs.push(cpf);
        }
    }

    return { cpfs, combinacoesTestadas };
}

/**
 * Compara dígitos com um padrão em que '*' aceita qualquer dígito.
 *
 * @example combinaComPadrao('25', '2*') // true
 * @example combinaComPadrao('25', '3*') // false
 */
function combinaComPadrao(digitos, padrao) {
    for (let i = 0; i < padrao.length; i++) {
        if (padrao[i] !== DIGITO_DESCONHECIDO && padrao[i] !== digitos[i]) return false;
    }
    return true;
}

// Permite importar estas funções no Node.js (usado pelos testes).
// No navegador, `module` não existe e elas ficam disponíveis globalmente.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DIGITO_DESCONHECIDO,
        calcularDigitoVerificador,
        calcularDigitosVerificadores,
        validarCpf,
        formatarCpf,
        encontrarCpfsValidos,
        combinaComPadrao,
    };
}

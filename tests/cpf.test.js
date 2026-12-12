/*
 * Testes das regras do CPF usando o test runner nativo do Node.js
 * (node:test), sem nenhuma dependência externa.
 *
 * Rode com:  npm test   (ou: node --test)
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
    calcularDigitoVerificador,
    calcularDigitosVerificadores,
    validarCpf,
    formatarCpf,
    encontrarCpfsValidos,
    combinaComPadrao,
} = require('../js/cpf.js');

test('calcula o 1º e o 2º dígito verificador', () => {
    assert.equal(calcularDigitoVerificador('529982247'), 2);  // soma 295, resto 9 → 11 − 9
    assert.equal(calcularDigitoVerificador('5299822472'), 5); // soma 347, resto 6 → 11 − 6
    assert.equal(calcularDigitosVerificadores('529982247'), '25');
});

test('resto 0 ou 1 gera DV igual a 0', () => {
    // 000000000 → soma 0, resto 0 → DV 0
    assert.equal(calcularDigitoVerificador('000000000'), 0);
    // 100000001 → soma 1×10 + 1×2 = 12, resto 1 → DV 0
    assert.equal(calcularDigitoVerificador('100000001'), 0);
    // 100000000 → soma 10, resto 10 → DV 11 − 10 = 1
    assert.equal(calcularDigitoVerificador('100000000'), 1);
});

test('valida CPFs corretos', () => {
    assert.equal(validarCpf('52998224725'), true);
    assert.equal(validarCpf('11144477735'), true);
});

test('rejeita CPFs com DV errado', () => {
    assert.equal(validarCpf('52998224724'), false);
    assert.equal(validarCpf('52998224715'), false);
});

test('rejeita sequências de dígitos repetidos', () => {
    for (let d = 0; d <= 9; d++) {
        assert.equal(validarCpf(String(d).repeat(11)), false);
    }
});

test('rejeita formatos inválidos', () => {
    assert.equal(validarCpf('529.982.247-25'), false); // com pontuação
    assert.equal(validarCpf('5299822472'), false);     // 10 dígitos
    assert.equal(validarCpf(''), false);
});

test('formata com pontuação', () => {
    assert.equal(formatarCpf('52998224725'), '529.982.247-25');
});

test('combina dígitos com padrão que usa *', () => {
    assert.equal(combinaComPadrao('25', '25'), true);
    assert.equal(combinaComPadrao('25', '2*'), true);
    assert.equal(combinaComPadrao('25', '**'), true);
    assert.equal(combinaComPadrao('25', '3*'), false);
});

test('encontra os CPFs do exemplo da página', () => {
    const { cpfs, combinacoesTestadas } = encontrarCpfsValidos('03*7*8*1250');
    assert.equal(combinacoesTestadas, 1000);
    assert.equal(cpfs.length, 18);
    cpfs.forEach((cpf) => {
        assert.equal(validarCpf(cpf), true);
        assert.match(cpf, /^03\d7\d8\d1250$/);
    });
});

test('com os DVs desconhecidos, cada base gera exatamente um CPF', () => {
    const { cpfs, combinacoesTestadas } = encontrarCpfsValidos('5299822**'.padEnd(11, '*'));
    assert.equal(combinacoesTestadas, 100);
    assert.equal(cpfs.length, 100);
    assert.ok(cpfs.includes('52998224725'));
});

test('não lista sequências repetidas como 111.111.111-11', () => {
    const { cpfs } = encontrarCpfsValidos('1111111**11');
    assert.equal(cpfs.includes('11111111111'), false);
});

test('busca bate com a força bruta ingênua (todas as 11 posições)', () => {
    const padrao = '1*3*5*7*9**';
    const esperado = [];
    for (let n = 0; n < 10 ** 6; n++) {
        const c = String(n).padStart(6, '0');
        let k = 0;
        const cpf = padrao.replace(/\*/g, () => c[k++]);
        if (validarCpf(cpf)) esperado.push(cpf);
    }
    assert.deepEqual(encontrarCpfsValidos(padrao).cpfs, esperado);
});

test('rejeita padrões malformados', () => {
    assert.throws(() => encontrarCpfsValidos('123'));
    assert.throws(() => encontrarCpfsValidos('1234567890a'));
});

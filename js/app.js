/*
 * ============================================================
 *  INTERFACE
 * ============================================================
 *  Liga a página às regras do CPF (js/cpf.js): lê os campos,
 *  chama as funções de cálculo e mostra os resultados.
 *  Usa apenas JavaScript puro (sem bibliotecas).
 * ============================================================
 */

'use strict';

const MINIMO_DIGITOS_INFORMADOS = 5;

// ---------- Elementos da página ----------
const formulario = document.querySelector('#form-cpf');
const campos = Array.from(document.querySelectorAll('.digit'));
const checkboxPontuacao = document.querySelector('#pontuacao');
const botaoCalcular = document.querySelector('#btn-calcular');
const botaoLimpar = document.querySelector('#btn-limpar');
const botaoExemplo = document.querySelector('#btn-exemplo');
const botaoCopiar = document.querySelector('#btn-copiar');
const areaMensagens = document.querySelector('#mensagens');
const secaoResultado = document.querySelector('#resultado');
const resumoResultado = document.querySelector('#resultado-resumo');
const listaCpfs = document.querySelector('#lista-cpfs');
const resultadoVazio = document.querySelector('#resultado-vazio');

/** CPFs encontrados no último cálculo (sem pontuação). */
let ultimosCpfs = [];

// ============================================================
//  Campos de dígito: digitação, navegação e colagem
// ============================================================

campos.forEach((campo, indice) => {
    const anterior = campos[indice - 1];
    const proximo = campos[indice + 1];

    // Ao focar, seleciona o conteúdo: digitar substitui o dígito atual
    campo.addEventListener('focus', () => campo.select());

    // Bloqueia qualquer caractere que não seja número
    campo.addEventListener('beforeinput', (evento) => {
        if (evento.data && /\D/.test(evento.data)) evento.preventDefault();
    });

    // Mantém só um dígito por campo e avança para o próximo
    campo.addEventListener('input', (evento) => {
        const digitado = (evento.data || '').replace(/\D/g, '').slice(-1);
        campo.value = digitado || campo.value.replace(/\D/g, '').slice(-1);

        if (digitado && proximo) proximo.focus();
    });

    // Backspace em campo vazio volta; setas navegam entre os campos
    campo.addEventListener('keydown', (evento) => {
        if (evento.key === 'Backspace' && campo.value === '' && anterior) {
            evento.preventDefault();
            anterior.value = '';
            anterior.focus();
        } else if (evento.key === 'ArrowLeft' && anterior) {
            evento.preventDefault();
            anterior.focus();
        } else if (evento.key === 'ArrowRight' && proximo) {
            evento.preventDefault();
            proximo.focus();
        }
    });

    // Colar "529.982.247-25" ou "03*.7*8.*12-50" distribui pelos campos
    campo.addEventListener('paste', (evento) => {
        evento.preventDefault();
        const texto = evento.clipboardData.getData('text');
        const caracteres = texto.replace(/[^\d*?_]/g, '').split('');

        const camposRestantes = campos.slice(indice, indice + caracteres.length);
        camposRestantes.forEach((alvo, i) => {
            alvo.value = /\d/.test(caracteres[i]) ? caracteres[i] : '';
        });

        const proximoFoco = campos[Math.min(indice + caracteres.length, campos.length - 1)];
        proximoFoco.focus();
    });
});

// ============================================================
//  Ações do formulário
// ============================================================

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limparMensagem();

    const padrao = campos.map((campo) => campo.value || DIGITO_DESCONHECIDO).join('');
    const informados = campos.filter((campo) => campo.value !== '').length;

    if (informados < MINIMO_DIGITOS_INFORMADOS) {
        esconderResultado();
        mostrarMensagem(
            'danger',
            `Informe pelo menos <strong>${MINIMO_DIGITOS_INFORMADOS} dígitos</strong>. Você informou ${informados}.`
        );
        return;
    }

    // Todos os dígitos preenchidos: apenas valida
    if (informados === campos.length) {
        esconderResultado();
        const valido = validarCpf(padrao);
        mostrarMensagem(
            valido ? 'success' : 'danger',
            `O CPF ${formatarCpf(padrao)} é <strong>${valido ? 'válido' : 'inválido'}</strong>.`
        );
        return;
    }

    // Deixa o navegador redesenhar o botão ("Calculando…") antes do
    // cálculo, que pode levar alguns instantes com muitos dígitos ocultos.
    definirCarregando(true);
    setTimeout(() => {
        const inicio = performance.now();
        const { cpfs, combinacoesTestadas } = encontrarCpfsValidos(padrao);
        const duracao = Math.round(performance.now() - inicio);

        ultimosCpfs = cpfs;
        mostrarResultado(combinacoesTestadas, duracao);
        definirCarregando(false);
    }, 20);
});

botaoLimpar.addEventListener('click', () => {
    formulario.reset();
    limparMensagem();
    esconderResultado();
    campos[0].focus();
});

botaoExemplo.addEventListener('click', () => {
    const exemplo = '03*7*8*1250';
    campos.forEach((campo, i) => {
        campo.value = exemplo[i] === DIGITO_DESCONHECIDO ? '' : exemplo[i];
    });
    checkboxPontuacao.checked = true;
    esconderResultado();
    mostrarMensagem(
        'info',
        'Exemplo preenchido com 3 dígitos desconhecidos (?). Clique em <strong>Calcular</strong> para listar todos os CPFs válidos possíveis.'
    );
    botaoCalcular.focus();
});

// Alternar a pontuação apenas redesenha a lista, sem recalcular
checkboxPontuacao.addEventListener('change', () => {
    if (!secaoResultado.hidden) renderizarLista();
});

botaoCopiar.addEventListener('click', async () => {
    const texto = ultimosCpfs.map(aplicarPontuacao).join('\n');
    try {
        await navigator.clipboard.writeText(texto);
        botaoCopiar.textContent = 'Copiado!';
    } catch {
        botaoCopiar.textContent = 'Não foi possível copiar';
    }
    setTimeout(() => (botaoCopiar.textContent = 'Copiar lista'), 2000);
});

// Fecha alertas pelo botão "×" (delegação de evento)
areaMensagens.addEventListener('click', (evento) => {
    if (evento.target.closest('.alert__close')) limparMensagem();
});

// ============================================================
//  Funções auxiliares de exibição
// ============================================================

function aplicarPontuacao(cpf) {
    return checkboxPontuacao.checked ? formatarCpf(cpf) : cpf;
}

function mostrarResultado(combinacoesTestadas, duracao) {
    const total = ultimosCpfs.length;
    resumoResultado.textContent =
        `${total.toLocaleString('pt-BR')} CPF(s) válido(s) entre ` +
        `${combinacoesTestadas.toLocaleString('pt-BR')} combinações testadas ` +
        `(${duracao < 1 ? 'menos de 1' : duracao} ms).`;

    renderizarLista();
    secaoResultado.hidden = false;
    secaoResultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderizarLista() {
    // Montar todo o HTML de uma vez é muito mais rápido do que
    // inserir milhares de itens um a um. É seguro aqui porque os
    // valores contêm apenas dígitos, pontos e hífen.
    listaCpfs.innerHTML = ultimosCpfs.map((cpf) => `<li>${aplicarPontuacao(cpf)}</li>`).join('');

    const vazio = ultimosCpfs.length === 0;
    listaCpfs.hidden = vazio;
    resultadoVazio.hidden = !vazio;
    botaoCopiar.hidden = vazio;
}

function esconderResultado() {
    secaoResultado.hidden = true;
    listaCpfs.innerHTML = '';
    ultimosCpfs = [];
}

/**
 * Mostra um alerta abaixo do formulário.
 * @param {'success' | 'danger' | 'info'} tipo
 * @param {string} html Conteúdo (gerado pelo próprio código, nunca pelo usuário).
 */
function mostrarMensagem(tipo, html) {
    const papel = tipo === 'danger' ? 'alert' : 'status';
    areaMensagens.innerHTML = `
        <div class="alert alert--${tipo}" role="${papel}">
            <p class="alert__text">${html}</p>
            <button type="button" class="alert__close" aria-label="Fechar mensagem">&times;</button>
        </div>`;
}

function limparMensagem() {
    areaMensagens.innerHTML = '';
}

function definirCarregando(carregando) {
    botaoCalcular.disabled = carregando;
    botaoCalcular.textContent = carregando ? 'Calculando…' : 'Calcular';
}

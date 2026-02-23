const display = document.getElementById("display");
const historico = document.getElementById("historico");
const botoes = document.querySelectorAll("button");

let expressao = "";

// ============================
// OPERADORES E PRIORIDADES
// ============================
const operadores = {
    "+": { prioridade: 1, associatividade: "L" },
    "-": { prioridade: 1, associatividade: "L" },
    "*": { prioridade: 2, associatividade: "L" },
    "/": { prioridade: 2, associatividade: "L" },
    "^": { prioridade: 3, associatividade: "R" }
};

// ============================
// EVENTOS DOS BOTÕES
// ============================
botoes.forEach(botao => {
    botao.addEventListener("click", () => {

        const valor = botao.innerText;

        if (valor === "C") {
            expressao = "";
            atualizarDisplay();
            return;
        }

        if (valor === "=") {
            try {
                const resultado = calcular(expressao);
                historico.innerHTML += `<div class="item-historico">
                    <p class="conta">${expressao}</p>
                    <p class="resultado">${resultado}</p>
                </div>`;
                expressao = resultado.toString();
                atualizarDisplay();
            } catch {
                display.value = "Erro";
                expressao = "";
            }
            return;
        }

        expressao += valor;
        atualizarDisplay();
    });
});

// ============================
// ATUALIZAR DISPLAY
// ============================
function atualizarDisplay() {
    display.value = expressao;
}

// ============================
// FUNÇÃO PRINCIPAL
// ============================
function calcular(exp) {

    exp = exp.replace(/×/g, "*")
             .replace(/÷/g, "/")
             .replace(/√/g, "sqrt");

    const rpn = infixParaRPN(exp);
    return resolverRPN(rpn);
}

// ============================
// SHUNTING YARD -> Converter uma expressão matemática comum (infixa) em uma forma mais fácil de calcular (pós-fixa / RPN).
// ============================
function infixParaRPN(exp) {

    const saida = [];
    const pilha = [];

    const tokens = exp.match(/sqrt|\d+\.?\d*|[\+\-\*\/\^\(\)]/g);

    tokens.forEach(token => {

        if (!isNaN(token)) {
            saida.push(token);
        }

        else if (token === "sqrt") {
            pilha.push(token);
        }

        else if (token in operadores) {

            while (
                pilha.length &&
                pilha[pilha.length - 1] in operadores &&
                (
                    (operadores[token].associatividade === "L" &&
                     operadores[token].prioridade <= operadores[pilha[pilha.length - 1]].prioridade)
                    ||
                    (operadores[token].associatividade === "R" &&
                     operadores[token].prioridade < operadores[pilha[pilha.length - 1]].prioridade)
                )
            ) {
                saida.push(pilha.pop());
            }

            pilha.push(token);
        }

        else if (token === "(") {
            pilha.push(token);
        }

        else if (token === ")") {
            while (pilha.length && pilha[pilha.length - 1] !== "(") {
                saida.push(pilha.pop());
            }
            pilha.pop();
        }
    });

    while (pilha.length) {
        saida.push(pilha.pop());
    }

    return saida;
}

// ============================
// RESOLVER RPN
// ============================
function resolverRPN(rpn) {

    const pilha = [];

    rpn.forEach(token => {

        if (!isNaN(token)) {
            pilha.push(parseFloat(token));
        }

        else if (token === "sqrt") {
            pilha.push(Math.sqrt(pilha.pop()));
        }

        else {

            const b = pilha.pop();
            const a = pilha.pop();

            switch (token) {
                case "+": pilha.push(a + b); break;
                case "-": pilha.push(a - b); break;
                case "*": pilha.push(a * b); break;
                case "/": pilha.push(a / b); break;
                case "^": pilha.push(Math.pow(a, b)); break;
            }
        }
    });

    return pilha[0];
}

// ============================
// SUPORTE AO TECLADO -> É permitir que o usuário digite no teclado em vez de clicar nos botões.
// ============================
document.addEventListener("keydown", (e) => {

    if ("0123456789+-*/^().".includes(e.key)) {
        expressao += e.key;
        atualizarDisplay();
    }

    if (e.key === "Enter") {
        try {
            const resultado = calcular(expressao);
            historico.innerHTML += `<p>${expressao} = ${resultado}</p>`;
            expressao = resultado.toString();
            atualizarDisplay();
        } catch {
            display.value = "Erro";
            expressao = "";
        }
    }

    if (e.key === "Backspace") {
        expressao = expressao.slice(0, -1);
        atualizarDisplay();
    }
});
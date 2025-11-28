// script.js
// Lógica de la interfaz de la calculadora científica (solo lado cliente)

document.addEventListener("DOMContentLoaded", () => {
    const expressionInput = document.getElementById("expression");
    const historyContainer = document.getElementById("history");
    const form = document.getElementById("calcForm");

    // ===== HISTORIAL EN LOCALSTORAGE =====
    let history = [];

    function loadHistory() {
        try {
            const stored = localStorage.getItem("calc_history");
            if (stored) {
                history = JSON.parse(stored);
            }
        } catch (e) {
            console.warn("No se pudo cargar el historial:", e);
            history = [];
        }
        renderHistory();
    }

    function saveHistory() {
        try {
            localStorage.setItem("calc_history", JSON.stringify(history));
        } catch (e) {
            console.warn("No se pudo guardar el historial:", e);
        }
    }

    function renderHistory() {
        historyContainer.innerHTML = "";

        if (!history.length) {
            const empty = document.createElement("p");
            empty.className = "historial-vacio";
            empty.textContent = "No hay operaciones aún";
            historyContainer.appendChild(empty);
            return;
        }

        history.forEach(item => {
            const row = document.createElement("div");
            row.className = "historial-item";
            row.innerHTML = `
                <div class="historial-expression">${item.expression}</div>
                <div class="historial-result ${item.isError ? "error" : "ok"}">
                    ${item.isError ? "❌ " + item.result : "✅ " + item.result}
                </div>
            `;
            historyContainer.appendChild(row);
        });
    }

    function addToHistory(expression, resultText, isError = false) {
        if (!expression) return;

        const last = history[history.length - 1];
        // Evitamos duplicar si la última operación es exactamente la misma
        if (last && last.expression === expression && last.result === resultText && last.isError === isError) {
            return;
        }

        history.push({
            expression,
            result: resultText,
            isError,
            timestamp: Date.now()
        });

        // Limitar historial a 50 elementos por si acaso
        if (history.length > 50) {
            history = history.slice(history.length - 50);
        }

        saveHistory();
        renderHistory();
    }

    // Al cargar la página, si hay un resultado nuevo lo agregamos al historial
    function syncLastResultFromDOM() {
        if (!expressionInput) return;
        const expr = expressionInput.value.trim();
        if (!expr) return;

        const successBox = document.querySelector(".mensage-satisfactorio");
        const errorBox =
            document.querySelector(".mensage-error") ||
            document.querySelector(".mensaje-error");

        if (successBox) {
            const text = successBox.innerText.replace("✅", "").trim();
            addToHistory(expr, text, false);
        } else if (errorBox) {
            const text = errorBox.innerText.replace("❌", "").trim();
            addToHistory(expr, text, true);
        }
    }

    // Cargamos historial desde localStorage y sincronizamos el último resultado
    loadHistory();
    syncLastResultFromDOM();

        // ===== BRILLITOS EN BOTONES =====
    const allButtons = document.querySelectorAll(".btn, .quick-btn");
    allButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            createSparkles(btn, e);
        });
    });


    // ===== FUNCIONES GLOBALES PARA LOS BOTONES =====

    function appendToExpression(token) {
        if (!expressionInput) return;

        // Si la tecla es el símbolo ^, internamente usamos ** para Python
        if (token === "^") {
            token = "**";
        }

        // Insertamos siempre al final (podríamos hacerlo con la posición del cursor si quieres)
        expressionInput.value += token;
        expressionInput.focus();
    }

    function clearExpression() {
            if (!expressionInput) return;
    expressionInput.value = "";
    expressionInput.focus();

    // NUEVO: limpiar el resultado del DOM
    const resultadoBox = document.querySelector(".mensage-satisfactorio");
    const errorBox = document.querySelector(".mensage-error") || document.querySelector(".mensaje-error");
    const placeholder = document.querySelector(".placeholder-mensage");

    if (resultadoBox) resultadoBox.remove();
    if (errorBox) errorBox.remove();
    if (placeholder) placeholder.remove();

    // Mostrar mensaje vacío
    const visualContainer = document.querySelector(".visual-resultado");
    if (visualContainer) {
        visualContainer.innerHTML = `<div class="placeholder-mensage">Ingresa una expresión y presiona Enter</div>`;
    }
    }

    function backspace() {
        if (!expressionInput) return;
        const current = expressionInput.value;
        expressionInput.value = current.slice(0, -1);
        expressionInput.focus();
    }

    function clearHistory() {
        history = [];
        saveHistory();
        renderHistory();
    }

    // Exponer funciones al ámbito global para que los botones inline puedan usarlas
    window.appendToExpression = appendToExpression;
    window.clearExpression = clearExpression;
    window.backspace = backspace;
    window.clearHistory = clearHistory;

    // ===== EXTRA: ENTER EN LA CAJA ENVÍA EL FORMULARIO =====
    if (expressionInput && form) {
        expressionInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault(); // para que no meta un salto raro
                form.submit();
            }
        });
    }
    
        function createSparkles(button, event) {
        const rect = button.getBoundingClientRect();
        const originX = event.clientX - rect.left;
        const originY = event.clientY - rect.top;

        const sparklesCount = 6;

        for (let i = 0; i < sparklesCount; i++) {
            const sparkle = document.createElement("span");
            sparkle.className = "sparkle";

            // posición inicial donde se hizo click
            sparkle.style.left = originX + "px";
            sparkle.style.top = originY + "px";

            // desplazamiento aleatorio
            const angle = Math.random() * 2 * Math.PI;
            const distance = 20 + Math.random() * 20;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;

            sparkle.style.setProperty("--tx", dx + "px");
            sparkle.style.setProperty("--ty", dy + "px");

            button.appendChild(sparkle);

            sparkle.addEventListener("animationend", () => {
                sparkle.remove();
            });
        }
    }

});

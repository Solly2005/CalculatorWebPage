// --- DOM Nodes ---
const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
const themeToggle = document.getElementById('checkbox');
const themeLabel = document.getElementById('theme-label');

let currentExpression = '';

// --- Theme Toggle Logic ---
themeToggle.addEventListener('change', function (e) {
    if (e.target.checked) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeLabel.textContent = 'Dark';
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        themeLabel.textContent = 'Light';
    }
});

// --- Calculator Logic ---
function updateDisplay(value) {
    display.value = value;
}

function handleInput(input) {
    // Prevent starting with an operator (except minus)
    if (currentExpression === '' && ['+', '*', '/', '%'].includes(input)) return;

    currentExpression += input;
    updateDisplay(currentExpression);
}

function calculateResult() {
    if (!currentExpression) return;

    try {
        // Sanitize input: allow only numbers, math operators, and decimals
        const sanitized = currentExpression.replace(/[^-()\d/*+.%]/g, '');

        // Execute math string safely
        let result = new Function('return ' + sanitized)();

        // Handle floating point weirdness (e.g., 0.1 + 0.2 = 0.30000000000000004)
        result = Math.round(result * 100000000) / 100000000;

        currentExpression = String(result);
        updateDisplay(currentExpression);
    } catch (error) {
        updateDisplay('Error');
        currentExpression = '';
    }
}

function clearDisplay() {
    currentExpression = '';
    updateDisplay('0'); // Show 0 when empty
}

function deleteLastChar() {
    currentExpression = currentExpression.toString().slice(0, -1);
    updateDisplay(currentExpression || '0');
}

// --- Event Listeners: UI Buttons ---
buttons.forEach(button => {
    button.addEventListener('click', () => {
        const value = button.getAttribute('data-value');
        const action = button.getAttribute('data-action');

        if (value) {
            handleInput(value);
        } else if (action === 'calculate') {
            calculateResult();
        } else if (action === 'clear') {
            clearDisplay();
        } else if (action === 'delete') {
            deleteLastChar();
        }
    });
});

// --- Event Listeners: Physical Keyboard ---
document.addEventListener('keydown', (event) => {
    const key = event.key;

    // Numbers and Operators
    if (/[0-9+\-*/.%]/.test(key)) {
        event.preventDefault();
        handleInput(key);
    }
    // Calculate
    else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculateResult();
    }
    // Delete last character
    else if (key === 'Backspace') {
        event.preventDefault();
        deleteLastChar();
    }
    // Clear all
    else if (key === 'Escape') {
        event.preventDefault();
        clearDisplay();
    }
});

// Initialize display
clearDisplay();
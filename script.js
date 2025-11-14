// --- Utility Functions for Color Conversion ---

/**
 * Converts an HSL color value to RGB.
 * @param {number} h Hue (0-360)
 * @param {number} s Saturation (0-100)
 * @param {number} l Lightness (0-100)
 * @returns {number[]} RGB array [r, g, b] (0-255)
 */
function hslToRgb(h, s, l) {
    h /= 360;
    s /= 100;
    l /= 100;
    let r, g, b;

    if (s === 0) {
        r = g = b = l; // achromatic
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
 * Converts an RGB color array to Hex code.
 * @param {number[]} rgb Array [r, g, b] (0-255)
 * @returns {string} Hex code (e.g., #FFFFFF)
 */
function rgbToHex([r, g, b]) {
    const toHex = (c) => c.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Converts a Hex color code to HSL.
 * @param {string} hex Hex code (e.g., #FFFFFF)
 * @returns {number[]} HSL array [h, s, l] (h:0-360, s,l:0-100)
 */
function hexToHsl(hex) {
    // Remove # and parse to RGB
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return [0, 0, 0];

    let r = parseInt(result[1], 16) / 255,
        g = parseInt(result[2], 16) / 255,
        b = parseInt(result[3], 16) / 255;

    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0; // achromatic
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

// --- Color Theory Rule Functions ---

/**
 * Generates a color palette based on a specific color theory rule.
 * @param {number[]} hsl The base HSL color [h, s, l]
 * @param {string} rule The color rule ('complementary', 'analogous', 'triadic', 'monochromatic')
 * @returns {string[]} Array of Hex codes
 */
function generatePalette(hsl, rule) {
    let [h, s, l] = hsl;
    let palette = [rgbToHex(hslToRgb(h, s, l))]; // Start with the base color

    switch (rule) {
        case 'complementary':
            // Two-color scheme: base and 180° opposite
            palette.push(rgbToHex(hslToRgb((h + 180) % 360, s, l)));
            // Add two variations for contrast/support
            palette.push(rgbToHex(hslToRgb(h, Math.min(100, s + 15), Math.max(20, l - 15))));
            palette.push(rgbToHex(hslToRgb((h + 180) % 360, Math.max(20, s - 20), Math.min(80, l + 15))));
            break;

        case 'analogous':
            // Three colors next to each other (30° difference) + two variations
            palette.push(rgbToHex(hslToRgb((h + 30) % 360, s, l)));
            palette.push(rgbToToHex(hslToRgb((h - 30 + 360) % 360, s, l)));
            palette.push(rgbToHex(hslToRgb((h + 60) % 360, Math.min(100, s + 5), Math.max(20, l - 5))));
            palette.push(rgbToHex(hslToRgb((h - 60 + 360) % 360, Math.max(20, s - 5), Math.min(80, l + 5))));
            break;

        case 'triadic':
            // Three colors equally spaced (120° apart) + two variations
            palette.push(rgbToHex(hslToRgb((h + 120) % 360, s, l)));
            palette.push(rgbToHex(hslToRgb((h + 240) % 360, s, l)));
            // Add a lighter, desaturated version of one triadic color
            palette.push(rgbToHex(hslToRgb((h + 120) % 360, Math.max(20, s - 20), Math.min(80, l + 15))));
            // Add a darker, saturated version of the other triadic color
            palette.push(rgbToHex(hslToRgb((h + 240) % 360, Math.min(100, s + 10), Math.max(20, l - 10))));
            break;

        case 'monochromatic':
            // Same hue, varying saturation and lightness
            palette.push(rgbToHex(hslToRgb(h, Math.max(20, s - 20), l)));      // Less saturated
            palette.push(rgbToHex(hslToRgb(h, s, Math.min(90, l + 20))));     // Lighter
            palette.push(rgbToHex(hslToRgb(h, Math.min(100, s + 10), l)));    // More saturated
            palette.push(rgbToHex(hslToRgb(h, s, Math.max(10, l - 20))));     // Darker
            break;

        default:
            return palette; // Just the base color
    }
    return palette.slice(0, 5); // Ensure maximum of 5 colors
}

// --- Main Application Logic ---

const hexInput = document.getElementById('hexInput');
const ruleSelect = document.getElementById('ruleSelect');
const generateBtn = document.getElementById('generateBtn');
const paletteContainer = document.getElementById('paletteContainer');

/**
 * Validates the hex code input.
 * @param {string} hex The input string.
 * @returns {boolean} True if valid hex code.
 */
function isValidHex(hex) {
    return /^#?([0-9A-F]{6})$/i.test(hex);
}

/**
 * Renders the color palette to the DOM.
 * @param {string[]} palette Array of hex codes.
 */
function renderPalette(palette) {
    paletteContainer.innerHTML = '';
    palette.forEach(hex => {
        const swatch = document.createElement('div');
        swatch.className = 'color-swatch';
        swatch.style.backgroundColor = hex;
        swatch.dataset.hex = hex;

        // Determine text color for contrast (simple luminance approximation)
        const [r, g, b] = hslToRgb(...hexToHsl(hex));
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const textColor = luminance > 0.5 ? '#333' : 'white';

        const hexText = document.createElement('span');
        hexText.className = 'color-hex';
        hexText.style.color = textColor;
        hexText.textContent = hex;
        
        swatch.appendChild(hexText);
        paletteContainer.appendChild(swatch);

        // Add copy-to-clipboard functionality
        swatch.addEventListener('click', (e) => {
            const hexCode = e.currentTarget.dataset.hex;
            navigator.clipboard.writeText(hexCode).then(() => {
                // Simple visual feedback
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.8)';
                setTimeout(() => {
                    e.currentTarget.style.transform = '';
                    e.currentTarget.style.boxShadow = '';
                }, 300);
            }).catch(err => {
                console.error('Could not copy text: ', err);
            });
        });
    });
}

/**
 * Main function to generate and render the palette.
 */
function handleGenerate() {
    let hex = hexInput.value.trim().toUpperCase();

    // Prepend '#' if missing
    if (hex.length === 6 && !hex.startsWith('#')) {
        hex = '#' + hex;
    }

    if (!isValidHex(hex)) {
        alert('Please enter a valid 6-digit Hex Code (e.g., #1A2B3C).');
        return;
    }

    const rule = ruleSelect.value;
    const baseHsl = hexToHsl(hex);
    
    const newPalette = generatePalette(baseHsl, rule);
    renderPalette(newPalette);
}

// --- Event Listeners and Initialization ---
generateBtn.addEventListener('click', handleGenerate);

// Allow pressing Enter key in the input field
hexInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleGenerate();
    }
});

// Initial load
document.addEventListener('DOMContentLoaded', handleGenerate); // Generates a palette on page load
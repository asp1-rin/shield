const WORDS = ['orange', 'lemon', 'silver', 'cobalt', 'maple', 'cedar', 'azure', 'ember', 'quartz', 'ivory', 'mango', 'plum'];
export function generateCaptcha() {
    const word = WORDS[Math.floor(Math.random() * WORDS.length)];
    const num = Math.floor(Math.random() * 90) + 10;
    const display = `${word}-${num}`;
    return { display, answer: display.toLowerCase() };
}
export function checkCaptcha(input, answer) {
    return input.trim().toLowerCase() === answer;
}

const EMOJI_REGEX = /<a?:\w+:\d+>|\p{Extended_Pictographic}/gu;
export function isCapsFlood(content, minLength, ratio) {
    const letters = content.replace(/[^A-Za-z]/g, '');
    if (letters.length < minLength)
        return false;
    const upper = letters.replace(/[^A-Z]/g, '').length;
    return upper / letters.length >= ratio;
}
export function isEmojiFlood(content, max = 10) {
    const matches = content.match(EMOJI_REGEX);
    return !!matches && matches.length > max;
}

const EMOJI_REGEX = /<a?:\w+:\d+>|\p{Extended_Pictographic}/gu;

export function isCapsFlood(content: string, minLength: number, ratio: number): boolean {
  const letters = content.replace(/[^A-Za-z]/g, '');
  if (letters.length < minLength) return false;
  const upper = letters.replace(/[^A-Z]/g, '').length;
  return upper / letters.length >= ratio;
}

export function isEmojiFlood(content: string, max = 10): boolean {
  const matches = content.match(EMOJI_REGEX);
  return !!matches && matches.length > max;
}

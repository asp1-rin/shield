import { Guild, GuildVerificationLevel } from 'discord.js';
import { logger } from '../../core/logger.js';

const previousLevels = new Map<string, GuildVerificationLevel>();

export async function raiseVerification(guild: Guild): Promise<void> {
  if (previousLevels.has(guild.id)) return;
  previousLevels.set(guild.id, guild.verificationLevel);
  try {
    if (guild.verificationLevel < GuildVerificationLevel.High) {
      await guild.setVerificationLevel(GuildVerificationLevel.High, 'Shield: raid detected');
    }
  } catch (err) {
    logger.error({ err, guildId: guild.id }, 'failed to raise verification level');
  }
}

export async function restoreVerification(guild: Guild): Promise<void> {
  const previous = previousLevels.get(guild.id);
  if (previous === undefined) return;
  try {
    await guild.setVerificationLevel(previous, 'Shield: raid mode cooldown complete');
  } catch (err) {
    logger.error({ err, guildId: guild.id }, 'failed to restore verification level');
  }
  previousLevels.delete(guild.id);
}

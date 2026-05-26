export function isMassMention(message, maxUsers) {
    if (message.mentions.everyone)
        return true;
    const distinctUsers = new Set();
    message.mentions.users.forEach((u) => distinctUsers.add(u.id));
    if (distinctUsers.size > maxUsers)
        return true;
    if (message.mentions.roles.size > Math.max(2, maxUsers / 2))
        return true;
    return false;
}

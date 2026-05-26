if (process.env.DEPLOY_COMMANDS_ON_START === '1') {
  await import('./src/deploy-commands.js');
}

await import('./src/index.js');

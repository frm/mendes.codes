import * as migration_20261223_183702_start from './20261223_183702_start';

export const migrations = [
  {
    up: migration_20261223_183702_start.up,
    down: migration_20261223_183702_start.down,
    name: '20261223_183702_start'
  },
];

import * as migration_20261202_105433_initial from './20261202_105433_initial';

export const migrations = [
  {
    up: migration_20261202_105433_initial.up,
    down: migration_20261202_105433_initial.down,
    name: '20261202_105433_initial'
  },
];

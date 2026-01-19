#!/usr/bin/env node
import { Command } from 'commander';
import { createEatCommand } from './commands/eatCommand';

const program = new Command();

program.name('letter-eater').description('Letter eater CLI').version('1.0.0');

program.addCommand(createEatCommand());

program.parse();

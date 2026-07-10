import type { TermifyCommandId } from '../../domain/command';
import { COMMAND_METADATA } from './commandMetadata';

export interface CommandContribution {
  readonly id: TermifyCommandId;
  readonly title: string;
}

export const COMMAND_CONTRIBUTIONS: readonly CommandContribution[] = COMMAND_METADATA.map(
  (command) => ({
    id: command.id,
    title: command.title
  })
);

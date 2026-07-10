import { describe, expect, it } from 'vitest';

import {
  InvalidCommandArgumentError,
  TermifyError,
  UnknownPresetError,
  normalizeError
} from '../../src/application';

describe('Termify errors', () => {
  it('preserves known Termify errors during normalization', () => {
    const error = new UnknownPresetError('missing');

    expect(normalizeError(error)).toBe(error);
  });

  it('wraps generic Error objects', () => {
    const cause = new Error('boom');
    const normalized = normalizeError(cause);

    expect(normalized).toBeInstanceOf(TermifyError);
    expect(normalized.message).toBe('boom');
    expect(normalized.cause).toBe(cause);
  });

  it('creates specific command argument errors', () => {
    const error = new InvalidCommandArgumentError('Bad argument');

    expect(error.code).toBe('invalidCommandArgument');
    expect(error.message).toBe('Bad argument');
  });
});

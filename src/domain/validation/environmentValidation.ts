import type { ValidationIssue, ValidationResult } from './validationResult';

const ENVIRONMENT_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/u;

export function validateEnvironment(
  env: Readonly<Record<string, string | null>> | undefined
): ValidationResult {
  if (env === undefined) {
    return { valid: true, issues: [] };
  }

  const issues: ValidationIssue[] = [];
  for (const [key, value] of Object.entries(env)) {
    if (!ENVIRONMENT_NAME_PATTERN.test(key)) {
      issues.push({
        path: `env.${key}`,
        message: 'Environment variable names must be portable shell identifiers.',
        severity: 'error'
      });
    }

    if (typeof value === 'string' && value.includes('\u0000')) {
      issues.push({
        path: `env.${key}`,
        message: 'Environment variable values must not contain NUL bytes.',
        severity: 'error'
      });
    }
  }

  return {
    valid: !issues.some((issue) => issue.severity === 'error'),
    issues
  };
}

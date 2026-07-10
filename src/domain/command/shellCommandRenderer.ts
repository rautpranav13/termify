export function renderShellCommand(executable: string, args: readonly string[]): string {
  return [executable, ...args].map(quoteShellToken).join(' ');
}

export function quoteShellToken(value: string): string {
  if (/^[A-Za-z0-9_./:=@+-]+$/u.test(value)) {
    return value;
  }

  return `'${value.replaceAll("'", "'\"'\"'")}'`;
}

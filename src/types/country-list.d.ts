declare module 'country-list' {
  export function getName(code: string): string | undefined;
  export function overwrite(countries: { code: string; name: string }[]): void;
}

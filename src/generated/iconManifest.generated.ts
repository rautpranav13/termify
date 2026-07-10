export interface GeneratedIconManifestEntry {
  readonly id: string;
  readonly devicon: string;
  readonly variant: string;
  readonly codepoint: number;
  readonly fontCharacter: string;
}

export const GENERATED_ICON_FONT_PATH = './assets/icons/generated/termify-devicons.woff' as const;
export const GENERATED_ICON_MANIFEST = [
  {
    id: 'termify-git',
    devicon: 'git',
    variant: 'plain',
    codepoint: 57345,
    fontCharacter: '\\E001'
  },
  {
    id: 'termify-npm',
    devicon: 'npm',
    variant: 'plain',
    codepoint: 57346,
    fontCharacter: '\\E002'
  },
  {
    id: 'termify-pnpm',
    devicon: 'pnpm',
    variant: 'plain',
    codepoint: 57347,
    fontCharacter: '\\E003'
  },
  {
    id: 'termify-yarn',
    devicon: 'yarn',
    variant: 'original',
    codepoint: 57348,
    fontCharacter: '\\E004'
  },
  {
    id: 'termify-bun',
    devicon: 'bun',
    variant: 'plain',
    codepoint: 57349,
    fontCharacter: '\\E005'
  },
  {
    id: 'termify-flutter',
    devicon: 'flutter',
    variant: 'plain',
    codepoint: 57350,
    fontCharacter: '\\E006'
  },
  {
    id: 'termify-react',
    devicon: 'react',
    variant: 'original',
    codepoint: 57351,
    fontCharacter: '\\E007'
  },
  {
    id: 'termify-nextjs',
    devicon: 'nextjs',
    variant: 'plain',
    codepoint: 57352,
    fontCharacter: '\\E008'
  },
  {
    id: 'termify-angular',
    devicon: 'angular',
    variant: 'plain',
    codepoint: 57353,
    fontCharacter: '\\E009'
  },
  {
    id: 'termify-vuejs',
    devicon: 'vuejs',
    variant: 'plain',
    codepoint: 57354,
    fontCharacter: '\\E00A'
  },
  {
    id: 'termify-nodejs',
    devicon: 'nodejs',
    variant: 'plain',
    codepoint: 57355,
    fontCharacter: '\\E00B'
  },
  {
    id: 'termify-java',
    devicon: 'java',
    variant: 'plain',
    codepoint: 57356,
    fontCharacter: '\\E00C'
  },
  {
    id: 'termify-rust',
    devicon: 'rust',
    variant: 'original',
    codepoint: 57357,
    fontCharacter: '\\E00D'
  },
  {
    id: 'termify-go',
    devicon: 'go',
    variant: 'plain',
    codepoint: 57358,
    fontCharacter: '\\E00E'
  },
  {
    id: 'termify-docker',
    devicon: 'docker',
    variant: 'plain',
    codepoint: 57359,
    fontCharacter: '\\E00F'
  },
  {
    id: 'termify-kubernetes',
    devicon: 'kubernetes',
    variant: 'plain',
    codepoint: 57360,
    fontCharacter: '\\E010'
  },
  {
    id: 'termify-terraform',
    devicon: 'terraform',
    variant: 'plain',
    codepoint: 57361,
    fontCharacter: '\\E011'
  },
  {
    id: 'termify-amazonwebservices',
    devicon: 'amazonwebservices',
    variant: 'plain-wordmark',
    codepoint: 57362,
    fontCharacter: '\\E012'
  },
  {
    id: 'termify-firebase',
    devicon: 'firebase',
    variant: 'plain',
    codepoint: 57363,
    fontCharacter: '\\E013'
  },
  {
    id: 'termify-mongodb',
    devicon: 'mongodb',
    variant: 'plain',
    codepoint: 57364,
    fontCharacter: '\\E014'
  },
  {
    id: 'termify-postgresql',
    devicon: 'postgresql',
    variant: 'plain',
    codepoint: 57365,
    fontCharacter: '\\E015'
  },
  {
    id: 'termify-redis',
    devicon: 'redis',
    variant: 'plain',
    codepoint: 57366,
    fontCharacter: '\\E016'
  }
] as const satisfies readonly GeneratedIconManifestEntry[];

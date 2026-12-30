export const BRAND = {
  name: 'RAZETH',
  slogan: 'Precision in Engineering. Elegance in Design.',
  secondaryMessages: [
    'Engineering Beyond the Ordinary.',
    'Where Logic Meets Imagination.',
    'Architecting Complexity into Simplicity.',
    'Built with Purpose. Refined with Precision.',
  ],
  domain: 'razeth.com',
  appUrl: 'https://app.razeth.com',
  appLabel: 'app.razeth.com',
  hrdUrl: 'https://hr.razeth.com/login',
  hrdLabel: 'hr.razeth.com/login',
  githubUrl: 'https://github.com/Pizeth',
  githubHandle: 'Pizeth',
  // Configurable placeholders — replace with official contact endpoints when ready
  emailPlaceholder: 'hello@razeth.com',
  isEmailPlaceholder: true,
} as const;

export interface SubdomainEntry {
  id: string;
  host: string;
  name: string;
  description: string;
  href: string;
  badge: string;
  isCurrent?: boolean;
  external?: boolean;
}

export const SUBDOMAIN_FAMILY: SubdomainEntry[] = [
  {
    id: 'root',
    host: 'razeth.com',
    name: 'Razeth Hub',
    description: 'Engineering portfolio, interactive lab & visual identity',
    href: '#home',
    badge: 'Current',
    isCurrent: true,
  },
  {
    id: 'app',
    host: 'app.razeth.com',
    name: 'Razeth Workspace',
    description: 'Primary authenticated Razeth application hub',
    href: BRAND.appUrl,
    badge: 'App',
    external: true,
  },
  {
    id: 'hrd',
    host: 'hr.razeth.com/login',
    name: 'HRD Platform',
    description: 'Civil-service human resource & organization portal',
    href: BRAND.hrdUrl,
    badge: 'Live',
    external: true,
  },
  {
    id: 'auth',
    host: 'auth.razeth.com',
    name: 'Identity & SSO',
    description: 'Unified Better Auth, OAuth 2.0 & OIDC access gateway',
    href: 'https://auth.razeth.com',
    badge: 'SSO',
    external: true,
  },
  {
    id: 'pos',
    host: 'pos.razeth.com',
    name: 'Pharmacy & POS',
    description: 'Multi-store inventory, batch ledger & branch POS suite',
    href: 'https://pos.razeth.com',
    badge: 'SaaS',
    external: true,
  },
  {
    id: 'docs',
    host: 'docs.razeth.com',
    name: 'Architecture Notes',
    description: 'System design specs, TypeScript utilities & conventions',
    href: 'https://docs.razeth.com',
    badge: 'Docs',
    external: true,
  },
];

export interface LoginPortalEntry {
  id: string;
  title: string;
  host: string;
  description: string;
  href: string;
  badge: string;
  internalRoute?: '/login';
}

export const LOGIN_PORTALS: LoginPortalEntry[] = [
  {
    id: 'razeth-main-login',
    title: 'Razeth Main Sign In',
    host: 'razeth.com/login',
    description: 'Authenticate on razeth.com and continue to app.razeth.com',
    href: '/login',
    badge: 'Main',
    internalRoute: '/login',
  },
  {
    id: 'hrd-login',
    title: 'HRD Portal Sign In',
    host: 'hr.razeth.com/login',
    description: 'Sign in to the live HRD workspace',
    href: BRAND.hrdUrl,
    badge: 'Live',
  },
  {
    id: 'sso-login',
    title: 'Razeth Identity (SSO)',
    host: 'auth.razeth.com',
    description: 'Unified OIDC & Better Auth access',
    href: 'https://auth.razeth.com',
    badge: 'OIDC',
  },
  {
    id: 'pos-login',
    title: 'Pharmacy Console',
    host: 'pos.razeth.com',
    description: 'Branch POS & warehouse administration',
    href: 'https://pos.razeth.com',
    badge: 'Admin',
  },
];

export const HERO_PILLARS = [
  { index: '01', label: 'Architecture', statement: 'Systems that scale' },
  { index: '02', label: 'Engineering', statement: 'Precision by design' },
  { index: '03', label: 'Creativity', statement: 'Beyond convention' },
  { index: '04', label: 'Live Subdomain', statement: 'hr.razeth.com/login', href: BRAND.hrdUrl },
] as const;

export interface Trait {
  name: string;
  description: string;
}

export const WORKING_TRAITS: Trait[] = [
  {
    name: 'Analytical',
    description: 'Investigating underlying causes rather than patching surface symptoms.',
  },
  {
    name: 'Architecture-oriented',
    description: 'Designing how every boundary, contract, and module fits the whole system.',
  },
  {
    name: 'Detail-oriented',
    description: 'Treating edge cases, naming, proportions, and alignment as engineering standards.',
  },
  {
    name: 'Independent thinker',
    description: 'Evaluating conventions critically and adapting them to real operational needs.',
  },
  {
    name: 'Quality-conscious',
    description: 'Favoring correctness, maintainability, and long-term clarity over quick workarounds.',
  },
  {
    name: 'Creative craftsman',
    description: 'Pairing rigorous systems logic with intentional visual identity and motion.',
  },
];

export interface Principle {
  index: string;
  title: string;
  summary: string;
}

export const PHILOSOPHY_PRINCIPLES: Principle[] = [
  {
    index: '01',
    title: 'Architecture before implementation',
    summary: 'Model boundaries, data invariants, and ownership clearly before writing feature code.',
  },
  {
    index: '02',
    title: 'Precision over shortcuts',
    summary: 'Surface fixes create compounding debt; well-structured foundations stay predictable.',
  },
  {
    index: '03',
    title: 'Simplicity through understanding',
    summary: 'True clarity comes from mastering domain complexity, never hiding necessary behavior.',
  },
  {
    index: '04',
    title: 'Security by design',
    summary: 'Authentication, organizational isolation, and least-privilege access belong at the core.',
  },
  {
    index: '05',
    title: 'Maintainability as a priority',
    summary: 'Reusable modules and strong types make future evolution calm and deliberate.',
  },
  {
    index: '06',
    title: 'Creativity grounded in logic',
    summary: 'Expressive visuals and shaders should serve hierarchy, legibility, and purpose.',
  },
  {
    index: '07',
    title: 'Continuous refinement',
    summary: 'Verify assumptions against real implementations and iterate until proportions hold.',
  },
];

export interface ExpertiseDomain {
  index: string;
  title: string;
  focus: string;
  capabilities: string[];
}

export const EXPERTISE_DOMAINS: ExpertiseDomain[] = [
  {
    index: '01',
    title: 'Software Architecture',
    focus:
      'Structuring multi-domain applications with clear boundaries, modular services, and extensible conventions.',
    capabilities: [
      'Modular System Design',
      'Organizational Boundaries',
      'Domain Modeling',
      'Long-Term Maintainability',
    ],
  },
  {
    index: '02',
    title: 'Backend Engineering',
    focus:
      'Building reliable server-side services, relational schemas, and business logic engineered for edge cases.',
    capabilities: [
      'TypeScript',
      'NestJS',
      'Prisma ORM',
      'PostgreSQL',
      'Supabase',
      'REST APIs',
    ],
  },
  {
    index: '03',
    title: 'Frontend Engineering',
    focus:
      'Crafting reusable administrative interfaces, complex forms, and responsive data-intensive workflows.',
    capabilities: [
      'Next.js',
      'React',
      'Material UI',
      'React-Admin',
      'TanStack Table',
      'React Hook Form',
      'Jotai',
    ],
  },
  {
    index: '04',
    title: 'Identity & Security',
    focus:
      'Architecting modern authentication flows, isolated sessions, and multi-tenant authorization rules.',
    capabilities: [
      'Better Auth',
      'OAuth 2.0',
      'OpenID Connect',
      'Dynamic Providers',
      'RBAC',
      'Multi-Tenancy',
    ],
  },
  {
    index: '05',
    title: 'Data & Cloud Infrastructure',
    focus:
      'Combining relational integrity with resilient object storage, edge protection, and cloud deployment.',
    capabilities: [
      'Relational Modeling',
      'Centralized Registries',
      'Cloudflare R2',
      'Cloudflare Turnstile',
      'Supabase',
    ],
  },
  {
    index: '06',
    title: 'Creative Engineering',
    focus:
      'Exploring physically inspired graphics, symmetrical vector systems, and restrained interactive motion.',
    capabilities: [
      'Three.js',
      'WebGL & Shaders',
      'Atmospheric Scattering',
      'Orbital Visualization',
      'SVG Geometry',
    ],
  },
];

export type ProjectCategory = 'all' | 'systems' | 'infrastructure' | 'creative';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  domain: string;
  category: Exclude<ProjectCategory, 'all'>;
  stage: string;
  description: string;
  architecturalFocus: string;
  stack: string[];
  details: string[];
  schematic:
    | 'pharmacy'
    | 'hr'
    | 'auth'
    | 'frontend'
    | 'utilities'
    | 'graphics'
    | 'identity';
  externalLink?: { label: string; href: string };
}

export const PROJECT_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'systems', label: 'Enterprise Systems' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'creative', label: 'Graphics & Brand' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'pharmacy-platform',
    index: '01',
    title: 'Pharmacy Management Platform',
    domain: 'SaaS & Retail Operations',
    category: 'systems',
    stage: 'Ongoing Work',
    description:
      'A multi-store inventory and point-of-sale architecture covering warehouses, batch expiration tracking, dynamic product units, barcode/QR scanning, and role permissions.',
    architecturalFocus:
      'Modeling flexible unit conversions and batch-level inventory ledgers across independent branches and centralized warehouse operations.',
    stack: ['TypeScript', 'NestJS', 'Prisma ORM', 'PostgreSQL', 'Next.js'],
    details: [
      'Multi-store and warehouse stock separation with transfer traceability',
      'Expiration-aware inventory batches and dynamic unit conversion rules',
      'Point-of-sale workflows designed around barcode and QR lookup',
      'Permission boundaries tailored to branch roles and SaaS isolation',
    ],
    schematic: 'pharmacy',
  },
  {
    id: 'civil-service-hr',
    index: '02',
    title: 'Civil-Service HR Architecture',
    domain: 'Enterprise Identity & HRD',
    category: 'systems',
    stage: 'Architecture & Frontend Work',
    description:
      'High-level architecture for human resource systems spanning independent organizations, centralized personnel registries, employment history, and cross-organization authorization.',
    architecturalFocus:
      'Keeping organizational boundaries strict while maintaining a unified identity and historical record layer. Presented strictly at a conceptual level without implying official endorsement.',
    stack: ['Next.js', 'React', 'RBAC', 'PostgreSQL', 'Vercel'],
    details: [
      'Decoupled Next.js HRD frontend interface hosted separately on hr.razeth.com/login',
      'Independent organizational scopes linked to a centralized personnel registry',
      'Cross-organization employment history tracking with auditable transitions',
      'Authorization policies separating administrative visibility by entity boundary',
    ],
    schematic: 'hr',
    externalLink: {
      label: 'Open hr.razeth.com/login',
      href: BRAND.hrdUrl,
    },
  },
  {
    id: 'identity-auth',
    index: '03',
    title: 'Identity & Authentication Systems',
    domain: 'Security Architecture',
    category: 'infrastructure',
    stage: 'R&D & Implementation',
    description:
      'Exploration and architecture of modern authentication combining dynamic identity providers, hybrid auth flows, session lifecycles, and organization-scoped permissions.',
    architecturalFocus:
      'Decoupling credential verification from multi-tenant authorization so providers can evolve without rewriting downstream access rules.',
    stack: ['Better Auth', 'OAuth 2.0', 'OpenID Connect', 'Session Management'],
    details: [
      'Dynamic identity provider configuration across tenant boundaries',
      'Hybrid authentication strategies balancing usability and security invariants',
      'Structured session revocation and cross-subdomain cookie isolation',
      'Role-based and attribute-aware permission evaluation',
    ],
    schematic: 'auth',
  },
  {
    id: 'frontend-infra',
    index: '04',
    title: 'Reusable Frontend Infrastructure',
    domain: 'UI Systems & Ergonomics',
    category: 'infrastructure',
    stage: 'Ongoing Work',
    description:
      'Composable administrative interface primitives: custom data tables, schema-driven form inputs, accessible validation feedback, and predictable client state patterns.',
    architecturalFocus:
      'Eliminating boilerplate in complex back-office screens while preserving full control over interaction details, density, and visual consistency.',
    stack: ['React', 'Material UI', 'React-Admin', 'TanStack Table', 'React Hook Form', 'Jotai'],
    details: [
      'Reusable data table wrappers with sorting, filtering, and column control',
      'Composable form fields integrating consistent validation feedback',
      'Fine-grained state orchestration without global rerender cascades',
      'Consistent design-token architecture across administrative views',
    ],
    schematic: 'frontend',
  },
  {
    id: 'ts-utilities',
    index: '05',
    title: 'TypeScript Engineering Utilities',
    domain: 'Core Libraries',
    category: 'infrastructure',
    stage: 'Ongoing Work',
    description:
      'Focused, zero-bloat utility modules covering duration parsing, localized formatting, strict type guards, and predictable handling of ambiguous edge cases.',
    architecturalFocus:
      'Designing small, deterministic APIs with explicit error boundaries and strong compile-time guarantees.',
    stack: ['TypeScript', 'Parsing', 'Localization', 'Type Safety'],
    details: [
      'Human-readable duration parser supporting compound and decimal inputs',
      'Deterministic normalization into exact time units and compact strings',
      'Edge-case handling for invalid tokens, overflow, and localization rules',
      'Pure, composable functions tested against real-world inputs',
    ],
    schematic: 'utilities',
  },
  {
    id: 'experimental-graphics',
    index: '06',
    title: 'Experimental Digital Graphics',
    domain: 'Creative Engineering',
    category: 'creative',
    stage: 'Exploration',
    description:
      'Real-time planetary rendering, physically inspired atmospheric scattering, orbital visualization, GLSL shaders, and precision SVG lighting experiments.',
    architecturalFocus:
      'Translating physical lighting equations and geometric ratios into smooth, restrained browser visuals.',
    stack: ['Three.js', 'WebGL', 'GLSL', 'SVG', 'CSS Motion'],
    details: [
      'Procedural planetary globes with surface relief and terminator scattering',
      'Custom Fresnel atmospheric halo shaders with crimson twilight falloff',
      'Inclined orbital ring systems and metallic PBR reflection tuning',
      'Software-WebGL pacing and reduced-motion graceful fallbacks',
    ],
    schematic: 'graphics',
  },
  {
    id: 'razeth-identity',
    index: '07',
    title: 'Razeth Visual Identity',
    domain: 'Brand & Vector Geometry',
    category: 'creative',
    stage: 'Brand System',
    description:
      'Development of a symmetrical, geometric monogram integrating the letter R inside an A-shaped architectural frame, paired with an obsidian, platinum, and crimson palette.',
    architecturalFocus:
      'Balancing razor-sharp symmetry, optical spacing, and restrained metallic contrast so the symbol scales cleanly from favicon to display centerpiece.',
    stack: ['SVG Geometry', 'Symmetry Grids', 'Design Tokens', 'Typography'],
    details: [
      'Symmetrical A-frame structural monogram integrating an internal R form',
      '75 / 20 / 5 visual ratio across Obsidian, Platinum, and Crimson tones',
      'Dual-theme token parity between dark obsidian and light platinum surfaces',
      'Modular logo slot ready for direct replacement with original vector artwork',
    ],
    schematic: 'identity',
  },
];

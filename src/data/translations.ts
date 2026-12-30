export type Locale = 'en' | 'km' | 'fr';

export const LOCALE_OPTIONS: Array<{ code: Locale; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'km', short: 'KM', label: 'ភាសាខ្មែរ' },
  { code: 'fr', short: 'FR', label: 'Français' },
];

export interface Translations {
  nav: {
    about: string;
    expertise: string;
    projects: string;
    lab: string;
    playground: string;
    contact: string;
    searchPlaceholder: string;
    searchEmpty: string;
    searchHint: string;
    searchGroups: {
      section: string;
      project: string;
      expertise: string;
      principle: string;
    };
    themeToLight: string;
    themeToDark: string;
    themeLabelLight: string;
    themeLabelDark: string;
    languageLabel: string;
    sitemap: string;
    sitemapTitle: string;
    sitemapSubtitle: string;
    currentSite: string;
    login: string;
    loginTitle: string;
    loginSubtitle: string;
  };
  hero: {
    headline: string;
    subcopy: string;
    slogan: string;
    primaryCta: string;
    secondaryCta: string;
    globeHint: string;
    pillars: Array<{ index: string; label: string; statement: string }>;
  };
  about: {
    eyebrow: string;
    headline: string;
    p1: string;
    p2: string;
    p3: string;
    philosophyEyebrow: string;
    philosophyHeadline: string;
    philosophySub: string;
  };
  expertise: {
    eyebrow: string;
    headline: string;
    subcopy: string;
  };
  projects: {
    eyebrow: string;
    headline: string;
    subcopy: string;
    filters: {
      all: string;
      systems: string;
      infrastructure: string;
      creative: string;
    };
    inspectBrief: string;
    architecturalFocus: string;
    close: string;
  };
  lab: {
    eyebrow: string;
    headline: string;
    subcopy: string;
    tabs: {
      atmosphere: string;
      geometry: string;
      duration: string;
      blueprint: string;
      gundam: string;
    };
  };
  playground: {
    eyebrow: string;
    headline: string;
    subcopy: string;
    hint: string;
    slapShot: string;
    sourceCode: string;
    recentDrafts: string;
    hide: string;
    tabs: {
      pond: string;
      activities: string;
      customize: string;
      history: string;
    };
  };
  contact: {
    eyebrow: string;
    headline: string;
    subcopy: string;
    github: string;
    hrdSubdomain: string;
    email: string;
    placeholderTag: string;
    copy: string;
    copied: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    send: string;
    sendAnother: string;
    noteConfig: string;
    errName: string;
    errEmail: string;
    errMessage: string;
    successTitlePrefix: string;
    successBody: string;
  };
  footer: {
    copyright: string;
    github: string;
  };
  loginPage: {
    backHome: string;
    eyebrow: string;
    headline: string;
    subcopy: string;
    routeLabel: string;
    otherPortals: string;
    signInTitle: string;
    signInSubtitle: string;
    setupTitle: string;
    setupSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    signInButton: string;
    signingIn: string;
    setupButton: string;
    settingUp: string;
    redirectingTitle: string;
    redirectingBody: string;
    continueNow: string;
    signOutStay: string;
    errEmail: string;
    errPasswordLength: string;
    errPasswordMismatch: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    nav: {
      about: 'About',
      expertise: 'Expertise',
      projects: 'Projects',
      lab: 'Lab',
      playground: 'Playground',
      contact: 'Contact',
      searchPlaceholder: 'Search site…',
      searchEmpty: 'No matching sections, projects, or skills.',
      searchHint: 'Type to jump to any section, project, or domain.',
      searchGroups: {
        section: 'Section',
        project: 'Project',
        expertise: 'Expertise',
        principle: 'Principle',
      },
      themeToLight: 'Switch to Platinum light theme',
      themeToDark: 'Switch to Obsidian dark theme',
      themeLabelLight: 'Obsidian',
      themeLabelDark: 'Platinum',
      languageLabel: 'Select language',
      sitemap: 'Sitemap',
      sitemapTitle: 'Razeth Subdomain Family',
      sitemapSubtitle: 'Connected platforms across razeth.com',
      currentSite: 'Current',
      login: 'Login',
      loginTitle: 'Razeth Access',
      loginSubtitle: 'Choose a workspace portal to sign in',
    },
    hero: {
      headline: 'Engineering beyond the ordinary.',
      subcopy:
        'I explore the intersection of software architecture, intelligent systems, and refined digital experiences — transforming complex ideas into purposeful, scalable solutions.',
      slogan: 'Precision in Engineering. Elegance in Design.',
      primaryCta: 'Explore My Work',
      secondaryCta: 'Discover My Philosophy',
      globeHint: 'Drag sphere to inspect orbital inclination',
      pillars: [
        { index: '01', label: 'Architecture', statement: 'Systems that scale' },
        { index: '02', label: 'Engineering', statement: 'Precision by design' },
        { index: '03', label: 'Creativity', statement: 'Beyond convention' },
        { index: '04', label: 'Live Subdomain', statement: 'hr.razeth.com/login' },
      ],
    },
    about: {
      eyebrow: '01. About & Perspective',
      headline: 'Software as both architecture and craftsmanship.',
      p1: 'I approach engineering as the disciplined balance of structure, clarity, and visual harmony. Rather than chasing superficial fixes or isolated features, I focus on how data models, security boundaries, and interface systems hold together as a coherent whole.',
      p2: 'I prefer conclusions tested against real implementations over assumptions or dogma. Every project is an iterative dialogue between analytical rigor — inspecting edge cases, invariants, and naming — and creative ambition expressed through geometry, typography, and motion.',
      p3: 'Simplicity matters, but never at the expense of correctness or architectural depth.',
      philosophyEyebrow: 'Engineering Philosophy',
      philosophyHeadline: 'Architecting complexity into simplicity.',
      philosophySub:
        'Seven core principles guiding architecture reviews, system design, and visual refinement across ongoing work.',
    },
    expertise: {
      eyebrow: '02. Technical Identity',
      headline: 'Six domains across architecture, systems, and craft.',
      subcopy:
        'Focused on full-stack engineering with strong architectural ownership, organized by discipline rather than disconnected logos.',
    },
    projects: {
      eyebrow: '03. Selected Work',
      headline: 'Systems, architecture, and ongoing explorations.',
      subcopy:
        'Areas of active engineering, conceptual architecture, and visual experimentation. Select any entry to inspect its technical focus.',
      filters: {
        all: 'All Work',
        systems: 'Enterprise Systems',
        infrastructure: 'Infrastructure',
        creative: 'Graphics & Brand',
      },
      inspectBrief: 'Inspect brief',
      architecturalFocus: 'Architectural focus',
      close: 'Close',
    },
    lab: {
      eyebrow: '04. Razeth Lab',
      headline: 'Where logic meets visual experimentation.',
      subcopy:
        'Interactive client-side studies drawn directly from ongoing graphics, geometry, and TypeScript utility explorations.',
      tabs: {
        atmosphere: 'Atmospheric Scatter',
        geometry: 'Monogram Ratios',
        duration: 'Duration Parser',
        blueprint: 'GN-001R Blueprint',
        gundam: 'MBF-GN01R Suit',
      },
    },
    playground: {
      eyebrow: '05. Playground',
      headline: 'A quiet frozen pond while you think.',
      subcopy:
        'Integrated live from Skatepad (Christmas-Text-Area) — write a note, tap the ice, trigger winter activities, switch palettes, or toggle synthesized frost audio.',
      hint: 'Leave the box empty to watch seven winter friends skate, fish, build an igloo, and trim the tree.',
      slapShot: 'Slap shot',
      sourceCode: 'Source',
      recentDrafts: 'Recent drafts',
      hide: 'Hide',
      tabs: {
        pond: 'Pond',
        activities: 'Activities',
        customize: 'Customize',
        history: 'History',
      },
    },
    contact: {
      eyebrow: '06. Contact',
      headline: "Let's build something meaningful.",
      subcopy:
        'Reach out to discuss architecture, complex systems engineering, or collaborative projects.',
      github: 'GitHub',
      hrdSubdomain: 'HRD Application Subdomain',
      email: 'Email',
      placeholderTag: '(placeholder)',
      copy: 'Copy',
      copied: 'Copied',
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@domain.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Share context on what you are building or exploring.',
      send: 'Send Message',
      sendAnother: 'Send another note',
      noteConfig: 'Configure endpoints in src/data/razethData.ts',
      errName: 'Please enter your name.',
      errEmail: 'Please enter a valid email address.',
      errMessage: 'Please include at least a brief message (10+ characters).',
      successTitlePrefix: 'Message validated for',
      successBody:
        "Thanks for writing. Wire this form's submit handler to your preferred email or API route when publishing",
    },
    footer: {
      copyright: '© 2026 Razeth',
      github: 'GitHub',
    },
    loginPage: {
      backHome: 'Back to razeth.com',
      eyebrow: 'RAZETH · ACCESS GATEWAY',
      headline: 'Sign in to your Razeth workspace.',
      subcopy:
        'Verify your credentials on razeth.com. Once authenticated, you will be redirected directly to app.razeth.com.',
      routeLabel: 'Post-authentication destination',
      otherPortals: 'Other subdomain portals',
      signInTitle: 'Account Sign In',
      signInSubtitle: 'Enter your Razeth credentials to continue to app.razeth.com.',
      setupTitle: 'Initialize Workspace Access',
      setupSubtitle:
        'First-time setup: claim the initial owner email and password to activate sign-in on this instance.',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@razeth.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      signInButton: 'Sign In to app.razeth.com',
      signingIn: 'Verifying credentials…',
      setupButton: 'Create Owner Access & Sign In',
      settingUp: 'Securing credentials…',
      redirectingTitle: 'Authentication verified',
      redirectingBody: 'Redirecting you securely to app.razeth.com…',
      continueNow: 'Open app.razeth.com now',
      signOutStay: 'Cancel & Sign out',
      errEmail: 'Please enter a valid email address.',
      errPasswordLength: 'Password must be at least 8 characters.',
      errPasswordMismatch: 'Passwords do not match.',
    },
  },
  km: {
    nav: {
      about: 'អំពី',
      expertise: 'ជំនាញ',
      projects: 'គម្រោង',
      lab: 'ពិសោធន៍',
      playground: 'កន្លែងលេង',
      contact: 'ទំនាក់ទំនង',
      searchPlaceholder: 'ស្វែងរក…',
      searchEmpty: 'មិនមានលទ្ធផលត្រូវគ្នាទេ។',
      searchHint: 'វាយពាក្យដើម្បីលោតទៅផ្នែក គម្រោង ឬជំនាញ។',
      searchGroups: {
        section: 'ផ្នែក',
        project: 'គម្រោង',
        expertise: 'ជំនាញ',
        principle: 'គោលការណ៍',
      },
      themeToLight: 'ប្ដូរទៅផ្ទៃភ្លឺ Platinum',
      themeToDark: 'ប្ដូរទៅផ្ទៃងងឹត Obsidian',
      themeLabelLight: 'Obsidian',
      themeLabelDark: 'Platinum',
      languageLabel: 'ជ្រើសរើសភាសា',
      sitemap: 'ផែនទីគេហទំព័រ',
      sitemapTitle: 'ប្រព័ន្ធគេហទំព័រ Razeth',
      sitemapSubtitle: 'ដែនរងដែលតភ្ជាប់ក្នុង razeth.com',
      currentSite: 'បច្ចុប្បន្ន',
      login: 'ចូលគណនី',
      loginTitle: 'ការចូលប្រើប្រាស់ Razeth',
      loginSubtitle: 'ជ្រើសរើសប្រព័ន្ធដើម្បីចូលគណនី',
    },
    hero: {
      headline: 'វិស្វកម្មលើសពីធម្មតា។',
      subcopy:
        'ខ្ញុំស្វែងយល់ពីចំណុចប្រសព្វរវាងស្ថាបត្យកម្មសូហ្វវែរ ប្រព័ន្ធឆ្លាតវៃ និងបទពិសោធន៍ឌីជីថលដ៏ប្រណិត — បំប្លែងគំនិតស្មុគស្មាញទៅជាដំណោះស្រាយមានគោលបំណង និងអាចពង្រីកបាន។',
      slogan: 'ភាពច្បាស់លាស់ក្នុងវិស្វកម្ម។ ភាពប្រណិតក្នុងការរចនា។',
      primaryCta: 'មើលស្នាដៃរបស់ខ្ញុំ',
      secondaryCta: 'ស្វែងយល់ពីទស្សនវិជ្ជា',
      globeHint: 'អូសភពផែនដីដើម្បីពិនិត្យមុំគន្លង',
      pillars: [
        { index: '01', label: 'ស្ថាបត្យកម្ម', statement: 'ប្រព័ន្ធដែលអាចពង្រីកបាន' },
        { index: '02', label: 'វិស្វកម្ម', statement: 'ភាពច្បាស់លាស់ដោយការរចនា' },
        { index: '03', label: 'ភាពច្នៃប្រឌិត', statement: 'លើសពីទម្លាប់ធម្មតា' },
        { index: '04', label: 'Subdomain ផ្ទាល់', statement: 'hr.razeth.com/login' },
      ],
    },
    about: {
      eyebrow: '01. អំពី & ទស្សនៈ',
      headline: 'សូហ្វវែរជាទាំងស្ថាបត្យកម្ម និងសិប្បកម្ម។',
      p1: 'ខ្ញុំចាត់ទុកវិស្វកម្មជាតុល្យភាពប្រកបដោយវិន័យរវាងរចនាសម្ព័ន្ធ ភាពច្បាស់លាស់ និងភាពស៊ីសង្វាក់គ្នានៃរូបភាព។ ជាជាងដោះស្រាយបញ្ហាលើផ្ទៃខាងក្រៅ ខ្ញុំផ្ដោតលើរបៀបដែលទិន្នន័យ សុវត្ថិភាព និងផ្ទៃប្រើប្រាស់ភ្ជាប់គ្នាជាប្រព័ន្ធតែមួយ។',
      p2: 'ខ្ញុំចូលចិត្តលទ្ធផលដែលបានសាកល្បងលើការអនុវត្តពិតប្រាកដ ជាជាងការសន្និដ្ឋាន។ រាល់គម្រោងគឺជាការសន្ទនារវាងការវិភាគយ៉ាងម៉ត់ចត់ និងគំនិតច្នៃប្រឌិត។',
      p3: 'ភាពសាមញ្ញពិតជាសំខាន់ ប៉ុន្តែមិនត្រូវបាត់បង់ភាពត្រឹមត្រូវ ឬជម្រៅស្ថាបត្យកម្មឡើយ។',
      philosophyEyebrow: 'ទស្សនវិជ្ជាវិស្វកម្ម',
      philosophyHeadline: 'បំប្លែងភាពស្មុគស្មាញឱ្យក្លាយជាសាមញ្ញ។',
      philosophySub:
        'គោលការណ៍ស្នូលទាំងប្រាំពីរដែលដឹកនាំការពិនិត្យស្ថាបត្យកម្ម ការរចនាប្រព័ន្ធ និងការកែលម្អ។',
    },
    expertise: {
      eyebrow: '02. អត្តសញ្ញាណបច្ចេកទេស',
      headline: 'វិស័យទាំងប្រាំមួយក្នុងស្ថាបត្យកម្ម ប្រព័ន្ធ និងសិប្បកម្ម។',
      subcopy:
        'ផ្ដោតលើវិស្វកម្ម full-stack ជាមួយការទទួលខុសត្រូវលើស្ថាបត្យកម្មប្រព័ន្ធ។',
    },
    projects: {
      eyebrow: '03. ស្នាដៃជ្រើសរើស',
      headline: 'ប្រព័ន្ធ ស្ថាបត្យកម្ម និងការស្រាវជ្រាវបន្ត។',
      subcopy:
        'វិស័យវិស្វកម្មសកម្ម ស្ថាបត្យកម្មគោលគំនិត និងការពិសោធន៍រូបភាព។ ចុចលើធាតុណាមួយដើម្បីមើលព័ត៌មានលម្អិត។',
      filters: {
        all: 'ទាំងអស់',
        systems: 'ប្រព័ន្ធសហគ្រាស',
        infrastructure: 'ហេដ្ឋារចនាសម្ព័ន្ធ',
        creative: 'ក្រាហ្វិក & ម៉ាក',
      },
      inspectBrief: 'ពិនិត្យលម្អិត',
      architecturalFocus: 'ចំណុចផ្ដោតស្ថាបត្យកម្ម',
      close: 'បិទ',
    },
    lab: {
      eyebrow: '04. មន្ទីរពិសោធន៍ Razeth',
      headline: 'កន្លែងដែលតក្កវិជ្ជាជួបការពិសោធន៍រូបភាព។',
      subcopy:
        'ការសិក្សាអន្តរកម្មខាង client-side ពីការស្រាវជ្រាវក្រាហ្វិក ធរណីមាត្រ និង TypeScript។',
      tabs: {
        atmosphere: 'បរិយាកាស',
        geometry: 'សមាមាត្រម៉ូណូក្រាម',
        duration: 'បំប្លែងថិរវេលា',
        blueprint: 'គំនូរបច្ចេកទេស GN-001R',
        gundam: 'ម៉ូឌែល MBF-GN01R',
      },
    },
    playground: {
      eyebrow: '05. កន្លែងលេង',
      headline: 'ស្រះទឹកកកស្ងប់ស្ងាត់ពេលអ្នកគិត។',
      subcopy:
        'ភ្ជាប់ផ្ទាល់ពី Skatepad (Christmas-Text-Area) — សរសេរកំណត់ត្រា ចុចលើទឹកកក បើកសកម្មភាពរដូវរងា ប្ដូរពណ៌ ឬបើកសំឡេងទឹកកក។',
      hint: 'ទុកប្រអប់ទទេដើម្បីមើលមិត្តរដូវរងាទាំងប្រាំពីរលេងស្គី ស្ទូចត្រី និងតុបតែងដើមឈើ។',
      slapShot: 'វាយកូនគោល',
      sourceCode: 'កូដប្រភព',
      recentDrafts: 'សេចក្ដីព្រាងថ្មីៗ',
      hide: 'លាក់',
      tabs: {
        pond: 'ស្រះទឹកកក',
        activities: 'សកម្មភាព',
        customize: 'កែតម្រូវ',
        history: 'ប្រវត្តិ',
      },
    },
    contact: {
      eyebrow: '06. ទំនាក់ទំនង',
      headline: 'រួមគ្នាបង្កើតអ្វីដែលមានន័យ។',
      subcopy: 'ទាក់ទងដើម្បីពិភាក្សាអំពីស្ថាបត្យកម្ម ប្រព័ន្ធស្មុគស្មាញ ឬគម្រោងសហការ។',
      github: 'GitHub',
      hrdSubdomain: 'គេហទំព័ររង HRD',
      email: 'អ៊ីមែល',
      placeholderTag: '(គំរូ)',
      copy: 'ចម្លង',
      copied: 'បានចម្លង',
      nameLabel: 'ឈ្មោះ',
      namePlaceholder: 'ឈ្មោះរបស់អ្នក',
      emailLabel: 'អ៊ីមែល',
      emailPlaceholder: 'you@domain.com',
      messageLabel: 'សារ',
      messagePlaceholder: 'ចែករំលែកព័ត៌មានអំពីអ្វីដែលអ្នកកំពុងបង្កើត។',
      send: 'ផ្ញើសារ',
      sendAnother: 'ផ្ញើសារម្ដងទៀត',
      noteConfig: 'កំណត់អាសយដ្ឋានក្នុង src/data/razethData.ts',
      errName: 'សូមបញ្ចូលឈ្មោះរបស់អ្នក។',
      errEmail: 'សូមបញ្ចូលអ៊ីមែលដែលត្រឹមត្រូវ។',
      errMessage: 'សូមសរសេរសារយ៉ាងតិច ១០ តួអក្សរ។',
      successTitlePrefix: 'បានផ្ទៀងផ្ទាត់សារសម្រាប់',
      successBody: 'អរគុណសម្រាប់ការទំនាក់ទំនង។ ភ្ជាប់ទម្រង់នេះទៅ API អ៊ីមែលរបស់អ្នកនៅពេលផ្សព្វផ្សាយ',
    },
    footer: {
      copyright: '© 2026 Razeth',
      github: 'GitHub',
    },
    loginPage: {
      backHome: 'ត្រឡប់ទៅ razeth.com',
      eyebrow: 'RAZETH · ច្រកចូលប្រព័ន្ធ',
      headline: 'ចូលប្រើប្រាស់ប្រព័ន្ធ Razeth របស់អ្នក។',
      subcopy:
        'ផ្ទៀងផ្ទាត់គណនីរបស់អ្នកលើ razeth.com។ បន្ទាប់ពីជោគជ័យ អ្នកនឹងត្រូវបានបញ្ជូនបន្តទៅ app.razeth.com ដោយស្វ័យប្រវត្តិ។',
      routeLabel: 'គោលដៅបន្ទាប់ពីចូលគណនី',
      otherPortals: 'ប្រព័ន្ធដែនរងផ្សេងទៀត',
      signInTitle: 'ចូលគណនី',
      signInSubtitle: 'បញ្ចូលព័ត៌មានគណនី Razeth ដើម្បីបន្តទៅ app.razeth.com។',
      setupTitle: 'កំណត់គណនីម្ចាស់ដំបូង',
      setupSubtitle:
        'ការដំឡើងលើកដំបូង៖ កំណត់អ៊ីមែល និងពាក្យសម្ងាត់ម្ចាស់ដើម្បីបើកការចូលប្រើប្រាស់។',
      emailLabel: 'អាសយដ្ឋានអ៊ីមែល',
      emailPlaceholder: 'you@razeth.com',
      passwordLabel: 'ពាក្យសម្ងាត់',
      passwordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់',
      confirmPasswordLabel: 'បញ្ជាក់ពាក្យសម្ងាត់',
      confirmPasswordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់ម្ដងទៀត',
      signInButton: 'ចូលទៅកាន់ app.razeth.com',
      signingIn: 'កំពុងផ្ទៀងផ្ទាត់…',
      setupButton: 'បង្កើតគណនី និងចូលប្រើប្រាស់',
      settingUp: 'កំពុងរក្សាទុកសុវត្ថិភាព…',
      redirectingTitle: 'ការផ្ទៀងផ្ទាត់ជោគជ័យ',
      redirectingBody: 'កំពុងបញ្ជូនអ្នកទៅកាន់ app.razeth.com…',
      continueNow: 'បើក app.razeth.com ឥឡូវនេះ',
      signOutStay: 'បោះបង់ និងចាកចេញ',
      errEmail: 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលដែលត្រឹមត្រូវ។',
      errPasswordLength: 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ។',
      errPasswordMismatch: 'ពាក្យសម្ងាត់មិនដូចគ្នាទេ។',
    },
  },
  fr: {
    nav: {
      about: 'À propos',
      expertise: 'Expertise',
      projects: 'Projets',
      lab: 'Labo',
      playground: 'Terrain',
      contact: 'Contact',
      searchPlaceholder: 'Rechercher…',
      searchEmpty: 'Aucun résultat correspondant.',
      searchHint: 'Tapez pour accéder à une section, un projet ou un domaine.',
      searchGroups: {
        section: 'Section',
        project: 'Projet',
        expertise: 'Expertise',
        principle: 'Principe',
      },
      themeToLight: 'Passer au thème clair Platinum',
      themeToDark: 'Passer au thème sombre Obsidian',
      themeLabelLight: 'Obsidian',
      themeLabelDark: 'Platinum',
      languageLabel: 'Choisir la langue',
      sitemap: 'Plan du site',
      sitemapTitle: 'Écosystème Razeth',
      sitemapSubtitle: 'Sous-domaines connectés sur razeth.com',
      currentSite: 'Actuel',
      login: 'Connexion',
      loginTitle: 'Accès Razeth',
      loginSubtitle: 'Choisissez un portail pour vous connecter',
    },
    hero: {
      headline: "L'ingénierie au-delà de l'ordinaire.",
      subcopy:
        "J'explore la rencontre de l'architecture logicielle, des systèmes intelligents et d'expériences numériques raffinées — transformant des idées complexes en solutions durables et évolutives.",
      slogan: "Précision en ingénierie. Élégance dans le design.",
      primaryCta: 'Explorer mes travaux',
      secondaryCta: 'Découvrir ma philosophie',
      globeHint: 'Faites glisser le globe pour incliner l’orbite',
      pillars: [
        { index: '01', label: 'Architecture', statement: 'Systèmes évolutifs' },
        { index: '02', label: 'Ingénierie', statement: 'Précision par conception' },
        { index: '03', label: 'Créativité', statement: 'Au-delà des conventions' },
        { index: '04', label: 'Sous-domaine', statement: 'hr.razeth.com/login' },
      ],
    },
    about: {
      eyebrow: '01. À propos & Perspective',
      headline: 'Le logiciel comme architecture et artisanat.',
      p1: "J'aborde l'ingénierie comme un équilibre discipliné entre structure, clarté et harmonie visuelle. Plutôt que des correctifs superficiels, je veille à la cohérence globale des modèles de données, de la sécurité et des interfaces.",
      p2: "Je privilégie les conclusions vérifiées sur des implémentations réelles plutôt que les suppositions. Chaque projet unit rigueur analytique et ambition créative.",
      p3: "La simplicité compte, mais jamais au détriment de l'exactitude ou de la profondeur.",
      philosophyEyebrow: 'Philosophie d’ingénierie',
      philosophyHeadline: 'Transformer la complexité en simplicité.',
      philosophySub:
        'Sept principes directeurs guidant les revues d’architecture, la conception et l’affinement visuel.',
    },
    expertise: {
      eyebrow: '02. Identité technique',
      headline: 'Six domaines mêlant architecture, systèmes et design.',
      subcopy:
        'Orienté ingénierie full-stack à forte maîtrise architecturale, structuré par discipline.',
    },
    projects: {
      eyebrow: '03. Travaux sélectionnés',
      headline: 'Systèmes, architectures et explorations en cours.',
      subcopy:
        "Domaines d'ingénierie active, d'architecture conceptuelle et d'expérimentation visuelle.",
      filters: {
        all: 'Tout',
        systems: 'Systèmes',
        infrastructure: 'Infrastructure',
        creative: 'Graphisme & Marque',
      },
      inspectBrief: 'Voir la fiche',
      architecturalFocus: 'Focus architectural',
      close: 'Fermer',
    },
    lab: {
      eyebrow: '04. Laboratoire Razeth',
      headline: 'Là où la logique rencontre l’expérimentation visuelle.',
      subcopy:
        'Études interactives côté client issues de recherches en graphisme, géométrie et utilitaires TypeScript.',
      tabs: {
        atmosphere: 'Diffusion atmosphérique',
        geometry: 'Proportions du monogramme',
        duration: 'Analyseur de durée',
        blueprint: 'Plan GN-001R',
        gundam: 'Modèle MBF-GN01R',
      },
    },
    playground: {
      eyebrow: '05. Terrain de jeu',
      headline: 'Un étang gelé paisible pendant que vous pensez.',
      subcopy:
        'Intégré en direct depuis Skatepad (Christmas-Text-Area) — écrivez une note, touchez la glace, déclenchez des activités hivernales ou activez l’audio synthétisé.',
      hint: 'Laissez le champ vide pour observer sept amis d’hiver patiner, pêcher et décorer le sapin.',
      slapShot: 'Lancer frappé',
      sourceCode: 'Source',
      recentDrafts: 'Brouillons récents',
      hide: 'Masquer',
      tabs: {
        pond: 'Étang',
        activities: 'Activités',
        customize: 'Personnaliser',
        history: 'Historique',
      },
    },
    contact: {
      eyebrow: '06. Contact',
      headline: 'Construisons quelque chose d’essentiel.',
      subcopy:
        "Écrivez-moi pour échanger sur l'architecture, les systèmes complexes ou des collaborations.",
      github: 'GitHub',
      hrdSubdomain: 'Sous-domaine HRD',
      email: 'E-mail',
      placeholderTag: '(indicatif)',
      copy: 'Copier',
      copied: 'Copié',
      nameLabel: 'Nom',
      namePlaceholder: 'Votre nom',
      emailLabel: 'E-mail',
      emailPlaceholder: 'vous@domaine.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Décrivez ce que vous construisez ou explorez.',
      send: 'Envoyer',
      sendAnother: 'Envoyer un autre message',
      noteConfig: 'Configurer les adresses dans src/data/razethData.ts',
      errName: 'Veuillez saisir votre nom.',
      errEmail: 'Veuillez saisir une adresse e-mail valide.',
      errMessage: 'Veuillez écrire au moins 10 caractères.',
      successTitlePrefix: 'Message validé pour',
      successBody:
        'Merci pour votre message. Reliez ce formulaire à votre service e-mail lors de la mise en ligne de',
    },
    footer: {
      copyright: '© 2026 Razeth',
      github: 'GitHub',
    },
    loginPage: {
      backHome: 'Retour à razeth.com',
      eyebrow: 'RAZETH · PORTAIL D’ACCÈS',
      headline: 'Connectez-vous à votre espace Razeth.',
      subcopy:
        'Vérifiez vos identifiants sur razeth.com. Une fois authentifié, vous serez redirigé directement vers app.razeth.com.',
      routeLabel: 'Destination après connexion',
      otherPortals: 'Autres portails de sous-domaines',
      signInTitle: 'Connexion au compte',
      signInSubtitle: 'Saisissez vos identifiants Razeth pour accéder à app.razeth.com.',
      setupTitle: 'Initialiser l’accès propriétaire',
      setupSubtitle:
        'Premier démarrage : définissez l’e-mail et le mot de passe initiaux pour activer la connexion.',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'vous@razeth.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: 'Saisissez votre mot de passe',
      confirmPasswordLabel: 'Confirmer le mot de passe',
      confirmPasswordPlaceholder: 'Ressaisissez votre mot de passe',
      signInButton: 'Se connecter à app.razeth.com',
      signingIn: 'Vérification en cours…',
      setupButton: 'Créer l’accès et se connecter',
      settingUp: 'Sécurisation des identifiants…',
      redirectingTitle: 'Authentification confirmée',
      redirectingBody: 'Redirection sécurisée vers app.razeth.com…',
      continueNow: 'Ouvrir app.razeth.com maintenant',
      signOutStay: 'Annuler et se déconnecter',
      errEmail: 'Veuillez saisir une adresse e-mail valide.',
      errPasswordLength: 'Le mot de passe doit contenir au moins 8 caractères.',
      errPasswordMismatch: 'Les mots de passe ne correspondent pas.',
    },
  },
};

export type PareLocale = 'es-MX' | 'en';

export interface PareDeliverable {
  id: string;
  category: { es: string; en: string };
  title: { es: string; en: string };
  description: { es: string; en: string };
  image: string;
  aspect: 'wide' | 'tall' | 'square';
}

export interface PareWorkflowStage {
  id: string;
  label: { es: string; en: string };
  title: { es: string; en: string };
  detail: { es: string; en: string };
  promptSample: { es: string; en: string };
  image: string;
  statusTag: { es: string; en: string };
}

export interface PareToolIntegration {
  id: string;
  name: string;
  icon: string;
  role: { es: string; en: string };
  detail: { es: string; en: string };
  command?: string;
  status: { es: string; en: string };
}

export const PARE_DELIVERABLES: PareDeliverable[] = [
  {
    id: 'web',
    category: { es: 'Sitios web', en: 'Websites' },
    title: {
      es: 'Arquitectura editorial y páginas de lanzamiento',
      en: 'Editorial architecture and launch pages',
    },
    description: {
      es: 'Maquetación responsiva, tipografía controlada y código limpio listo para publicar.',
      en: 'Responsive layout, disciplined typography, and clean publish-ready code.',
    },
    image: '/community-templates/open-design-landing.webp',
    aspect: 'wide',
  },
  {
    id: 'app-ui',
    category: { es: 'Interfaces de aplicaciones', en: 'App interfaces' },
    title: {
      es: 'Flujos móviles y pantallas de producto',
      en: 'Mobile flows and product screens',
    },
    description: {
      es: 'Pantallas reales con estados de carga, navegación táctil y jerarquía consistente.',
      en: 'Real screens with loading states, touch navigation, and consistent hierarchy.',
    },
    image: '/community-templates/mobile-flow.webp',
    aspect: 'tall',
  },
  {
    id: 'dashboards',
    category: { es: 'Dashboards', en: 'Dashboards' },
    title: {
      es: 'Paneles operativos con lectura inmediata',
      en: 'Operational dashboards built for clarity',
    },
    description: {
      es: 'Tablas, métricas y controles sin saturación visual ni tarjetas repetitivas.',
      en: 'Tables, metrics, and controls without visual clutter or repetitive cards.',
    },
    image: '/community-templates/dashboard.webp',
    aspect: 'wide',
  },
  {
    id: 'decks',
    category: { es: 'Presentaciones', en: 'Presentations' },
    title: {
      es: 'Decks de dirección creativa y propuestas',
      en: 'Creative direction decks and proposals',
    },
    description: {
      es: 'Láminas con ritmo editorial, listas para presentar a clientes o equipos directivos.',
      en: 'Editorial slides ready to present to clients or leadership teams.',
    },
    image: '/community-templates/pitch-deck.webp',
    aspect: 'square',
  },
  {
    id: 'identity',
    category: { es: 'Identidad visual y piezas sociales', en: 'Visual identity & social' },
    title: {
      es: 'Sistemas gráficos y carruseles de marca',
      en: 'Graphic systems and brand carousels',
    },
    description: {
      es: 'Composición coherente para campañas, portafolios y entregables sociales.',
      en: 'Cohesive composition for campaigns, portfolios, and social deliverables.',
    },
    image: '/community-templates/social-carousel.jpg',
    aspect: 'square',
  },
  {
    id: 'motion',
    category: { es: 'Motion design', en: 'Motion design' },
    title: {
      es: 'Secuencias animadas con HyperFrames',
      en: 'Animated sequences with HyperFrames',
    },
    description: {
      es: 'Composiciones HTML con línea de tiempo exportables desde el estudio.',
      en: 'Timeline-driven HTML motion compositions exportable from the Studio.',
    },
    image: '/community-templates/hyperframes.webp',
    aspect: 'wide',
  },
];

export const PARE_WORKFLOW_STAGES: PareWorkflowStage[] = [
  {
    id: 'brief',
    label: { es: 'Describe tu idea', en: 'Describe your idea' },
    title: {
      es: 'Parte de un brief real, en tu idioma',
      en: 'Start from a real brief, in your language',
    },
    detail: {
      es: 'Define audiencia, tono, referencias y sistema de diseño antes de generar una sola pantalla.',
      en: 'Set audience, tone, references, and design system before generating a single screen.',
    },
    promptSample: {
      es: 'Diseña la portada editorial de un estudio digital en español con jerarquía tipográfica clara, paleta mineral y vista previa navegable.',
      en: 'Design an editorial digital studio landing page with clear typographic hierarchy, mineral palette, and navigable preview.',
    },
    image: '/community-templates/open-design-landing.webp',
    statusTag: { es: 'Brief estructurado', en: 'Structured brief' },
  },
  {
    id: 'draft',
    label: { es: 'Crea la primera versión', en: 'Build the first draft' },
    title: {
      es: 'Recibe un artefacto navegable, no un boceto plano',
      en: 'Get a navigable artifact, not a flat mockup',
    },
    detail: {
      es: 'El estudio construye archivos reales y los abre al instante en vista previa aislada.',
      en: 'The Studio builds real files and opens them immediately in a sandboxed preview.',
    },
    promptSample: {
      es: 'Generando panel operativo, tokens de color y componentes interactivos en vista previa…',
      en: 'Generating operational dashboard, color tokens, and interactive components in live preview…',
    },
    image: '/community-templates/dashboard.webp',
    statusTag: { es: 'Vista previa viva', en: 'Live preview' },
  },
  {
    id: 'refine',
    label: { es: 'Revisa y perfecciona', en: 'Review and refine' },
    title: {
      es: 'Ajusta tipografía, espaciado y contenido con precisión',
      en: 'Adjust typography, spacing, and copy with precision',
    },
    detail: {
      es: 'Señala cualquier elemento en el lienzo o pide un cambio puntual sin perder lo que ya funciona.',
      en: 'Point to any element on the canvas or ask for a targeted change without losing what works.',
    },
    promptSample: {
      es: 'Reduce el espacio superior del bloque de catálogo, sube el contraste del cuerpo y alinea las tarjetas al margen izquierdo.',
      en: 'Tighten the top spacing of the catalog block, raise body contrast, and align cards to the left edge.',
    },
    image: '/community-templates/live-artifact.webp',
    statusTag: { es: 'Edición dirigida', en: 'Directed editing' },
  },
  {
    id: 'deliver',
    label: { es: 'Comparte o entrega', en: 'Share or deliver' },
    title: {
      es: 'Exporta archivos listos para desarrollo o presentación',
      en: 'Export files ready for handoff or presentation',
    },
    detail: {
      es: 'Descarga el proyecto completo, comparte vistas de revisión o continúa el trabajo en tu flujo habitual.',
      en: 'Download the full project, share review views, or continue inside your existing workflow.',
    },
    promptSample: {
      es: 'Proyecto exportado con código limpio, recursos optimizados y sistema de diseño documentado.',
      en: 'Project exported with clean code, optimized assets, and documented design system.',
    },
    image: '/community-templates/workspace-cover.webp',
    statusTag: { es: 'Entrega lista', en: 'Ready to deliver' },
  },
];

export const PARE_TOOLS: PareToolIntegration[] = [
  {
    id: 'claude',
    name: 'Claude',
    icon: '/agent-icons/claude.svg',
    role: { es: 'Claude Code y Claude Desktop vía MCP', en: 'Claude Code & Claude Desktop via MCP' },
    detail: {
      es: 'Conecta tu entorno de Claude para inspeccionar proyectos, abrir artefactos y crear nuevas iteraciones con el servidor MCP de Open Design.',
      en: 'Connect your Claude client to inspect projects, open artifacts, and create new iterations via Open Design MCP.',
    },
    command: 'od mcp install claude --print',
    status: { es: 'Compatible vía MCP local', en: 'Supported via local MCP' },
  },
  {
    id: 'codex',
    name: 'Codex',
    icon: '/agent-icons/codex.svg',
    role: { es: 'Agente local CLI + registro MCP', en: 'Local CLI agent + MCP registration' },
    detail: {
      es: 'Ejecuta flujos de diseño directamente con Codex CLI y sincroniza herramientas autorizadas sin sobrescribir tu configuración.',
      en: 'Run design flows directly with Codex CLI and sync authorized tools without overwriting your config.',
    },
    command: 'od mcp install codex --print',
    status: { es: 'Compatible vía CLI y MCP', en: 'Supported via CLI & MCP' },
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    icon: '/agent-icons/amr.svg',
    role: { es: 'Conexión remota MCP sobre HTTPS', en: 'Remote MCP bridge over HTTPS' },
    detail: {
      es: 'Puente remoto autenticado para listar proyectos autorizados, consultar detalles y crear proyectos nuevos con permisos mínimos.',
      en: 'Authenticated remote gateway to list authorized projects, inspect details, and create projects with least-privilege scopes.',
    },
    status: { es: 'Puente configurado · registro externo pendiente', en: 'Gateway configured · external app listing pending' },
  },
  {
    id: 'server-model',
    name: 'Modelo del servidor',
    icon: '/agent-icons/opencode.svg',
    role: { es: 'Infraestructura controlada por el propietario', en: 'Owner-controlled infrastructure' },
    detail: {
      es: 'Usa el modelo ya conectado en tu servidor a través de las rutas autorizadas sin contratar proveedores adicionales.',
      en: 'Uses the model already connected on your server through authorized routes without adding new providers.',
    },
    status: { es: 'Conectado por configuración del estudio', en: 'Connected via studio configuration' },
  },
];

export const PARE_COPY = {
  es: {
    skipToContent: 'Saltar al contenido',
    nav: {
      studio: 'Estudio',
      process: 'Proceso',
      systems: 'Sistemas',
      tools: 'Herramientas',
      openStudio: 'Abrir estudio',
      switchLang: 'EN',
      switchLangLabel: 'Switch to English',
    },
    hero: {
      skipIntro: 'Saltar intro',
      replayIntro: 'Repetir intro',
      headline: 'Tu criterio. Tu diseño.',
      support: 'De la idea al diseño final.',
      subDetail: 'Estudio de diseño en español sobre Open Design. Pasa del brief al entregable sin perder dirección creativa.',
      primaryCta: 'Abrir estudio',
      secondaryCta: 'Explorar posibilidades',
      scrollHint: 'Explorar',
    },
    studioSection: {
      heading: 'Un espacio para crear.',
      body: 'PARÉ conserva intacto el motor de Open Design: proyectos, vista previa viva, sistemas de diseño y edición directa, envueltos en una experiencia pensada para diseñadores en México y Latinoamérica.',
      primaryCta: 'Abrir estudio',
      highlights: [
        'Proyectos reales con archivos navegables',
        'Vista previa aislada en escritorio y móvil',
        'Sistemas de diseño reutilizables en cada entrega',
      ],
    },
    workflowSection: {
      heading: 'Así se crea con PARÉ.',
      body: 'Cuatro pasos claros para pasar de una instrucción en español a una pieza lista para revisión o entrega.',
    },
    deliverablesSection: {
      heading: '¿Qué vamos a crear hoy?',
      body: 'Ejemplos reales compatibles con el estudio: cada proyecto adopta su propia dirección de arte, sin plantillas repetidas.',
      cta: 'Crear en el estudio',
    },
    designSystemSection: {
      heading: 'Tu identidad, en cada proyecto.',
      body: 'Define tipografía, color, espaciado y reglas de marca en un archivo DESIGN.md vivo. El estudio incluye un catálogo de referencia de Open Design y te permite crear tus propios sistemas.',
      tabTokens: 'Paleta y tipo',
      tabRules: 'Reglas de marca',
      tabPreview: 'Aplicación en proyecto',
      catalogNote: 'El catálogo base proviene de Open Design; tus sistemas propios viven en tu espacio de trabajo.',
    },
    refineSection: {
      heading: 'El diseño no termina en la primera versión.',
      body: 'Edita texto, márgenes, color y composición directamente sobre el proyecto. Compara el primer borrador contra la versión afinada.',
      beforeLabel: 'Primera versión',
      afterLabel: 'Versión afinada',
      beforeNote: 'Jerarquía plana, contraste bajo y bloques sin ritmo.',
      afterNote: 'Escala editorial definida, márgenes ópticos parejos y acción principal clara.',
      toggleHint: 'Alternar vista',
    },
    skillsSection: {
      heading: 'Amplía tu forma de trabajar.',
      body: 'Activa habilidades de diseño, revisión visual y empaquetado directamente dentro del estudio. Todo el control técnico permanece disponible cuando lo necesites.',
      items: [
        {
          title: 'Habilidades de oficio',
          desc: 'Reglas reutilizables para presentaciones, interfaces, identidad y documentos editoriales.',
        },
        {
          title: 'Revisión con equipo',
          desc: 'Comparte vistas locales o enlaces configurados en tu infraestructura; la colaboración en nube depende del servidor conectado.',
        },
        {
          title: 'Exportación limpia',
          desc: 'Descarga HTML, paquetes de proyecto y piezas listas para entregar sin dependencia de caja negra.',
        },
      ],
    },
    toolsSection: {
      heading: 'Conecta tus herramientas de trabajo.',
      body: 'Trabaja con el modelo conectado en tu servidor o enlaza clientes compatibles como Claude y Codex mediante MCP.',
    },
    quoteSection: {
      quote: '“La perfección se alcanza, no cuando no hay nada más que añadir, sino cuando no queda nada más que quitar.”',
      author: 'Antoine de Saint-Exupéry',
    },
    finalCta: {
      heading: 'Tu próximo diseño empieza aquí.',
      body: 'Abre el estudio en español y crea tu primer proyecto en minutos.',
      primaryCta: 'Abrir estudio',
      secondaryCta: 'Ver configuración de herramientas',
    },
    footer: {
      tagline: 'PARÉ, el estudio de diseño mexicano.',
      help: 'Ayuda',
      privacy: 'Privacidad',
      terms: 'Términos',
      attribution: 'Construido sobre Open Design (Apache-2.0). Identidad, experiencia en español y envoltura de estudio por PARÉ.',
    },
  },
  en: {
    skipToContent: 'Skip to content',
    nav: {
      studio: 'Studio',
      process: 'Process',
      systems: 'Systems',
      tools: 'Tools',
      openStudio: 'Open Studio',
      switchLang: 'ES',
      switchLangLabel: 'Cambiar a español',
    },
    hero: {
      skipIntro: 'Skip intro',
      replayIntro: 'Replay intro',
      headline: 'Your judgment. Your design.',
      support: 'From idea to finished design.',
      subDetail: 'A Spanish-first design studio distribution built on Open Design. Move from brief to finished deliverable while keeping creative direction.',
      primaryCta: 'Open Studio',
      secondaryCta: 'Explore possibilities',
      scrollHint: 'Explore',
    },
    studioSection: {
      heading: 'A space built to create.',
      body: 'PARÉ preserves the full Open Design engine underneath — projects, live preview, design systems, and direct editing — wrapped in a clear, intentional studio experience.',
      primaryCta: 'Open Studio',
      highlights: [
        'Real projects with navigable files',
        'Sandboxed desktop and mobile preview',
        'Reusable design systems across deliverables',
      ],
    },
    workflowSection: {
      heading: 'How you create with PARÉ.',
      body: 'Four clear stages from a natural brief to a finished deliverable ready for review or handoff.',
    },
    deliverablesSection: {
      heading: 'What are we creating today?',
      body: 'Real studio-supported formats: every project earns its own art direction instead of repeating one template.',
      cta: 'Create in Studio',
    },
    designSystemSection: {
      heading: 'Your identity, in every project.',
      body: 'Define typography, color, spacing, and brand rules in a living DESIGN.md. Open Design ships a reference catalog while your own brand systems stay in your workspace.',
      tabTokens: 'Palette & type',
      tabRules: 'Brand rules',
      tabPreview: 'Applied preview',
      catalogNote: 'Base reference systems come from Open Design; your custom brand systems live in your workspace.',
    },
    refineSection: {
      heading: 'Design never ends at the first draft.',
      body: 'Refine copy, spacing, color, and hierarchy directly inside the project. Compare the initial draft against the sharpened composition.',
      beforeLabel: 'First draft',
      afterLabel: 'Refined version',
      beforeNote: 'Flat hierarchy, low contrast, and uneven block rhythm.',
      afterNote: 'Editorial type scale, balanced optical edges, and one clear primary action.',
      toggleHint: 'Toggle view',
    },
    skillsSection: {
      heading: 'Extend the way you work.',
      body: 'Activate craft skills, review workflows, and export formats inside the Studio. Full technical depth remains available whenever you want it.',
      items: [
        {
          title: 'Craft skills',
          desc: 'Reusable instructions for decks, interfaces, visual systems, and editorial documents.',
        },
        {
          title: 'Team review',
          desc: 'Share local previews or links on your own infrastructure; cloud collaboration depends on the connected server.',
        },
        {
          title: 'Clean export',
          desc: 'Download HTML, project bundles, and production-ready deliverables with zero lock-in.',
        },
      ],
    },
    toolsSection: {
      heading: 'Your tools. Your process.',
      body: 'Work with your connected server model or link supported clients like Claude and Codex through MCP.',
    },
    quoteSection: {
      quote: '“Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.”',
      author: 'Antoine de Saint-Exupéry',
    },
    finalCta: {
      heading: 'Your next design starts here.',
      body: 'Open the Studio and take your next brief to a finished visual deliverable.',
      primaryCta: 'Open Studio',
      secondaryCta: 'View tool setup',
    },
    footer: {
      tagline: 'PARÉ — The Mexican Design Studio.',
      help: 'Help',
      privacy: 'Privacy',
      terms: 'Terms',
      attribution: 'Built on Open Design (Apache-2.0). Brand identity, Spanish-first experience, and studio wrapper by PARÉ.',
    },
  },
} as const;

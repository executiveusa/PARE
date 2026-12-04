export function PareNoScriptFallback() {
  return (
    <noscript>
      <div
        style={{
          minHeight: '100vh',
          background: '#f4f1ea',
          color: '#141413',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          padding: '64px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: '20px',
        }}
      >
        <div style={{ fontSize: '56px', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.05, marginBottom: '12px' }}>
          PAR<span style={{ color: '#b84a27' }}>É</span>
        </div>
        <h1 style={{ margin: 0, fontSize: '36px', fontWeight: 600, letterSpacing: '-0.03em' }}>
          Tu criterio. Tu diseño.
        </h1>
        <p style={{ margin: 0, fontSize: '18px', color: '#5c5852', maxWidth: '520px', lineHeight: 1.6 }}>
          De la idea al diseño final. Estudio de diseño en español sobre Open Design.
        </p>
        <a
          href="/projects"
          style={{
            display: 'inline-block',
            padding: '14px 32px',
            borderRadius: '9999px',
            background: '#141413',
            color: '#f4f1ea',
            fontWeight: 600,
            textDecoration: 'none',
            fontSize: '15px',
          }}
        >
          Abrir estudio
        </a>
        <blockquote
          style={{
            margin: '32px 0 0',
            maxWidth: '560px',
            fontSize: '16px',
            color: '#5c5852',
            lineHeight: 1.6,
          }}
        >
          “La perfección se alcanza, no cuando no hay nada más que añadir, sino cuando no queda nada más que quitar.” — Antoine de Saint-Exupéry
        </blockquote>
      </div>
    </noscript>
  );
}

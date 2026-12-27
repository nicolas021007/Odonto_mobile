type LogoMeloProps = {
  className?: string;
  titulo?: string;
  variante?: 'header' | 'hero';
};

/** Logo vetorial oficial do protótipo (sem CDN, sem HTML injetado). */
export function LogoMelo({
  className,
  titulo = 'Melo Odontologia',
  variante = 'header',
}: LogoMeloProps) {
  if (variante === 'hero') {
    return (
      <svg
        className={className}
        viewBox="0 0 360 104"
        fill="none"
        role="img"
        aria-label={titulo}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M16 20 C42 32, 74 32, 100 20 L100 32 C74 44, 42 44, 16 32 Z" fill="#5EB546" />
        <path d="M16 36 C42 48, 74 48, 100 36 L100 86 L82 86 L82 62 L34 62 L34 86 L16 86 Z" fill="#1B6B32" />
        <text
          x="116"
          y="62"
          fill="#1B6B32"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontWeight="700"
          fontSize="46"
          letterSpacing="3.5"
        >
          MELO
        </text>
        <text
          x="118"
          y="85"
          fill="#1B6B32"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
          fontSize="14"
          letterSpacing="5"
        >
          ODONTOLOGIA
        </text>
      </svg>
    );
  }

  return (
    <svg
      className={className}
      viewBox="0 0 340 92"
      fill="none"
      role="img"
      aria-label={titulo}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M10 16 C35 28, 65 28, 90 16 L90 27 C65 39, 35 39, 10 27 Z" fill="#5EB546" />
      <path d="M10 31 C35 43, 65 43, 90 31 L90 80 L73 80 L73 58 L27 58 L27 80 L10 80 Z" fill="#1B6B32" />
      <text
        x="105"
        y="57"
        fill="#1B6B32"
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontWeight="700"
        fontSize="43"
        letterSpacing="3"
      >
        MELO
      </text>
      <text
        x="107"
        y="79"
        fill="#1B6B32"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        fontSize="13.5"
        letterSpacing="4.6"
      >
        ODONTOLOGIA
      </text>
    </svg>
  );
}

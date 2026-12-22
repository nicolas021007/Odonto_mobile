type LogoMeloProps = {
  className?: string;
  titulo?: string;
};

export function LogoMelo({ className, titulo = 'Melo Odontologia' }: LogoMeloProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 96"
      role="img"
      aria-label={titulo}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="melo-verde" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B6B32" />
          <stop offset="100%" stopColor="#5EB546" />
        </linearGradient>
      </defs>
      <g fill="none" fillRule="evenodd">
        <path
          d="M52 14c-14.36 0-26 11.64-26 26 0 10.2 5.87 19.03 14.42 23.3L46 82c.86 2.38 3.12 3.96 5.65 3.96h.7c2.53 0 4.79-1.58 5.65-3.96l5.58-18.7C72.13 59.03 78 50.2 78 40c0-14.36-11.64-26-26-26Z"
          fill="url(#melo-verde)"
        />
        <path
          d="M44 38c0-4.42 3.58-8 8-8s8 3.58 8 8c0 3.04-1.7 5.68-4.2 7.03L54 55h-4l-1.8-9.97A7.99 7.99 0 0 1 44 38Z"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />
        <text
          x="96"
          y="48"
          fill="#1B6B32"
          fontFamily="'Plus Jakarta Sans', Inter, sans-serif"
          fontSize="34"
          fontWeight="700"
          letterSpacing="1"
        >
          MELO
        </text>
        <text
          x="96"
          y="72"
          fill="#1E2420"
          fontFamily="Inter, sans-serif"
          fontSize="15"
          fontWeight="600"
          letterSpacing="5"
        >
          ODONTOLOGIA
        </text>
      </g>
    </svg>
  );
}

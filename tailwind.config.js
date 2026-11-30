import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta institucional SEDEDE Chuquisaca (deportiva)
        brand: {
          900: '#5A0B17',
          800: '#7A0F1F',
          700: '#9F1327', // rojo institucional oscuro (footer, textos fuertes)
          600: '#C41230', // rojo primario (botones, acentos, navbar)
          500: '#DC2B45',
          100: '#FBE4E7',
          50: '#FDF3F4',
        },
        navyflag: '#1E3A8A', // azul de detalle (franja bandera)
        ink: '#1F2937',
        paper: '#F2EFE7',   // blanco hueso / marfil cálido de fondo general
        bone: '#EAE5D9',    // contraste suave secundario en marfil
        surface: '#FAF8F3', // blanco cálido para tarjetas y paneles
      },
      backgroundColor: {
        white: '#FAF8F3',
        slate: {
          ...colors.slate,
          50: '#F2EFE7',
          100: '#EAE5D9',
        },
        gray: {
          ...colors.gray,
          50: '#F2EFE7',
          100: '#EAE5D9',
        },
      },
      gradientColorStops: {
        white: '#FAF8F3',
        slate: {
          ...colors.slate,
          50: '#F2EFE7',
          100: '#EAE5D9',
        },
        gray: {
          ...colors.gray,
          50: '#F2EFE7',
          100: '#EAE5D9',
        },
      },
      fontFamily: {
        display: ['"Libre Franklin"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}

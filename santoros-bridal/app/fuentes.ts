import local from 'next/font/local';

/** Ibarra Real Nova: tipo español del siglo XVIII, con una eñe a la altura de la palabra. */
export const serif = local({
  variable: '--fuente-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  src: [
    { path: './fonts/ibarra-real-nova-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibarra-real-nova-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/ibarra-real-nova-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
});

export const sans = local({
  variable: '--fuente-sans',
  display: 'swap',
  adjustFontFallback: 'Arial',
  src: [{ path: './fonts/albert-sans-latin-wght-normal.woff2', weight: '100 900', style: 'normal' }],
});

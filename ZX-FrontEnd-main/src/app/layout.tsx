import { AuthProvider } from '@/components/AuthProvider';
import { ThemeProvider } from '@/components/theme-provider';
import { MSWProvider } from '@/mocks/MSWcomponents';

import type { Metadata } from 'next';

import './globals.css';

// server-side MSW 설정
if (
  process.env.NEXT_RUNTIME === 'nodejs' &&
  process.env.NEXT_ENV !== 'production' &&
  process.env.MSW_ENABLED !== 'false'
) {
  console.log('서버 사이드 MSW 설정');
  const { server } = await import('@/mocks/http');
  server.listen();
}

export const metadata: Metadata = {
  title: 'Zisik Edu',
  description: '지식 교육 플랫폼',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="bg-background antialiased">
        <MSWProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AuthProvider>{children}</AuthProvider>
          </ThemeProvider>
        </MSWProvider>
      </body>
    </html>
  );
}

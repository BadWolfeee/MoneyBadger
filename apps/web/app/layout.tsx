import '../app/globals.css';
import { ThemeProvider } from '../components/theme-provider';
import { TopNav } from '../components/layout/top-nav';
import { Sidebar } from '../components/layout/sidebar';

export const metadata = {
  title: 'MoneyBadger',
  description: 'Next.js 15 app router starter',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="min-h-screen grid grid-rows-[auto_1fr]">
            <TopNav />
            <div className="grid grid-cols-[240px_1fr]">
              <Sidebar />
              <main className="p-6">{children}</main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sileo";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryProvider } from "@/core/providers/query-provider";
import { AuthSessionProvider } from "@/features/auth/components/auth-session-provider";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Avenoir",
    template: "%s · Avenoir",
  },
  description: "Planifiez votre semaine et celle de votre équipe.",
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <body className="min-h-full">
        <QueryProvider>
          <AuthSessionProvider>
            <ThemeProvider>
              <MotionProvider>
                <TooltipProvider>
                  {children}
                  <Toaster />
                </TooltipProvider>
              </MotionProvider>
            </ThemeProvider>
          </AuthSessionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

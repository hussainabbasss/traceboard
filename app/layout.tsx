import type { Metadata } from "next";
import "./globals.css";

import { AppClerkProvider } from "@/components/clerk-provider-boundary";

export const metadata: Metadata = {
  title: "Traceboard",
  description: "Collaborative workspace for AI-ready markdown context files",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark h-full antialiased"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col"
        suppressHydrationWarning
      >
        <AppClerkProvider>{children}</AppClerkProvider>
      </body>
    </html>
  );
}

import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource-variable/schibsted-grotesk";
import "./globals.css";
import { Toaster } from "sonner";
import ChatWidget from "@/components/ChatWidget";

export const metadata = {
  title: { default: "Bechedaw.com | Buy and sell pre-owned goods", template: "%s | Bechedaw.com" },
  description:
    "Bechedaw.com is a verified community marketplace in Bangladesh for pre-owned goods, with moderated listings and secure payments.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
        <ChatWidget />
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}

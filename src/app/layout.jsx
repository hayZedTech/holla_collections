import { Ancizar_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const ancizarSans = Ancizar_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ancizar-sans",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Holla Collections — Your One-Stop Shop for Everyday Essentials",
    template: "%s | Holla Collections",
  },
  description:
    "Quality Products | Affordable Prices | Global Trends. Direct from China to Nigeria — Fashion, Shoes, Bags, Jewellery, Beauty, Home Appliances, Gadgets & more.",
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('holla_collections_theme_v1');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${ancizarSans.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-[#060D1B] text-slate-900 dark:text-white font-sans">
        <ThemeProvider>
          <WishlistProvider>
            <CartProvider>
              {children}
              <Toaster
                position="top-right"
                richColors
                toastOptions={{
                  style: {
                    fontFamily: "var(--font-ancizar-sans), sans-serif",
                  },
                }}
              />
            </CartProvider>
          </WishlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

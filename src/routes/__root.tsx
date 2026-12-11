import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import heroV3Css from "../styles/hero-v3.css?url";

import { reportLovableError } from "../lib/lovable-error-reporting";
import { GlassEngine } from "@/glass/GlassEngine";
import { GLASS_BOOT_SCRIPT } from "@/glass/quality";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Alan Alves — Sites, Sistemas e Robôs de WhatsApp com IA" },
      { name: "description", content: "Alan Alves cria sites profissionais, landing pages, sistemas web e robôs de WhatsApp com inteligência artificial." },
      { name: "author", content: "Alan Alves" },
      { name: "theme-color", content: "#030711" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Alan Alves Dev" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: "https://alan-alves.com/og-alan-alves.jpg?v=20261106" },
      { property: "og:image:secure_url", content: "https://alan-alves.com/og-alan-alves.jpg?v=20261106" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "600" },
      { property: "og:image:height", content: "315" },
      { property: "og:image:alt", content: "Alan Alves Dev em seu escritório futurista com monitores e Sky IA" },
      { name: "twitter:image", content: "https://alan-alves.com/og-alan-alves.jpg?v=20261106" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" },
      { rel: "stylesheet", href: "/assets/site.css" },
      { rel: "stylesheet", href: "/assets/sky.css" },
      { rel: "stylesheet", href: "/assets/alan-header-v2.css" },
      { rel: "stylesheet", href: heroV3Css },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;600;700;800&family=Exo+2:wght@400;500;600;700&family=Open+Sans:wght@500;600;700&display=swap" },
      { rel: "icon", href: "/assets/sky-ia-launch.svg?v=20261114b", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-ag-theme="liquid" suppressHydrationWarning>
      <head>
        {/* ALAN GLASS ENGINE: aplica qualidade/movimento antes da primeira pintura */}
        <script dangerouslySetInnerHTML={{ __html: GLASS_BOOT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => {
    import("@/lib/vendor/sky-chat.js").then((m) => m.mountFloatingSky());
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      {/* ALAN GLASS ENGINE: tema, filtros de refração e seletor de qualidade. Remova esta linha para desligar. */}
      <GlassEngine />
    </QueryClientProvider>
  );
}

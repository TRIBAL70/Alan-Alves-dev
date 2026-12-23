import { createFileRoute } from "@tanstack/react-router";
import { NeonNav } from "@/components/hero/NeonNav";
import { HomeMain } from "@/components/site/HomeMain";
import { Footer } from "@/components/site/Footer";
import { FloatWhats } from "@/components/site/FloatWhats";
import { useHomeBehaviors } from "@/components/site/useHomeBehaviors";
import { useGlassSite } from "@/glass/useGlassSite";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Alan Alves — Sites, Sistemas e Robôs de WhatsApp com IA" },
      { name: "description", content: "Alan Alves cria sites profissionais, landing pages, sistemas web e robôs de WhatsApp com inteligência artificial." },
      { property: "og:url", content: "https://alan-alves.com/" },
      { property: "og:title", content: "Alan Alves — Desenvolvimento Web, IA e Automações" },
      { property: "og:description", content: "Eu projeto. Eu desenvolvo. Eu automatizo. Fale comigo e crie seu projeto." },
    ],
    links: [
      // A arte do cabeçalho é o maior elemento da tela: pede antes dos scripts.
      {
        rel: "preload",
        as: "image",
        type: "image/avif",
        href: "/assets/alan-digital-portal-m.avif",
        media: "(max-width: 1023px)",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        type: "image/avif",
        href: "/assets/alan-digital-portal.avif",
        media: "(min-width: 1024px)",
        fetchPriority: "high",
      },
      { rel: "stylesheet", href: "/assets/portfolio-neon.css" },
    ],
  }),
  component: Index,
});

function Index() {
  useHomeBehaviors();
  useGlassSite();
  return (
    <>
      <NeonNav />
      <HomeMain />
      <Footer />
      <FloatWhats />
    </>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Trust } from "@/components/landing/Trust";
import { Services } from "@/components/landing/Services";
import { PainSolution } from "@/components/landing/PainSolution";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { Works } from "@/components/landing/Works";
import { Counters } from "@/components/landing/Counters";
import { Process } from "@/components/landing/Process";
import { Reviews } from "@/components/landing/Reviews";
import { Offer } from "@/components/landing/Offer";
import { ContactForm } from "@/components/landing/ContactForm";
import { Footer } from "@/components/landing/Footer";
import { StickyCTA } from "@/components/landing/StickyCTA";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Автоматичні ворота, ролети та шлагбауми в Кременчуці | VOROTA" },
      {
        name: "description",
        content:
          "Автоматичні ворота, ролети, решітки, шлагбауми та огорожі під ключ у Кременчуці й області. Власне виробництво, монтаж, сервіс і безкоштовний замір.",
      },
      { property: "og:title", content: "Автоматичні ворота та ролети в Кременчуці | VOROTA" },
      {
        property: "og:description",
        content:
          "Виготовлення, монтаж і сервіс воріт, ролет та автоматики. Безкоштовний замір і гарантія від 1 року.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <Hero />
      <Trust />
      <Services />
      <PainSolution />
      <BeforeAfter />
      <Works />
      <Counters />
      <Process />
      <Reviews />
      <Offer />
      <ContactForm />
      <Footer />
      <StickyCTA />
    </main>
  );
}

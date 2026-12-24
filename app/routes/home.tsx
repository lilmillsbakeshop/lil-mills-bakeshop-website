import { Hero } from "~/components/sections/Hero";
import { SubscribeSection } from "~/components/sections/SubscribeSection";
import { site } from "~/config/site";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: site.name },
  { name: "description", content: `${site.name}: ${site.message}` },
];

/** Home is a stack of bands; see "Layout and navigation plan" in CLAUDE.md. */
export default function Home() {
  return (
    <>
      <Hero />
      <SubscribeSection />
    </>
  );
}

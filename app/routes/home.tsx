import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Lil' Mill's Bakeshop" },
];

export default function Home() {
  return <h1>Lil' Mill's Bakeshop</h1>;
}

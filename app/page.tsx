import { Day } from "@/components/Day";
import { Deck } from "@/components/Deck";
import { Gaze } from "@/components/Gaze";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Pit } from "@/components/Pit";
import { Rings } from "@/components/Rings";
import { Start } from "@/components/Start";
import { sections } from "@/components/content";

const [hold, move, protect] = sections;

export default function Home() {
  return (
    <>
      <Gaze />
      <Header />
      <main>
        <Hero />
        <Deck section={hold} />
        <Pit />
        <Deck section={move} />
        <Day />
        <Deck section={protect} />
        <Rings />
      </main>
      <Start />
    </>
  );
}

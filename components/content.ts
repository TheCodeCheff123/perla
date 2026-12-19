// Change the name here and it changes across the whole site.
export const brand = "Perla";

export type Card = { id: string; title: string; tone: "sky" | "blue" | "navy" | "cream" | "sun" | "white"; menu: string };
export type Section = { id: string; nav: string; label: string; before: string; after: [string, string]; blurb: string; enter: "fan" | "rise" | "flip"; cards: Card[] };
// `enter` is how the cards arrive: fan out of a stack, rise from below, or flip over in place.

// Headlines read: before, line break, after[0], the clam, after[1].
export const sections: Section[] = [
  {
    id: "hold", nav: "Hold", label: "Holding", before: "Everything you own,", after: ["in", "one place"], blurb: "See what you can hold", enter: "fan",
    cards: [
      { id: "balance", menu: "One balance", tone: "sky", title: "See every coin you hold as one balance." },
      { id: "pockets", menu: "Pockets", tone: "navy", title: "Split savings from spending with pockets." },
      { id: "timelock", menu: "Time locks", tone: "cream", title: "Lock coins away until a date you pick." },
      { id: "prices", menu: "Price alerts", tone: "blue", title: "Hear about a price only when it matters to you." },
      { id: "collectibles", menu: "Collectibles", tone: "white", title: "Keep your collectibles next to your coins." },
    ],
  },
  {
    id: "move", nav: "Move", label: "Moving", before: "Move your money", after: ["when", "you say"], blurb: "See how money moves", enter: "rise",
    cards: [
      { id: "send", menu: "Send by name", tone: "blue", title: "Send to a name, not a string of letters." },
      { id: "swap", menu: "Swaps", tone: "sun", title: "Swap one coin for another without leaving." },
      { id: "fees", menu: "Clear fees", tone: "navy", title: "Know the fee before you agree to it." },
      { id: "request", menu: "Get paid", tone: "sky", title: "Get paid by showing a code." },
    ],
  },
  {
    id: "protect", nav: "Protect", label: "Protecting", before: "Only you", after: ["can", "open it"], blurb: "See what keeps it safe", enter: "flip",
    cards: [
      { id: "keys", menu: "Your keys", tone: "cream", title: "Your keys stay on your phone. We never see them." },
      { id: "delay", menu: "Safety delay", tone: "sky", title: "Large withdrawals wait a day, so you can stop one." },
      { id: "warnings", menu: "Scam warnings", tone: "navy", title: "Get a warning before you sign something risky." },
      { id: "helpers", menu: "Trusted helpers", tone: "blue", title: "Lost your phone? People you trust help you back in." },
    ],
  },
];

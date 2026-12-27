export const reactions = [
  { id: "hi", name: "Winken", eyes: "open", mouth: "smile", gesture: "wave", effects: ["sparkles", "none"], text: "" },
  { id: "lol", name: "LOL", eyes: "laugh", mouth: "grin", gesture: "none", effects: ["none", "none"], text: "" },
  { id: "hype", name: "Hype", eyes: "star", mouth: "grin", gesture: "none", effects: ["confetti", "none"], text: "HYPE" },
  { id: "love", name: "Liebe", eyes: "love", mouth: "smile", gesture: "none", effects: ["hearts", "none"], text: "" },
  { id: "wow", name: "Wow", eyes: "wide", mouth: "wow", gesture: "cheek", effects: ["none", "none"], text: "" },
  { id: "cry", name: "Traurig", eyes: "cry", mouth: "sad", gesture: "none", effects: ["none", "none"], text: "" },
  { id: "rage", name: "Wütend", eyes: "angry", mouth: "fang", gesture: "none", effects: ["bolts", "none"], text: "" },
  { id: "gg", name: "GG", eyes: "wink", mouth: "smirk", gesture: "thumb", effects: ["none", "none"], text: "GG" },
];

export function reactionDesign(design, reaction) {
  const { eyes, mouth, gesture, effects, text } = reaction;
  return { ...design, eyes, mouth, gesture, effects, text };
}

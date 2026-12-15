import type { LifeStoryProps } from "./types";

/**
 * Sample life story with an ORIGINAL character (Ada Kell, a fictional
 * harbour-town smuggler-hunter), built only from the built-in sets and cutout
 * figures so it renders with no art. It exercises every prop type. Narration
 * is optional; pass `narration` to lay a voice track over it.
 */

const adaChild = { build: "chibi", skin: "#eec39a", hair: "#5a2e1a", hairStyle: "long", outfit: "#3f6a8a", outfitAccent: "#2a3d52" } as const;
const adaAdult = { build: "adult", skin: "#e4b48a", hair: "#5a2e1a", hairStyle: "long", outfit: "#2f3b4c", outfitAccent: "#1d242e" } as const;
const father = { build: "adult", skin: "#d9a57c", hair: "#2a1d14", hairStyle: "buzz", outfit: "#20170f", outfitAccent: "#120d09" } as const;
const rival = { build: "adult", skin: "#c99572", hair: "#111", hairStyle: "short", outfit: "#5a1f1f", outfitAccent: "#2a0f0f", mask: { color: "#efe8da", pattern: "half" } } as const;

export const sampleLifeStory: LifeStoryProps = {
  watermark: "@yourchannel",
  chapters: [
    {
      numeral: "Prologue",
      title: "The Kells",
      cardSeconds: 0,
      shots: [
        {
          duration: 3.2,
          set: "night",
          camera: "push-in",
          note: "Hook: if you were born as Ada Kell...",
          props: [{ type: "year", text: "1979", caption: "Harrowmouth", at: 0.3 }],
        },
        {
          duration: 3,
          set: "room",
          camera: "push-in",
          note: "But right now, you're a baby.",
          puppets: [{ figure: adaChild, x: 50, y: 92, height: 62, keys: [{ at: 0, expression: "smile" }] }],
          props: [{ type: "label", text: "Age 0", x: 30, y: 22, at: 0.4 }],
        },
        {
          duration: 3.4,
          set: "street",
          camera: "pan-right",
          note: "You grow up in a harbour town.",
          props: [
            { type: "source", text: "Original story · Harrowmouth" },
            { type: "label", text: "The Kell family", x: 42, y: 40, arrowTo: { x: 36, y: 62 }, at: 0.6 },
          ],
        },
      ],
    },
    {
      numeral: "I",
      title: "Harrowmouth",
      shots: [
        {
          duration: 3.6,
          set: "room",
          camera: "static",
          flashback: false,
          note: "Your father is a hard man.",
          puppets: [
            { figure: adaChild, x: 34, y: 92, height: 52, keys: [{ at: 0, expression: "neutral" }, { at: 1.6, expression: "worried", headTilt: -6 }] },
            { figure: father, x: 70, y: 94, height: 78, flip: true, enter: "slide-right", keys: [{ at: 1.2, expression: "angry", bodyLean: -4 }] },
          ],
          props: [{ type: "label", text: "Age 8", x: 34, y: 30, at: 0.3 }],
        },
        {
          duration: 2.6,
          set: "interior-dark",
          camera: "push-in",
          note: "Remember that night.",
          puppets: [{ figure: father, x: 30, y: 90, height: 70, silhouette: true, idle: false }],
          props: [{ type: "speech", text: "Get back inside.", x: 62, y: 30, tailTo: { x: 34, y: 42 }, at: 0.4 }],
        },
      ],
    },
    {
      numeral: "II",
      title: "The Crossing",
      shots: [
        {
          duration: 3.4,
          camera: "static",
          note: "Years later, they send you south.",
          props: [
            {
              type: "map",
              route: [
                { x: 22, y: 30 },
                { x: 40, y: 48 },
                { x: 58, y: 62 },
              ],
              regions: [{ text: "The Narrows", x: 70, y: 30 }],
              labels: [{ text: "Port Sellen", x: 64, y: 72 }],
            },
          ],
        },
        {
          duration: 3.8,
          camera: "static",
          note: "The crew you trusted.",
          props: [
            {
              type: "corkboard",
              headers: [
                { text: "Captured", x: 28, at: 0.2 },
                { text: "Broken", x: 70, color: "#b3261e", at: 1.6 },
              ],
              photos: [
                { label: "No. 14", x: 22, y: 38, at: 0.5 },
                { label: "No. 22", x: 34, y: 44, at: 0.8, tint: "#8a5a4a" },
                { label: "No. 31", x: 26, y: 70, at: 1.1 },
                { label: "No. 40", x: 66, y: 42, at: 1.9, crossed: true },
                { label: "No. 47", x: 78, y: 48, at: 2.2, crossed: true },
              ],
            },
          ],
        },
        {
          duration: 3,
          set: "desert",
          camera: "push-in",
          note: "The man who sold you out.",
          puppets: [
            { figure: rival, x: 62, y: 96, height: 80, enter: "rise", keys: [{ at: 0, expression: "neutral" }, { at: 1.4, expression: "smile" }] },
            { figure: adaAdult, x: 28, y: 96, height: 76, keys: [{ at: 1.2, expression: "angry" }] },
          ],
          props: [{ type: "speech", text: "NO!", shout: true, x: 12, y: 16, tailTo: { x: 22, y: 30 }, at: 1.6 }],
          transition: "flash",
        },
      ],
    },
    {
      numeral: "III",
      title: "Loose Ends",
      shots: [
        {
          duration: 3.2,
          camera: "static",
          note: "You come home a legend.",
          props: [{ type: "newspaper", masthead: "The Harrowmouth Post", headline: "Most wanted|woman on the coast", accent: "#b3261e", subhead: "Smugglers' ring broken in one night" }],
        },
        {
          duration: 3.8,
          camera: "static",
          note: "And one by one, you close every account.",
          props: [
            {
              type: "dossier",
              stamp: "Loose ends",
              cards: [
                { label: "Varo", crossed: true },
                { label: "Dace", crossed: true },
                { label: "Kell", circled: true },
                { label: "Sorn", circled: true },
              ],
            },
          ],
        },
        {
          duration: 3,
          set: "street",
          camera: "drift-up",
          note: "Which life should be born next?",
          props: [{ type: "comment-card", question: "Who should be born next?", author: "a viewer", at: 0.2 }],
        },
        {
          duration: 4,
          camera: "static",
          note: "Ending: open storybook.",
          props: [{ type: "storybook-end", question: "How do you think Ada earned her scar?", prompt: "Tell me in the comments.", handle: "@yourchannel" }],
        },
      ],
    },
  ],
};

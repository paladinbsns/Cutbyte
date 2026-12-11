/* ============================================================
   EDIT THIS FILE FIRST. Everything you will change often lives here.
   (This file is plain text. No build step needed after changing it.)
   ============================================================ */
const SITE = {
  // Working title. Change it here and it updates everywhere on the site.
  brand: "Cutbyte",
  email: "paladinbsns@gmail.com",
  // Shown in the footer. Leave "" to hide it.
  phone: "+381616573169",

  // Shown in the hero. Leave name empty ("") to show only the role line.
  owner: {
    name: "",
    role: "Web developer and video editor"
  },

  // Optional: your Calendly (or similar) link for booking coaching calls.
  // Leave empty ("") to hide the "Book a call" button.
  bookingUrl: "",

  // The 23 sample websites on the 3D pillar live in src/projects.js
  // (name, type, colour). Each one opens its full demo in demos/<name>/.

  // Video portfolio. "Short-form" cards are shown vertical, "Long-form" cards wide.
  // For each video use ONE of:
  //   youtubeId: the part after v= in the YouTube link
  //   src: a video file inside this folder (e.g. "videos/reel1.mp4"), plus an optional poster image ("videos/reel1.jpg")
  // Leave both empty and the card shows "Sample coming soon".
  // While this list is empty, the whole "Recent edits" block is hidden (no empty cards on the page).
  videoProjects: [
    // { title: "Client reel", format: "Short-form", youtubeId: "", src: "videos/reel1.mp4", poster: "videos/reel1.jpg" }
  ],

  // "How to earn your first $": the 1 on 1 coaching programme.
  // Five steps (shown on the 3D staircase), what is included, and the options in the application form.
  firstDollar: {
    steps: [
      { t: "Learn a skill that sells",
        d: "Video editing or web development, taught around real client work. You learn the part that earns, not everything.",
        items: ["A focused learning plan for your level", "The tools and workflow that save hours", "Weekly tasks, reviewed by me"] },
      { t: "Build proof",
        d: "Three portfolio pieces that look like paid work. Concept projects count, and I show you how to make them.",
        items: ["Choosing the three pieces that sell", "Presenting your work so people trust it", "A portfolio page or reel, set up"] },
      { t: "Find your first client",
        d: "Where to look, what to write and how to start the conversation without sounding like spam.",
        items: ["Where first clients really come from", "Outreach messages that get replies", "Warm intros and local business tactics"] },
      { t: "Win the job, deliver it",
        d: "Quote it, agree it in writing, deliver on time and make the client want to come back.",
        items: ["Pricing your first jobs", "A simple contract and a deposit", "Delivery that earns referrals"] },
      { t: "Get paid. Repeat.",
        d: "Invoice properly, ask for the review, raise your prices and turn one client into steady income.",
        items: ["Invoicing and getting paid on time", "Reviews, referrals and repeat work", "Raising your rates with confidence"] }
    ],
    includes: [
      "1 on 1 calls built around your goal",
      "A personal step by step plan",
      "Feedback on your work and your outreach",
      "Message support between calls",
      "Templates: outreach, quote, contract, invoice",
      "Honest advice on what to learn and what to skip"
    ],
    honest: "I can not promise income. Results depend on your work and your market. What I can promise is a clear plan, honest feedback and my time.",
    tracks: ["Video editing", "Web development", "Not sure yet"],
    levels: ["Starting from zero", "I have a skill but no clients", "I have clients and want more"]
  },

  // Software you really use. Shown as a strip under the web section.
  // Leave empty ([]) to hide it. Example: ["Premiere Pro", "After Effects", "DaVinci Resolve", "VS Code", "Node.js"]
  tools: [],

  // Reviews: ONLY add real ones from real clients/customers.
  // While this list is empty, no reviews section is shown.
  // Example: { quote: "Fast, clear and exactly what I needed.", name: "Client name", role: "Business or channel" }
  reviews: []
};

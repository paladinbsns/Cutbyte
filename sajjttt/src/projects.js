// The 23 concept sites, in the order they sit on the pillar (bottom of the spiral to the top).
// Each one has a full multi-page demo in demos/<slug>/, a still (assets/work/<slug>.jpg) and a short scroll-through preview (assets/work/<slug>.mp4).
// d3: true marks the five demos that have a real 3D scene inside.
// accent: the colour the pillar glows when that card is hovered (taken from the site's own palette).
const LIST = [
  ['quorum', 'Quorum', 'Digital agency', '#4d6bff', 0],
  ['cinder', 'Cinder Table', 'Restaurant', '#ff8a4a', 0],
  ['aurora', 'Aurora Observatory', 'Planetarium', '#49e7aa', 1],
  ['halden', 'Halden Coffee', 'Coffee shop', '#6f9bff', 0],
  ['lumen', 'Lumen Dental', 'Dental clinic', '#58cee0', 0],
  ['northwind', 'Northwind', 'Travel booking', '#a47bff', 0],
  ['glassbank', 'Glassbank', 'Fintech app', '#6fa0ff', 1],
  ['pulse', 'Pulse Festival', 'Music festival', '#d8ec3e', 0],
  ['verdant', 'Verdant', 'Plant shop', '#ff9b6b', 0],
  ['atlas', 'Atlas & Reed', 'Law firm', '#e8b86a', 0],
  ['nova', 'Nova Motors', 'EV showroom', '#4aa0ff', 1],
  ['bloom', 'Bloom & Co.', 'Florist', '#f2708f', 0],
  ['orbit', 'Orbit', 'Crypto dashboard', '#32d0e8', 0],
  ['mono', 'Studio Mono', 'Architecture studio', '#ff4d2e', 0],
  ['kite', 'Kite Learning', 'Kids learning app', '#f4cc45', 0],
  ['ironworks', 'Ironworks', 'Gym', '#ff453a', 1],
  ['drift', 'Drift Surf', 'Surf shop', '#ee5fa8', 0],
  ['groove', 'Groove Lab', 'Record store', '#ff7a35', 0],
  ['pixel', 'Pixel Forge', 'Indie game studio', '#65e089', 0],
  ['foundry', 'Foundry Homes', 'Real estate', '#ff9d6a', 1],
  ['saffron', 'Saffron Spa', 'Wellness spa', '#f0bd72', 0],
  ['tempo', 'Tempo', 'Fitness app', '#7a63ff', 0],
  ['brightbook', 'Brightbook', 'Invoicing software', '#8a74ff', 0]
];

export const PROJECTS = LIST.map(([slug, n, t, accent, d3]) => ({
  slug, n, t, accent, d3: !!d3,
  demo: 'demos/' + slug + '/index.html',
  thumb: 'assets/work/' + slug + '.jpg',
  video: 'assets/work/' + slug + '.mp4'
}));

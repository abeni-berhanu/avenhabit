const art = {
  Education: '<path d="M48 82q36-16 72 8 36-24 72-8v84q-36-14-72 10-36-24-72-10zM120 90v86"/>',
  Fitness: '<circle cx="164" cy="74" r="22"/><path d="M34 168l52-66 34 40 26-28 60 54M70 208q90-10 40-28t20-30"/>',
  other: '<circle cx="120" cy="124" r="66"/><path d="M120 84v40l30 20M100 40h40"/>',
};
export const defaultCover = (category) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice"><rect width="400" height="260" fill="#06110f"/><circle cx="300" cy="90" r="150" fill="#047857" opacity=".35"/><g transform="translate(180 -5)" fill="none" stroke="#34D399" stroke-width="6" stroke-linecap="round">${art[category] ?? art.other}</g></svg>`);

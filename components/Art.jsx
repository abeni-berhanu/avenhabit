const art = {
  phone: '<rect x="78" y="44" width="84" height="152" rx="18"/><path class="draw late" pathLength="100" stroke="#34D399" d="m100 122 14 14 28-30M108 62h24"/>',
  book: '<path d="M48 82q36-16 72 8 36-24 72-8v84q-36-14-72 10-36-24-72-10zM120 90v86"/><path class="draw late" pathLength="100" stroke="#34D399" d="M66 108q20-5 36 5M138 113q16-10 36-5"/>',
  walk: '<circle class="float" cx="164" cy="74" r="22" stroke="#34D399"/><path d="M34 168l52-66 34 40 26-28 60 54"/><path class="draw late" pathLength="100" stroke="#34D399" d="M70 208q90-10 40-28t20-30"/>',
  done: '<circle class="draw" pathLength="100" cx="120" cy="120" r="72" stroke="#34D399"/><path class="draw late" pathLength="100" d="m86 122 24 24 46-52"/>',
};

export default function Art({ name }) {
  return <div className="art live sm"><svg viewBox="0 0 240 240" stroke="#fff" strokeWidth="6" dangerouslySetInnerHTML={{ __html: art[name] }} /></div>;
}

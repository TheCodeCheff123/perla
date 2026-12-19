import { Clam } from "./Clam";

/* eslint-disable @next/next/no-img-element */
const at = (i: number) => ({ "--i": i }) as React.CSSProperties;
const Art = ({ src, className = "" }: { src: string; className?: string }) => <img className={`art ${className}`} src={`/art/${src}.webp`} alt="" width={800} height={800} loading="lazy" />;
// 3D art with a band of light that sweeps across it.
const Shiny = ({ src, className = "" }: { src: string; className?: string }) => (
  <div className={`shiny ${className}`}><Art src={src} /><i style={{ maskImage: `url(/art/${src}.webp)`, WebkitMaskImage: `url(/art/${src}.webp)` }} /></div>
);
const Phone = ({ children }: { children: React.ReactNode }) => <div className="phone"><div className="screen">{children}</div></div>;
const Dot = ({ c, children }: { c: string; children?: React.ReactNode }) => <i className="dot" style={{ background: c }}>{children}</i>;
const Tick = () => <svg viewBox="0 0 16 16" className="tick"><path pathLength={1} d="m3.500 8.500 3 3 6-7" /></svg>;
// Digits that spin into place like a counter.
const Roll = ({ value }: { value: string }) => (
  <span className="roll">{[...value].map((ch, i) => /\d/.test(ch) ? <span key={i} className="reel"><span style={{ "--d": ch, "--i": i } as React.CSSProperties}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <i key={n}>{n}</i>)}</span></span> : <span key={i}>{ch}</span>)}</span>
);
// Drops in as a dot, stretches into a message, then folds away again.
const Toast = ({ children, className = "", tone = "#1fa971" }: { children: React.ReactNode; className?: string; tone?: string }) => (
  <div className={`toast ${className}`}><Dot c={tone}><Tick /></Dot><span>{children}</span></div>
);

// A made-up code pattern with three finder squares. It is decoration and does not scan.
const N = 21;
const code = Array.from({ length: N * N }, (_, i) => {
  const x = i % N, y = Math.floor(i / N), finder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12), middle = x > 6 && x < 14 && y > 6 && y < 14;
  return !finder && !middle && ((x * 7 + y * 13 + x * y * 3) % 5 < 2 || (x ^ y) % 7 === 0) ? [x, y] : null;
}).filter((p): p is number[] => !!p);

const coins = [
  ["BTC", "Bitcoin", "0.084", "$7,980.00", "#f7931a"], ["ETH", "Ethereum", "1.2", "$4,140.00", "#6f7cf2"], ["SOL", "Solana", "9.5", "$1,710.00", "#12b886"], ["USDC", "USD Coin", "650", "$650.00", "#2775ca"],
];
const helpers = [["Mum", "h1"], ["Tomi", "h2"], ["Jo", "h3"]];

const scenes: Record<string, () => React.ReactNode> = {
  balance: () => (
    <Phone>
      <div className="top"><Clam className="chomp" /><b>My vault</b></div>
      <p className="sum"><Roll value="$14,480" /><small>.00</small></p>
      <ul className="rows">{coins.map(([s, n, a, v, c], i) => <li key={s} className="in" style={at(i + 3)}><Dot c={c}>{s[0]}</Dot><span><b>{n}</b><em>{a} {s}</em></span><b>{v}</b></li>)}</ul>
      <Toast>0.084 BTC arrived</Toast>
    </Phone>
  ),
  pockets: () => (
    <>
      <div className="mid jars in"><Art src="jars" /><i className="drop d1"><Art src="bluecoin" /></i><i className="drop d2"><Art src="bluecoin" /></i><i className="drop d3"><Art src="coin" /></i></div>
      <div className="tags">{[["Everyday", "#a9ccff"], ["House", "#4c8dff"], ["Someday", "#ffc21f"]].map(([n, c], i) => <span key={n} className="in" style={{ "--i": i + 4, background: c } as React.CSSProperties}>{n}</span>)}</div>
    </>
  ),
  timelock: () => (
    <>
      <div className="mid dial in"><Art src="dial" /></div>
      <div className="slab in" style={at(6)}><span><em>Locked until</em><b className="date">1 June <Roll value="2028" /></b></span><Dot c="#1f6bff"><Tick /></Dot></div>
    </>
  ),
  prices: () => (
    <>
      <i className="goal"><b>$3,400</b></i>
      <svg viewBox="0 0 400 300" className="chart" preserveAspectRatio="none"><path className="area" d="M0 220C40 210 60 240 100 225S150 160 190 178 240 210 270 150 330 60 400 40V300H0Z" /><path className="line" d="M0 220C40 210 60 240 100 225S150 160 190 178 240 210 270 150 330 60 400 40" /></svg>
      <div className="slab note"><svg viewBox="0 0 24 24" className="bell"><path d="M12 3a6 6 0 0 0-6 6c0 6-2.500 7-2.500 8h17c0-1-2.500-2-2.500-8a6 6 0 0 0-6-6Z" fill="currentColor" /><path d="M9.500 20a2.600 2.600 0 0 0 5 0" /></svg><span><b>ETH passed $3,400</b><em>You asked us to tell you</em></span></div>
    </>
  ),
  collectibles: () => (
    <div className="tiles">
      <i className="t1 in" style={at(0)}><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice"><circle className="sunup" cx="50" cy="56" r="26" fill="#ffc21f" /><path className="w1" d="M-50 70q12-10 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v40H-50Z" fill="#1f6bff" /><path className="w2" d="M-50 84q12-8 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v26H-50Z" fill="#0b2f8f" /></svg></i>
      <i className="t2 in" style={at(1)}><Art src="gem" /></i>
      <i className="t3 in" style={at(2)}><Clam ribs className="chomp" /></i>
      <i className="t4 in" style={at(3)}><svg viewBox="0 0 100 100">{[46, 34, 22, 10].map((r, i) => <circle key={r} cx="50" cy="50" r={r} style={at(i)} fill={["#ffc21f", "#0b2f8f", "#ff8f6b", "#fff"][i]} />)}</svg></i>
      <i className="t5 in" style={at(4)}><Art src="bluecoin" /></i>
      <i className="t6 in" style={at(5)}><svg viewBox="0 0 100 100"><path d="M50 8 62 38l32 2-25 20 8 32-27-18-27 18 8-32L6 40l32-2Z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="6" /></svg></i>
    </div>
  ),
  send: () => (
    <Phone>
      <div className="top"><b>Send</b></div>
      <div className="people">{[["A", "#ffc21f"], ["M", "#8fbcff"], ["T", "#ff9d7a"]].map(([n, c], i) => <span key={n} className="in" style={at(i)}><Dot c={c}>{n}</Dot></span>)}</div>
      <div className="field"><span className="typed">ada<em>.perla</em></span></div>
      <p className="sum mid-sum"><Roll value="$50" /></p>
      <div className="btn press">Send to Ada</div>
      <Toast className="late">Ada has it</Toast>
    </Phone>
  ),
  swap: () => (
    <div className="swap">
      <div className="in" style={at(0)}><em>You give</em><p className="down"><Dot c="#6f7cf2">E</Dot><b>0.5 ETH</b></p></div>
      <i className="flip"><svg viewBox="0 0 24 24"><path d="M8 4v15M4 15l4 4 4-4M16 20V5M12 9l4-4 4 4" /></svg></i>
      <div className="in" style={at(2)}><em>You get</em><p className="up"><Dot c="#2775ca">U</Dot><b>1,725 USDC</b></p></div>
    </div>
  ),
  fees: () => (
    <div className="printer">
      <div className="paper"><div className="receipt">
        {[["You send", "$200.00"], ["Network fee", "$0.04"], ["Our fee", "$0.00"]].map(([a, b], i) => <p key={a} className="in" style={at(i * 3 + 5)}><span>{a}</span><b>{b}</b></p>)}
        <hr /><p className="total in" style={at(15)}><span>You pay</span><b><Roll value="$200.04" /></b></p>
        <div className="stamp">No surprises</div>
      </div></div>
      <i className="slot" />
    </div>
  ),
  request: () => (
    <>
      <div className="qr">
        <svg viewBox="0 0 21 21" className="code">{code.map(([x, y]) => <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r=".42" style={at(x + y)} />)}{[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <g key={`${x}-${y}`} style={at(x + y)}><rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.800" fill="none" stroke="currentColor" strokeWidth="1" /><rect x={x + 2} y={y + 2} width="3" height="3" rx=".9" /></g>)}</svg>
        <Clam ribs className="chomp" /><i className="scan" />
      </div>
      <Toast className="below">Jo paid you $35</Toast>
    </>
  ),
  keys: () => <div className="mid keyart in"><Shiny src="key" /></div>,
  delay: () => (
    <div className="delay">
      <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" /><circle className="ring" cx="100" cy="100" r="86" pathLength={1} /></svg>
      <div className="wait"><p><b><Roll value="23:59" /></b><em>until it leaves</em></p><div className="btn press">Stop it</div></div>
      <div className="halt"><Dot c="#0c2354"><Tick /></Dot><b>Stopped</b><em>Your coins stayed put</em></div>
    </div>
  ),
  warnings: () => (
    <>
      <div className="mid shieldart in"><i className="wave" /><i className="wave" /><Shiny src="shield" /></div>
      <div className="slab warn"><Dot c="#ff6b4a">!</Dot><span><b>This site can empty your vault</b><em>We stopped the request</em></span></div>
    </>
  ),
  helpers: () => (
    <div className="helpers">
      <svg viewBox="0 0 300 300"><path d="M150 150 60 70M150 150 250 92M150 150 168 262" /></svg>
      <i className="core in"><Clam ribs className="unlock" /></i>
      {helpers.map(([n, c], i) => <i key={n} className={`${c} in`} style={at(i * 2 + 2)}>{n}<span className="badge" style={at(i)}><Tick /></span></i>)}
    </div>
  ),
};

export const Scene = ({ id }: { id: string }) => scenes[id]?.() ?? null;

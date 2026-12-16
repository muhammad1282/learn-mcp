import { useId, useState } from "react";
import type { Run } from "./domain.ts";
export function Mark() {
  return (
    <svg viewBox="0 0 34 34" width="33" height="33" aria-hidden="true">
      <path
        fill="#5244ee"
        d="M5 5a3 3 0 0 1 4.6-2.6l18.8 11.9a3.1 3.1 0 0 1 0 5.3L9.6 31.4A3 3 0 0 1 5 28.9v-6.1L16.4 17 5 10.6z"
      />
      <path fill="#9284ff" d="M5 5a3 3 0 0 1 4.6-2.6L28 14l-7.4 4.9L5 10.6Z" />
      <path fill="#3928c5" d="m5 22.8 11.4-5.9 4.3 2L5 29z" />
    </svg>
  );
}
export function Mira({ small = false }: { small?: boolean }) {
  const id = "m" + useId().replace(/\W/g, ""),
    paint = (n: string) => "url(#" + id + n + ")";
  return (
    <svg
      className={small ? "mini" : "mira"}
      viewBox={small ? "42 22 218 183" : "0 0 300 202"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id + "shell"} x1="22%" y1="10%" x2="65%" y2="100%">
          <stop stopColor="#fff" />
          <stop offset=".38" stopColor="#f7f9ff" />
          <stop offset=".83" stopColor="#b7c0f6" />
          <stop offset="1" stopColor="#8894dd" />
        </linearGradient>
        <radialGradient id={id + "side"} cx="20%" cy="30%" r="90%">
          <stop stopColor="#d8dbff" />
          <stop offset=".34" stopColor="#8c87fa" />
          <stop offset=".7" stopColor="#5f51ef" />
          <stop offset=".92" stopColor="#3928ba" />
          <stop offset="1" stopColor="#211c76" />
        </radialGradient>
        <linearGradient id={id + "band"} x1=".16" y1="0" x2=".85" y2=".8">
          <stop stopColor="#c5c9ff" />
          <stop offset=".26" stopColor="#948cff" />
          <stop offset=".55" stopColor="#6055f8" />
          <stop offset="1" stopColor="#3022a5" />
        </linearGradient>
        <linearGradient id={id + "screen"} x1="35%" y1="0" x2="53%" y2="100%">
          <stop stopColor="#343568" />
          <stop offset=".34" stopColor="#171b42" />
          <stop offset=".72" stopColor="#101431" />
          <stop offset="1" stopColor="#252458" />
        </linearGradient>
        <linearGradient id={id + "glass"} x1="0" y1="0" x2=".5" y2="1">
          <stop stopColor="#fff" stopOpacity=".48" />
          <stop offset=".65" stopColor="#a1beff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "eye"} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".4" stopColor="#baf7ff" />
          <stop offset="1" stopColor="#63d8ff" />
        </linearGradient>
        <filter id={id + "glow"} x="-200%" width="500%" y="-100%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={id + "fog"} x="-80%" width="260%" y="-200%" height="500%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {!small && (
        <g>
          <ellipse
            cx="151"
            cy="184"
            rx="63"
            ry="7"
            fill="#7063d5"
            opacity=".25"
            filter={paint("fog")}
          />
          <g fill="#786bf9">
            <path d="M46 46q2 13 12 14-10 2-12 14-2-12-12-14 10-1 12-14Z" />
            <path d="M253 76q2 11 11 12-9 2-11 11-1-9-10-11 9-1 10-12Z" />
            <path d="M66 144q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z" />
          </g>
          <g stroke="#978cff" strokeWidth="3.2" strokeLinecap="round">
            <path d="M217 36l8-11M228 46l11-5" />
          </g>
        </g>
      )}
      <g transform="rotate(-8 149 101)">
        <rect
          x="65"
          y="83"
          width="28"
          height="50"
          rx="14"
          fill={paint("side")}
        />
        <path
          d="M80 95C79 46 109 24 153 24c45 0 74 25 73 76"
          stroke="#4130af"
          strokeWidth="11"
          fill="none"
        />
        <path
          d="M79 91C80 44 109 19 153 19c45 0 74 27 74 76"
          stroke={paint("band")}
          strokeWidth="11"
          fill="none"
        />
        <path
          d="M84 61Q105 12 166 15"
          stroke="#fff"
          strokeOpacity=".65"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M77 101c0-46 22-68 73-68 49 0 76 21 76 66 0 44-22 65-65 68-54 3-84-16-84-66"
          fill={paint("shell")}
          stroke="#fff"
          strokeWidth="1.6"
        />
        <path
          d="M91 70q27-46 95-27"
          stroke="#fff"
          strokeWidth="5"
          opacity=".85"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M82 102c0-33 16-46 60-46 45 0 62 12 62 45 0 31-15 47-60 47-44 0-62-13-62-46Z"
          fill="#8d97cb"
          stroke="#eef3ff"
          strokeWidth="2.4"
        />
        <path
          d="M84 103c0-32 15-43 58-43 42 0 59 11 59 42 0 29-16 44-58 44s-59-13-59-43Z"
          fill={paint("screen")}
          stroke="#0c1034"
          strokeWidth="1.8"
        />
        <path
          d="M88 103Q86 60 142 63q30-1 43 8c-25 0-69 12-97 32"
          fill={paint("glass")}
        />
        {[117, 163].map((x) => (
          <g key={x}>
            <rect
              x={x - 7}
              y="85"
              width="15"
              height="26"
              rx="7.5"
              fill="#4acfff"
              opacity=".65"
              filter={paint("glow")}
            />
            <rect
              x={x - 6}
              y="85"
              width="13"
              height="25"
              rx="7"
              fill={paint("eye")}
            />
          </g>
        ))}
        <path
          d="M133 119q8 9 16 0"
          stroke="#a8edff"
          fill="none"
          strokeWidth="3.7"
          strokeLinecap="round"
        />
        <ellipse cx="221" cy="108" rx="20" ry="30" fill="#36369a" />
        <ellipse cx="225" cy="105" rx="19" ry="29" fill={paint("side")} />
        <ellipse
          cx="228"
          cy="105"
          rx="13"
          ry="22"
          fill={paint("band")}
          stroke="#b2aaff"
          strokeWidth="1.4"
        />
        <path
          d="M226 119q0 33-37 34"
          stroke="#302d78"
          strokeWidth="6"
          fill="none"
        />
        <path
          d="M228 119q0 32-37 32"
          stroke="#8285d3"
          strokeWidth="2"
          fill="none"
        />
        <rect
          x="174"
          y="144"
          width="25"
          height="13"
          rx="6.5"
          fill="#2b2a69"
          transform="rotate(-8 187 151)"
        />
        <circle cx="181" cy="151" r="2" fill="#83f6e0" />
      </g>
    </svg>
  );
}
export type Summary = Omit<Run, "results">;
export function Trend({
  runs,
  onPick,
}: {
  runs: Summary[];
  onPick: (id: number) => void;
}) {
  const id = "c" + useId().replace(/\W/g, ""),
    [over, setOver] = useState<number | null>(null);
  const min = Math.max(
    0,
    Math.min(
      60,
      Math.floor(Math.min(...runs.map((r) => (100 * r.pass) / r.total)) / 20) *
        20,
    ),
  );
  const pts = runs.map((r, i) => ({
    x: runs.length === 1 ? 50 : (100 * i) / (runs.length - 1),
    y: (100 * (100 - (100 * r.pass) / r.total)) / (100 - min),
    r,
  }));
  const path = pts
    .map((p, i) => {
      if (!i) return "M" + p.x + "," + p.y;
      const a = pts[i - 1],
        dx = (p.x - a.x) * 0.42;
      return `C${a.x + dx},${a.y} ${p.x - dx},${p.y} ${p.x},${p.y}`;
    })
    .join(" ");
  return (
    <div className="trend">
      {[0, 1, 2, 3, 4].map((n) => (
        <div className="hline" key={n} style={{ top: n * 25 + "%" }}>
          <span>{Math.round(100 - ((100 - min) * n) / 4)}%</span>
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#634eff" stopOpacity=".22" />
            <stop offset="1" stopColor="#675aff" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {pts.length > 1 && (
          <>
            <path d={path + "L100 100L0 100Z"} fill={"url(#" + id + ")"} />
            <path
              d={path}
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="#6452f6"
              strokeWidth="2.7"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      {pts.map((p, i) => (
        <div
          className={
            "point " +
            (i === pts.length - 1 ? "end " : "") +
            (over === i ? "focus" : "")
          }
          key={p.r.id}
          style={{ left: p.x + "%" }}
        >
          <button
            style={{ top: p.y + "%" }}
            aria-label={
              "Run " +
              p.r.id +
              ", " +
              Math.round((100 * p.r.pass) / p.r.total) +
              " percent"
            }
            onClick={() => onPick(p.r.id)}
            onMouseEnter={() => setOver(i)}
            onMouseLeave={() => setOver(null)}
            onFocus={() => setOver(i)}
            onBlur={() => setOver(null)}
          />
          {((i % Math.max(1, Math.ceil(pts.length / 6)) === 0 &&
            i !== pts.length - 2) ||
            i === pts.length - 1) && (
            <span className="axis">#{String(p.r.id).padStart(2, "0")}</span>
          )}
          {over === i && (
            <div
              className="tooltip"
              style={{
                top: p.y + "%",
                left: p.x > 78 ? "-96px" : p.x < 20 ? "4px" : "-55px",
              }}
            >
              Run #{p.r.id} · {Math.round((100 * p.r.pass) / p.r.total)}%
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

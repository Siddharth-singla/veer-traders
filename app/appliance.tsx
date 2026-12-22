import { useId } from "react";
import ExtraArt from "./extra-art";
import { suggest } from "@/lib/illustrations";
export default function Appliance({
  slug,
  icon,
}: {
  slug: string;
  icon?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const silver = "url(#s" + id + ")",
    glass = "url(#g" + id + ")",
    kind =
      icon ||
      (slug.startsWith("cat-") ? suggest(slug.slice(4, -9)).icon : slug);
  const art: Record<string, React.ReactNode> = {
    geysers: (
      <g>
        <rect x="55" y="14" width="82" height="117" rx="27" fill={silver} />
        <path
          d="M57 103Q96 118 135 103V112Q132 133 96 132Q61 132 57 112Z"
          fill={glass}
        />
        <circle cx="96" cy="45" r="13" fill="white" />
        <path d="M96 45 103 39" strokeWidth="2" />
        <circle cx="96" cy="93" r="9" fill="#4d6561" />
        <path d="M78 130V143M115 130V143" strokeWidth="8" />
        <path d="M74 140h8" stroke="#5585a4" strokeWidth="6" />
        <path d="M111 140h8" stroke="#ba6942" strokeWidth="6" />
      </g>
    ),
    "led-lights": (
      <g>
        <path d="M57 63A39 39 0 1 1 135 63L116 101H76Z" fill="#fff5c9" />
        <path d="M57 63Q96 70 135 63L116 109H76Z" fill={silver} />
        <rect x="78" y="109" width="36" height="24" rx="6" fill="#91a09c" />
        <path
          d="M80 113H112M80 119H112M80 125H112M89 136H104"
          strokeWidth="3"
        />
        <path
          d="M96 5V15M48 16L56 24M136 24L144 16M37 53H47M145 53H155"
          stroke="#cc9133"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    ),
    irons: (
      <g>
        <path d="M21 117Q58 87 87 52Q98 39 122 39H146L168 117Z" fill={silver} />
        <path d="M65 78 93 52H132L140 79Z" fill="#628481" />
        <path d="M21 117Q75 75 147 86L161 121H19Z" fill={glass} />
        <path d="M20 122H169V128H20Z" fill={silver} />
        <path d="M147 46Q176 30 174 75" strokeWidth="4" />
        <path d="M77 100H113" stroke="#f4cc7b" strokeWidth="4" />
      </g>
    ),
    speakers: (
      <g>
        {[29, 98].map((x) => (
          <g key={x} transform={"translate(" + x + " 24)"}>
            <path d="M4 6 17 0H65L57 6V110L65 101V0" fill="#91613b" />
            <rect x="3" y="6" width="54" height="104" rx="3" fill="#243b3b" />
            {[
              [28, 12],
              [75, 21],
            ].map(([y, r]) => (
              <g key={y}>
                <circle
                  cx="30"
                  cy={y}
                  r={r}
                  fill={glass}
                  stroke="#c49659"
                  strokeWidth="2"
                />
                <circle cx="30" cy={y} r={r / 2} fill="#263737" />
              </g>
            ))}
          </g>
        ))}
      </g>
    ),
    "hair-dryers": (
      <g transform="rotate(-14 96 80)">
        <path d="M82 65 76 132Q86 140 99 134L110 66Z" fill={glass} />
        <path
          d="M56 42 129 26Q165 26 158 66Q155 78 130 79L56 70Z"
          fill={silver}
        />
        <path d="M26 46H57V68H26Z" fill="#344d4b" />
        <ellipse cx="141" cy="53" rx="15" ry="24" fill={glass} />
        <path d="M135 42V64M141 36V70M147 42V64" stroke="#dce7df" />
        <rect x="86" y="86" width="8" height="15" rx="3" fill="#ffc568" />
        <path d="M88 136q0 17 24 13" strokeWidth="3" />
      </g>
    ),
    "decorative-lights": (
      <g>
        {[52, 96, 140].map((x, i) => (
          <g key={x}>
            <path d={"M" + x + " 12V" + (i === 1 ? 93 : 52)} strokeWidth="2" />
            <g transform={"translate(" + x + " " + (i === 1 ? 99 : 58) + ")"}>
              <circle cy="24" r="12" fill="#ffdc89" />
              <path d="M-27 25 -8 -5H8L27 25Z" fill={glass} />
              <path d="M-26 25H26" stroke="#c99141" strokeWidth="3" />
              <rect x="-6" y="-12" width="12" height="9" fill="#dca54f" />
            </g>
          </g>
        ))}
        <rect x="39" y="9" width="114" height="6" rx="2" fill="#2d4646" />
      </g>
    ),
    motors: (
      <g>
        <rect x="45" y="56" width="115" height="61" rx="10" fill={glass} />
        <path d="M45 123H155L145 110H58Z" fill="#466561" />
        <rect x="86" y="40" width="43" height="17" rx="3" fill="#88a8ab" />
        {[63, 72, 81, 90, 99, 108, 117, 126, 135].map((x) => (
          <path
            key={x}
            d={"M" + x + " 59V110"}
            strokeWidth="4"
            stroke="#86a7a3"
          />
        ))}
        <ellipse cx="55" cy="86" rx="25" ry="33" fill="#99b9b7" />
        <ellipse cx="51" cy="86" rx="16" ry="23" fill={glass} />
        <path d="M16 79H51V93H16Z" fill={silver} />
      </g>
    ),
    trimmers: (
      <g transform="rotate(16 96 82)">
        <rect x="74" y="30" width="44" height="114" rx="17" fill={glass} />
        <path d="M72 22H120V39L107 49H85L72 39Z" fill={silver} />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={"M" + (74 + i * 4) + " 14V29"} strokeWidth="2" />
        ))}
        <rect x="87" y="55" width="18" height="72" rx="9" fill="#bbcaca" />
        <circle cx="96" cy="70" r="6" fill="#28423c" />
        <path d="M93 116H99" stroke="#f0c05f" strokeWidth="3" />
      </g>
    ),
    "air-conditioners": (
      <g transform="translate(6 34) skewY(-4)">
        <path d="M12 12 36 4 172 10 152 19Z" fill="#fff" />
        <path d="M152 19 172 10 170 61 153 73Z" fill="#b3bfbc" />
        <rect x="12" y="12" width="146" height="61" rx="8" fill={silver} />
        <path d="M16 55H154L150 69H21Z" fill="#344747" />
        <path d="M23 59H148M26 63H145M29 67H142" stroke="#a7bab3" />
        <path d="M16 19H153" stroke="#fff" strokeWidth="3" />
        <rect x="123" y="39" width="22" height="8" rx="3" fill="#496360" />
        <path d="M130 43h7" stroke="#e7eec4" />
        {[0, 1, 2].map((n) => (
          <path
            key={n}
            d={`M${48 + n * 31} 82q7 6 0 13t0 13`}
            stroke="#568589"
            fill="none"
            strokeWidth="2"
          />
        ))}
      </g>
    ),
    refrigerators: (
      <g transform="translate(48 5)">
        <path d="M14 9 35 3 98 8 78 13Z" fill="#fafaf6" />
        <path d="M78 13 98 8V139L78 147Z" fill="#849794" />
        <rect x="12" y="9" width="68" height="138" rx="5" fill={silver} />
        <path d="M12 57H80M12 144H80" strokeWidth="3" />
        <path d="M46 10V56" stroke="#788886" />
        <path
          d="M40 32V51M52 32V51M20 65V92"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="57" y="19" width="15" height="5" rx="1" fill="#344747" />
      </g>
    ),
    "washing-machines": (
      <g transform="translate(37 19)">
        <path d="M14 12 37 2 110 8 90 16Z" fill="white" />
        <path d="M90 13 110 8V114L90 125Z" fill="#99a9a6" />
        <rect x="9" y="12" width="83" height="113" rx="5" fill={silver} />
        <path d="M9 35H92M9 117H92" stroke="#81918f" />
        <rect x="16" y="18" width="19" height="10" fill="#fff" />
        <circle cx="47" cy="23" r="7" fill="#9caeac" />
        <circle cx="46" cy="22" r="5" fill="white" />
        <rect x="60" y="18" width="25" height="11" rx="2" fill="#283a40" />
        <circle cx="50" cy="75" r="32" fill="#e3e9e5" strokeWidth="2" />
        <circle cx="50" cy="75" r="27" fill={glass} strokeWidth="4" />
        <path
          d="M29 70Q35 47 58 55"
          stroke="#bacfce"
          strokeWidth="3"
          fill="none"
        />
        <circle cx="80" cy="109" r="4" fill="none" />
      </g>
    ),
    fans: (
      <g>
        <path d="M93 11H99V76H93Z" fill="#806444" />
        <path d="M78 12H114L105 26H87Z" fill={silver} />
        <g transform="translate(96 88) scale(1 .58) rotate(-20)">
          {[0, 120, 240].map((n) => (
            <g key={n} transform={"rotate(" + n + ")"}>
              <path
                d="M9 -6 78 -17Q89 -18 90 -10L88 11Q86 18 76 16L9 6Z"
                fill="#a86b3c"
              />
              <path d="M16 1H81" stroke="#f0bd81" strokeWidth="3" />
            </g>
          ))}
        </g>
        <ellipse cx="96" cy="88" rx="21" ry="13" fill="#384745" />
        <ellipse cx="96" cy="94" rx="18" ry="10" fill="#ce9754" />
        <ellipse cx="96" cy="96" rx="13" ry="7" fill="#293c39" />
      </g>
    ),
    televisions: (
      <g>
        <path d="M44 122 26 141M148 122 166 141" strokeWidth="5" />
        <rect
          x="10"
          y="26"
          width="172"
          height="103"
          rx="3"
          fill={glass}
          strokeWidth="5"
        />
        <circle cx="128" cy="64" r="21" fill="#f5c37a" stroke="none" />
        <path
          d="M14 105 53 65 92 103 132 83 178 101V124H14Z"
          stroke="none"
          fill="#78a09d"
        />
        <path d="M14 118 103 86 178 114V125H14Z" fill="#173d3f" stroke="none" />
      </g>
    ),
  };
  return (
    <svg
      className="appliance"
      data-illustration={kind}
      aria-hidden="true"
      viewBox="0 0 192 164"
      fill="none"
      stroke="#435956"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={"s" + id}>
          <stop stopColor="#d0dbd8" />
          <stop offset=".35" stopColor="#fff" />
          <stop offset="1" stopColor="#c1ceca" />
        </linearGradient>
        <linearGradient id={"g" + id} x2="1" y2="1">
          <stop stopColor="#172e38" />
          <stop offset=".55" stopColor="#628181" />
          <stop offset="1" stopColor="#20363c" />
        </linearGradient>
      </defs>
      <ellipse
        cx="98"
        cy="151"
        rx="59"
        ry="4"
        fill="#244840"
        opacity=".1"
        stroke="none"
      />
      {art[kind] || <ExtraArt kind={kind} s={silver} g={glass} />}
    </svg>
  );
}

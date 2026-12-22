import {
  Headphones,
  CookingPot,
  Smartphone,
  Laptop,
  Router,
} from "lucide-react";
export default function ExtraArt({
  kind,
  s,
  g,
}: {
  kind: string;
  s: string;
  g: string;
}) {
  const gold = "#e9b156",
    green = "#517972",
    red = "#d66b45",
    white = "#fffdf3";
  const slots = (n: number, x: number, y: number, h: number, step = 6) =>
    Array.from({ length: n }, (_, i) => (
      <path
        key={i}
        d={`M${x + i * step} ${y}v${h}`}
        strokeWidth="2"
        strokeLinecap="round"
      />
    ));
  switch (kind) {
    case "toast":
      return (
        <g>
          <rect x="24" y="75" width="144" height="56" rx="19" fill={g} />
          <path
            d="M24 101L41 49Q44 38 60 38H132Q148 38 151 49L168 101Q164 115 146 115H46Q28 115 24 101Z"
            fill={s}
          />
          <path
            d="M50 115v21h92v-21"
            fill="none"
            stroke="#27403c"
            strokeWidth="10"
          />
          <rect x="81" y="107" width="30" height="18" rx="4" fill={g} />
          <circle cx="87" cy="59" r="5" fill={red} />
          <circle cx="105" cy="59" r="5" fill="#78b37d" />
          <path d="M56 85H136M54 91H138" stroke={green} />
        </g>
      );
    case "blender":
      return (
        <g transform="rotate(18 96 80)">
          <rect x="89" y="60" width="14" height="74" fill={s} />
          <path d="M76 26Q76 7 96 7T116 26L108 80H84Z" fill={s} />
          <rect x="86" y="16" width="20" height="44" rx="10" fill={g} />
          <circle cx="96" cy="30" r="6" fill={gold} />
          <path d="M72 145Q72 124 96 124T120 145Z" fill={s} />
          <ellipse cx="96" cy="145" rx="24" ry="5" fill={g} />
          <path d="M84 144l22 3" stroke="white" strokeWidth="3" />
        </g>
      );
    case "starter":
      return (
        <g>
          <rect x="53" y="14" width="86" height="124" rx="9" fill={g} />
          <rect x="48" y="18" width="84" height="121" rx="8" fill={s} />
          <rect x="60" y="28" width="60" height="30" rx="3" fill={white} />
          <path d="M69 49q21-26 42 0M90 53l8-15" />
          <circle cx="90" cy="81" r="14" fill={green} />
          <circle cx="90" cy="116" r="14" fill={red} />
          <path d="M90 75v12M84 116h12" stroke="white" strokeWidth="3" />
        </g>
      );
    case "changeover":
      return (
        <g>
          <rect x="31" y="29" width="130" height="108" rx="9" fill={s} />
          <rect x="43" y="40" width="106" height="85" rx="4" fill={white} />
          <circle cx="96" cy="87" r="32" fill={g} />
          <circle cx="96" cy="87" r="22" fill={s} />
          <rect
            x="87"
            y="55"
            width="18"
            height="64"
            rx="6"
            transform="rotate(39 96 87)"
            fill={red}
          />
          <path d="M57 57v12M130 57v12M136 57v12" strokeWidth="3" />
        </g>
      );
    case "pump":
      return (
        <g>
          <path d="M32 132h132v10H32Z" fill={g} />
          <rect x="64" y="56" width="102" height="72" rx="19" fill={green} />
          <rect x="98" y="42" width="41" height="17" rx="3" fill={s} />
          {slots(8, 99, 68, 48)}
          <path d="M47 58V30h26v28M41 30h38v-8H41Z" fill={s} />
          <circle cx="59" cy="94" r="41" fill={g} />
          <circle cx="59" cy="94" r="30" fill={green} />
          <circle cx="59" cy="94" r="18" fill={gold} />
          <circle cx="59" cy="94" r="11" fill={g} />
        </g>
      );
    case "induction":
      return (
        <g>
          <path d="M55 111v23H43v7h111v-7h-13v-23" fill={g} />
          <rect x="43" y="43" width="128" height="79" rx="26" fill={green} />
          <path
            d="M70 54H153M70 65H153M70 76H153M70 87H153M70 98H153M70 109H153"
            strokeWidth="4"
          />
          <rect x="86" y="26" width="48" height="20" rx="4" fill={s} />
          <ellipse cx="58" cy="83" rx="26" ry="39" fill={s} />
          <ellipse cx="58" cy="83" rx="17" ry="27" fill={g} />
          <rect x="12" y="75" width="46" height="16" rx="5" fill={s} />
        </g>
      );
    case "cable":
      return (
        <g>
          {[105, 95, 85, 75, 65].map((y) => (
            <ellipse
              key={y}
              cx="90"
              cy={y}
              rx="59"
              ry="29"
              stroke={y === 85 ? gold : green}
              strokeWidth="10"
            />
          ))}
          <path
            d="M39 55Q78 16 133 49Q173 65 159 101"
            stroke="#304845"
            strokeWidth="10"
          />
          <path d="M159 100l-15 22m15-22 10 24" stroke={red} strokeWidth="5" />
          <path d="M144 122l-5 10m30-8 4 10" stroke="#b87838" strokeWidth="4" />
        </g>
      );
    case "socket":
      return (
        <g>
          <rect x="25" y="26" width="110" height="110" rx="13" fill={s} />
          <circle cx="80" cy="81" r="44" fill={white} />
          {[
            [80, 61],
            [60, 96],
            [100, 96],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="7" fill={g} />
          ))}
          <g transform="rotate(-34 144 103)">
            <path d="M133 85V62M155 85V62" strokeWidth="6" />
            <path d="M118 81h52v14q0 25-26 25t-26-25Z" fill={g} />
            <path d="M144 120v28" strokeWidth="8" />
          </g>
        </g>
      );
    case "oven":
      return (
        <g>
          <rect x="12" y="37" width="168" height="96" rx="8" fill={s} />
          <rect x="20" y="45" width="119" height="79" rx="4" fill={g} />
          <path d="M129 57v55" stroke={white} strokeWidth="5" />
          <rect x="146" y="47" width="26" height="15" fill={g} />
          <circle cx="159" cy="82" r="11" fill={s} />
          <circle cx="159" cy="110" r="11" fill={s} />
          <path
            d="M47 96l29-29m-15 31 29-29"
            stroke="white"
            opacity=".45"
            strokeWidth="3"
          />
        </g>
      );
    case "inverter":
      return (
        <g>
          <path d="M13 62l29-26h119l17 26" fill={s} />
          <rect x="13" y="62" width="165" height="72" rx="9" fill={g} />
          <rect x="23" y="73" width="72" height="47" rx="4" fill="#b0d8bd" />
          <path d="M31 96q14-32 28 0t28 0" strokeWidth="3" />
          <circle cx="115" cy="97" r="11" fill={gold} />
          {slots(5, 138, 80, 34)}
        </g>
      );
    case "battery":
      return (
        <g>
          <rect x="34" y="31" width="22" height="25" rx="4" fill={red} />
          <rect x="136" y="31" width="22" height="25" rx="4" fill={g} />
          <rect x="20" y="51" width="152" height="86" rx="8" fill={s} />
          <rect x="17" y="48" width="158" height="20" rx="4" fill={g} />
          <path d="M34 93h22M45 82v22M136 93h22" strokeWidth="5" />
          <path d="M102 74L78 105h16l-5 26 25-35H98Z" fill={gold} />
        </g>
      );
    case "mixer":
      return (
        <g>
          <path d="M120 33h22q14 0 4 28l-14 11h-14" strokeWidth="8" />
          <path d="M59 26h71l-11 60H70Z" fill={s} />
          <rect x="54" y="17" width="81" height="14" rx="6" fill={g} />
          <path d="M68 82h53l19 56H49Z" fill={green} />
          <circle cx="94" cy="111" r="15" fill={s} />
          <path d="M94 111l7-10" strokeWidth="4" />
          <path d="M14 97h39l-5 39H21Z" fill={s} />
          <rect x="10" y="91" width="47" height="9" rx="4" fill={g} />
        </g>
      );
    case "cooktop":
      return (
        <g>
          <path d="M12 116l17-79h134l17 79v14H12Z" fill={s} />
          <path d="M12 116l17-79h134l17 79Z" fill={g} />
          {[60, 132].map((x) => (
            <g key={x}>
              <ellipse
                cx={x}
                cy="75"
                rx="30"
                ry="24"
                stroke="#f1c47c"
                strokeWidth="2"
              />
              <ellipse cx={x} cy="75" rx="21" ry="16" stroke={white} />
              <circle cx={x} cy="123" r="5" fill={g} />
            </g>
          ))}
        </g>
      );
    case "hood":
      return (
        <g>
          <rect x="68" y="10" width="56" height="83" fill={s} />
          {slots(6, 80, 20, 16)}
          <path d="M16 98l52-34h56l52 34v14H16Z" fill={s} />
          <path d="M16 99h160v14H16Z" fill={g} />
          <path d="M43 115h27m52 0h27" stroke={gold} strokeWidth="5" />
          <path
            d="M70 143q-13-6 0-17m27 17q-13-6 0-17m27 17q-13-6 0-17"
            stroke={green}
            strokeWidth="3"
          />
        </g>
      );
    case "egg":
      return (
        <g>
          <rect x="82" y="21" width="28" height="19" rx="8" fill={g} />
          <path d="M33 101Q33 34 96 34T159 101Z" fill={s} />
          {[60, 96, 132].map((x) => (
            <ellipse key={x} cx={x} cy="83" rx="16" ry="24" fill="#ffedc9" />
          ))}
          <rect x="26" y="100" width="140" height="37" rx="13" fill={g} />
          <circle cx="96" cy="118" r="9" fill={gold} />
        </g>
      );
    case "heater":
      return (
        <g>
          <rect x="28" y="27" width="136" height="106" rx="14" fill={s} />
          <rect x="38" y="42" width="116" height="79" rx="7" fill={g} />
          <path
            d="M47 58h98M47 81h98M47 104h98"
            stroke="#ff9b51"
            strokeWidth="7"
          />
          {slots(9, 48, 42, 79, 12)}
          <path d="M44 134v8h23v-8m58 0v8h23v-8" fill={g} />
        </g>
      );
    case "kettle":
      return (
        <g>
          <path d="M124 45q62-18 6 70" strokeWidth="10" />
          <path d="M60 47h66l12 88H46l8-58-27-33 33 14Z" fill={s} />
          <rect x="55" y="34" width="75" height="14" rx="7" fill={g} />
          <rect x="85" y="63" width="15" height="54" rx="7" fill={green} />
        </g>
      );
    default: {
      const Icon = (
        {
          pot: CookingPot,
          phone: Smartphone,
          laptop: Laptop,
          headphones: Headphones,
          router: Router,
        } as Record<string, typeof Laptop>
      )[kind];
      return Icon ? (
        <Icon
          x={40}
          y={22}
          width={112}
          height={112}
          strokeWidth={1.1}
          fill={s}
          stroke="#375551"
        />
      ) : null;
    }
  }
}

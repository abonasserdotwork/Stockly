
export default function CatBike() {
  return (
    <svg
      className="cat-bike-svg"
      viewBox="0 0 360 235"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="An orange tabby cat riding a bicycle"
    >
      <defs>
        <linearGradient id="catFur" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD18A" />
          <stop offset="55%" stopColor="#F49A4B" />
          <stop offset="100%" stopColor="#C96632" />
        </linearGradient>
        <linearGradient id="bikeFrame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7C9A8" />
          <stop offset="100%" stopColor="#527D62" />
        </linearGradient>
        <filter id="catShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* BICYCLE */}
      <g id="bicycle">
        {/* Wheels: same exact height and radius */}
        {[72, 288].map((cx) => (
          <g key={cx} className="bike-wheel">
            <circle
              cx={cx}
              cy="178"
              r="42"
              fill="#142C25"
              fillOpacity=".25"
              stroke="#E9E1C8"
              strokeWidth="5"
            />
            <circle
              cx={cx}
              cy="178"
              r="36"
              fill="none"
              stroke="#AAB7A2"
              strokeWidth="1.5"
            />
            <g stroke="#E9E1C8" strokeWidth="1.5">
              <path d={`M${cx} 136 V220`} />
              <path d={`M${cx - 42} 178 H${cx + 42}`} />
              <path d={`M${cx - 30} 148 L${cx + 30} 208`} />
              <path d={`M${cx - 30} 208 L${cx + 30} 148`} />
              <path d={`M${cx - 16} 139 L${cx + 16} 217`} />
              <path d={`M${cx - 39} 162 L${cx + 39} 194`} />
              <path d={`M${cx - 39} 194 L${cx + 39} 162`} />
            </g>
            <circle cx={cx} cy="178" r="5" fill="#E9D6A6" />
          </g>
        ))}

        {/* Frame */}
        <g
          fill="none"
          stroke="url(#bikeFrame)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Rear axle to crank */}
          <path d="M72 178 L180 178" />
          {/* Crank to saddle */}
          <path d="M180 178 L135 112 L72 178" />
          {/* Saddle to front head tube */}
          <path d="M135 112 L235 112" />
          {/* Head tube to crank */}
          <path d="M235 112 L180 178" />
          {/* Front fork */}
          <path d="M235 112 L288 178" />
        </g>

        {/* Seat post and saddle */}
        <path d="M135 112 L126 92" stroke="#B7C8A9" strokeWidth="6" />
        <path
          d="M109 91 Q126 84 143 91"
          fill="none"
          stroke="#D3A47A"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Handlebar */}
        <path
          d="M235 112 L247 76 L267 76"
          fill="none"
          stroke="#B7C8A9"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M260 76 Q274 68 280 78"
          fill="none"
          stroke="#D3DCC5"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Crank */}
        <g className="bike-crank">
          <circle cx="180" cy="178" r="8" fill="#E6C48C" />
          <path
            d="M180 178 L197 194 M180 178 L163 162"
            stroke="#D9BD8A"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M197 194 h12 M163 162 h-12"
            stroke="#D9BD8A"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* CAT */}
      <g id="cat" className="cat-bounce">
        {/* Tail */}
        <g className="cat-tail">
          <path
            d="M145 105 C104 119 91 91 105 67 C112 55 126 60 129 70"
            fill="none"
            stroke="#B95E31"
            strokeWidth="19"
            strokeLinecap="round"
          />
          <path
            d="M145 105 C104 119 91 91 105 67 C112 55 126 60 129 70"
            fill="none"
            stroke="url(#catFur)"
            strokeWidth="14"
            strokeLinecap="round"
          />
        </g>

        {/* Body */}
        <ellipse
          cx="164"
          cy="103"
          rx="42"
          ry="27"
          transform="rotate(-9 164 103)"
          fill="url(#catFur)"
        />
        <ellipse
          cx="154"
          cy="111"
          rx="17"
          ry="12"
          fill="#FFE5BE"
        />

        {/* Tabby stripes */}
        <g
          fill="none"
          stroke="#B95F32"
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".8"
        >
          <path d="M142 83 Q151 94 148 103" />
          <path d="M160 78 Q169 91 165 100" />
          <path d="M178 80 Q184 91 179 98" />
        </g>

        {/* Rear leg reaching pedal */}
        <path
          d="M148 119 Q139 139 157 154 L178 174"
          fill="none"
          stroke="#D87B3C"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M178 174 L190 179"
          stroke="#FFE4BD"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Front leg reaching handlebar */}
        <path
          d="M184 91 Q210 88 229 83 L246 77"
          fill="none"
          stroke="#E98D43"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <ellipse
          cx="247"
          cy="77"
          rx="9"
          ry="7"
          transform="rotate(-25 247 77)"
          fill="#FFE3BB"
        />

        {/* Head */}
        <g id="cat-head">
          <path
            d="M174 70 L174 34 Q175 27 182 34 L197 46
               Q215 38 232 47 L246 34 Q253 28 254 38
               L253 72 Q250 99 217 101 Q183 99 174 70Z"
            fill="url(#catFur)"
            stroke="#C76D38"
            strokeWidth="2"
          />

          {/* Inner ears */}
          <path d="M180 43 L180 37 L192 48Z" fill="#EBA0A0" />
          <path d="M236 48 L249 37 L248 54Z" fill="#EBA0A0" />

          {/* Face */}
          <ellipse cx="198" cy="76" rx="12" ry="10" fill="#FFE8C9" />
          <ellipse cx="231" cy="76" rx="12" ry="10" fill="#FFE8C9" />

          {/* Eyes */}
          <g fill="#243D32">
            <ellipse cx="199" cy="66" rx="4" ry="6" />
            <ellipse cx="231" cy="66" rx="4" ry="6" />
          </g>
          <g fill="#FFF">
            <circle cx="200" cy="64" r="1.5" />
            <circle cx="232" cy="64" r="1.5" />
          </g>

          {/* Nose and smile */}
          <path d="M211 77 Q215 72 219 77 Q216 83 211 77Z" fill="#C96F70" />
          <path
            d="M215 81 Q209 89 204 84 M215 81 Q221 89 226 84"
            fill="none"
            stroke="#795044"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Whiskers */}
          <g
            stroke="#FFF0D8"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M192 78 L174 75 M192 83 L174 84" />
            <path d="M235 78 L253 75 M235 83 L253 84" />
          </g>
        </g>
      </g>
    </svg>
  );
}

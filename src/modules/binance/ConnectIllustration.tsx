import { useTranslation } from "react-i18next";

/**
 * A stylised Binance API Management card in the theme's colours, with three numbered callouts that match the steps on
 * the Connect page. It's decoration: screen readers skip it, and the numbered steps carry the instructions.
 */
export function ConnectIllustration() {
  const { t } = useTranslation();

  return (
    <svg
      viewBox="0 0 360 200"
      width="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", height: "auto" }}
    >
      <rect
        x="1"
        y="1"
        width="358"
        height="198"
        rx="16"
        fill="#0B211D"
        stroke="#2B5247"
        strokeWidth="2"
      />

      {/* The rail that carries the three callout numbers. */}
      <line x1="24" y1="28" x2="24" y2="152" stroke="#2B5247" strokeWidth="2" />

      {/* 1: the API Management screen and its Create API button. */}
      <text
        x="44"
        y="34"
        fill="#EEF5F1"
        fontSize="11"
        fontWeight="600"
        fontFamily="DM Sans, sans-serif"
      >
        {t("binance.connect.mock.title")}
      </text>
      <rect x="228" y="16" width="114" height="26" rx="13" fill="#C8F169" />
      <text
        x="285"
        y="33"
        fill="#16270C"
        fontSize="10"
        fontWeight="700"
        fontFamily="DM Sans, sans-serif"
        textAnchor="middle"
      >
        {t("binance.connect.mock.create")}
      </text>

      {/* 2: Enable Reading, on. */}
      <text
        x="44"
        y="84"
        fill="#EEF5F1"
        fontSize="11"
        fontFamily="DM Sans, sans-serif"
      >
        {t("binance.connect.mock.read")}
      </text>
      <rect x="252" y="68" width="44" height="24" rx="12" fill="#C8F169" />
      <circle cx="284" cy="80" r="8" fill="#16270C" />

      {/* 3: the API key and the secret, with the copy affordance. */}
      <text
        x="44"
        y="130"
        fill="#8BA89C"
        fontSize="9"
        fontFamily="DM Sans, sans-serif"
      >
        {t("binance.connect.mock.apiKey")}
      </text>
      <text
        x="206"
        y="130"
        fill="#8BA89C"
        fontSize="9"
        fontFamily="DM Sans, sans-serif"
      >
        {t("binance.connect.mock.secret")}
      </text>
      <rect x="44" y="138" width="146" height="30" rx="8" fill="#16372F" stroke="#2B5247" />
      <rect x="206" y="138" width="136" height="30" rx="8" fill="#16372F" stroke="#2B5247" />
      <rect x="54" y="151" width="54" height="6" rx="3" fill="#4A7266" />
      <rect x="216" y="151" width="40" height="6" rx="3" fill="#4A7266" />
      <rect x="172" y="149" width="10" height="12" rx="2" fill="none" stroke="#8BA89C" strokeWidth="1.5" />
      <rect x="176" y="145" width="10" height="12" rx="2" fill="none" stroke="#C8F169" strokeWidth="1.5" />
      <rect x="322" y="149" width="10" height="12" rx="2" fill="none" stroke="#8BA89C" strokeWidth="1.5" />
      <rect x="326" y="145" width="10" height="12" rx="2" fill="none" stroke="#C8F169" strokeWidth="1.5" />

      {[
        { y: 28, label: "1" },
        { y: 80, label: "2" },
        { y: 152, label: "3" },
      ].map(({ y, label }) => (
        <g key={label}>
          <circle cx="24" cy={y} r="10" fill="#C8F169" />
          <text
            x="24"
            y={y + 3.5}
            fill="#16270C"
            fontSize="10"
            fontWeight="700"
            fontFamily="DM Sans, sans-serif"
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

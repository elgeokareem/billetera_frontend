import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

// The app's palette, with Binance's gold for the controls the user has to touch.
const GOLD = "#F0B90B";
const INK = "#16270C";
const LIGHT = "#EEF5F1";
const DIM = "#8BA89C";
const BAR = "#4A7266";
const PANEL = "#0B211D";
const SURFACE = "#16372F";
const BORDER = "#2B5247";
const GOLD_SURFACE = "#2B2410";

/** The frame every partial Binance screen shares. The content is decoration; the step text carries the instructions. */
function MockFrame({ height, children }: { height: number; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 300 ${height}`}
      width="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", height: "auto" }}
    >
      <rect x="1" y="1" width="298" height={height - 2} rx="14" fill={PANEL} stroke={BORDER} strokeWidth="2" />
      {children}
    </svg>
  );
}

/** Binance's diamond, drawn simply. */
function BinanceMark({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 8}l8 8-8 8-8-8z`} fill={GOLD} />;
}

/** The profile menu in Binance's top bar, with Account highlighted. */
export function ProfileMenuMock() {
  const { t } = useTranslation();
  const rows = [
    { key: "dashboard", label: t("binance.connect.mock.dashboard"), y: 104 },
    { key: "assets", label: t("binance.connect.mock.assets"), y: 118 },
    { key: "orders", label: t("binance.connect.mock.orders"), y: 132 },
    { key: "account", label: t("binance.connect.mock.account"), y: 146, active: true },
    { key: "referral", label: t("binance.connect.mock.referral"), y: 160 },
    { key: "settings", label: t("binance.connect.mock.settings"), y: 174 },
    { key: "logout", label: t("auth.logout"), y: 188 },
  ];

  return (
    <MockFrame height={200}>
      <BinanceMark x={18} y={22} />
      <rect x="32" y="16" width="58" height="8" rx="4" fill={DIM} opacity="0.5" />
      <rect x="98" y="16" width="40" height="8" rx="4" fill={BAR} opacity="0.6" />
      <rect x="200" y="14" width="46" height="16" rx="8" fill={SURFACE} stroke={BORDER} />
      <circle cx="272" cy="22" r="9" fill={GOLD} />
      <circle cx="272" cy="19" r="3" fill={INK} />
      <path d="M266 27c1.2-2.8 3.4-4.2 6-4.2s4.8 1.4 6 4.2" fill={INK} />
      <circle cx="272" cy="22" r="13" fill="none" stroke={GOLD} strokeWidth="2" />

      <rect x="124" y="34" width="160" height="158" rx="10" fill={SURFACE} stroke={BORDER} />
      <circle cx="142" cy="54" r="11" fill={GOLD} />
      <circle cx="142" cy="51" r="3.4" fill={INK} />
      <path d="M135 59c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8" fill={INK} />
      <rect x="160" y="44" width="58" height="8" rx="4" fill={LIGHT} />
      <rect x="160" y="58" width="42" height="6" rx="3" fill={DIM} opacity="0.7" />
      <rect x="160" y="70" width="62" height="10" rx="5" fill={SURFACE} stroke={BORDER} />
      <text x="163" y="78" fill={DIM} fontSize="7.5" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.regularUser")}
      </text>
      <rect x="226" y="70" width="40" height="10" rx="5" fill={SURFACE} stroke={BORDER} />
      <text x="230" y="78" fill={DIM} fontSize="7.5" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.verified")}
      </text>
      <line x1="134" y1="88" x2="274" y2="88" stroke={BORDER} />

      {rows.map((row) => (
        <g key={row.key}>
          {row.active && (
            <rect x="132" y={row.y - 10} width="144" height="18" rx="5" fill={GOLD_SURFACE} />
          )}
          <rect
            x="136"
            y={row.y - 4}
            width="5"
            height="5"
            rx="1"
            fill={row.active ? GOLD : DIM}
            opacity={row.active ? 1 : 0.5}
          />
          <text
            x="148"
            y={row.y}
            fill={row.active ? GOLD : DIM}
            fontSize="9.5"
            fontFamily="DM Sans, sans-serif"
          >
            {row.label}
          </text>
        </g>
      ))}
      <line x1="134" y1="181" x2="274" y2="181" stroke={BORDER} />
    </MockFrame>
  );
}

/** The Account page sidebar, with API Management highlighted. */
export function AccountMenuMock() {
  const { t } = useTranslation();
  const items = [
    { key: "dashboard", label: t("binance.connect.mock.dashboard"), y: 30 },
    { key: "assets", label: t("binance.connect.mock.assets"), y: 44 },
    { key: "orders", label: t("binance.connect.mock.orders"), y: 58 },
    { key: "referral", label: t("binance.connect.mock.referral"), y: 72 },
    { key: "account", label: t("binance.connect.mock.account"), y: 86, open: true },
    { key: "identification", label: t("binance.connect.mock.identification"), y: 102, sub: true },
    { key: "security", label: t("binance.connect.mock.security"), y: 116, sub: true },
    { key: "payment", label: t("binance.connect.mock.payment"), y: 130, sub: true },
    { key: "apiManagement", label: t("binance.connect.mock.apiManagement"), y: 144, sub: true, active: true },
    { key: "accountStatement", label: t("binance.connect.mock.accountStatement"), y: 158, sub: true },
  ];

  return (
    <MockFrame height={190}>
      <rect x="8" y="8" width="108" height="174" rx="10" fill={SURFACE} stroke={BORDER} />
      {items.map((item) => (
        <g key={item.key}>
          {item.active && (
            <rect x="12" y={item.y - 10} width="100" height="16" rx="4" fill={GOLD_SURFACE} />
          )}
          <text
            x={item.sub ? 26 : 16}
            y={item.y}
            fill={item.active ? GOLD : item.open ? LIGHT : DIM}
            fontSize="8.5"
            fontFamily="DM Sans, sans-serif"
          >
            {item.label}
          </text>
          {item.open && (
            <path d="M102 88l4-4 4 4" fill="none" stroke={DIM} strokeWidth="1.3" strokeLinecap="round" />
          )}
        </g>
      ))}

      <text x="124" y="30" fill={LIGHT} fontSize="11" fontWeight="600" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.apiManagement")}
      </text>

      <rect x="124" y="50" width="164" height="20" rx="4" fill={SURFACE} />
      <text x="132" y="64" fill={DIM} fontSize="8" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.apiKey")}
      </text>
      <text x="240" y="64" fill={DIM} fontSize="8" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.created")}
      </text>
      <rect x="132" y="82" width="90" height="7" rx="3" fill={BAR} opacity="0.5" />
      <rect x="240" y="82" width="36" height="7" rx="3" fill={BAR} opacity="0.4" />
    </MockFrame>
  );
}

/** The API Management page, with Create API highlighted. */
export function ApiManagementMock() {
  const { t } = useTranslation();

  return (
    <MockFrame height={150}>
      <text x="16" y="30" fill={LIGHT} fontSize="13" fontWeight="600" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.apiManagement")}
      </text>
      <rect x="184" y="12" width="100" height="28" rx="14" fill={GOLD} />
      <text x="234" y="30" fill={INK} fontSize="10.5" fontWeight="700" fontFamily="DM Sans, sans-serif" textAnchor="middle">
        {t("binance.connect.mock.createApi")}
      </text>
      <rect x="180" y="8" width="108" height="36" rx="18" fill="none" stroke={GOLD} strokeWidth="2" />

      <rect x="16" y="54" width="268" height="24" rx="6" fill={SURFACE} />
      <text x="26" y="70" fill={DIM} fontSize="9.5" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.apiKey")}
      </text>
      <text x="156" y="70" fill={DIM} fontSize="9.5" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.created")}
      </text>
      <rect x="26" y="90" width="100" height="8" rx="4" fill={BAR} opacity="0.7" />
      <rect x="156" y="90" width="50" height="8" rx="4" fill={BAR} opacity="0.5" />
      <line x1="16" y1="110" x2="284" y2="110" stroke={BORDER} />
      <rect x="26" y="122" width="120" height="8" rx="4" fill={BAR} opacity="0.4" />
    </MockFrame>
  );
}

/** The Create API dialog, with System generated selected. */
export function CreateApiMock() {
  const { t } = useTranslation();

  return (
    <MockFrame height={180}>
      <text x="16" y="28" fill={LIGHT} fontSize="13" fontWeight="600" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.createApi")}
      </text>
      <path d="M274 20l10 10M284 20l-10 10" stroke={DIM} strokeWidth="2" strokeLinecap="round" />

      <text x="16" y="56" fill={DIM} fontSize="10" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.apiKeyLabel")}
      </text>
      <rect x="16" y="64" width="268" height="28" rx="6" fill={SURFACE} stroke={BORDER} />
      <rect x="26" y="73" width="100" height="8" rx="4" fill={BAR} opacity="0.6" />

      <circle cx="22" cy="112" r="6" fill="none" stroke={GOLD} strokeWidth="2" />
      <circle cx="22" cy="112" r="3" fill={GOLD} />
      <text x="36" y="115" fill={LIGHT} fontSize="11" fontWeight="600" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.systemGenerated")}
      </text>
      <text x="36" y="130" fill={DIM} fontSize="9.5" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.systemGeneratedHint")}
      </text>

      <circle cx="22" cy="154" r="6" fill="none" stroke={BAR} strokeWidth="2" />
      <text x="36" y="157" fill={DIM} fontSize="11" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.selfGenerated")}
      </text>
      <rect x="202" y="142" width="82" height="24" rx="12" fill={GOLD} />
      <text x="243" y="158" fill={INK} fontSize="10" fontWeight="700" fontFamily="DM Sans, sans-serif" textAnchor="middle">
        {t("binance.connect.mock.next")}
      </text>
    </MockFrame>
  );
}

/** The API restrictions list: only Enable Reading is checked. */
export function RestrictionsMock() {
  const { t } = useTranslation();
  const rows = [
    { key: "reading", label: t("binance.connect.mock.enableReading"), checked: true },
    { key: "spot", label: t("binance.connect.mock.spotMargin"), checked: false },
    { key: "margin", label: t("binance.connect.mock.marginLoan"), checked: false },
    { key: "futures", label: t("binance.connect.mock.futures"), checked: false },
    { key: "withdrawals", label: t("binance.connect.mock.withdrawals"), checked: false },
    { key: "transfer", label: t("binance.connect.mock.universalTransfer"), checked: false },
  ];

  return (
    <MockFrame height={230}>
      <text x="16" y="26" fill={LIGHT} fontSize="12" fontWeight="600" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.restrictions")}
      </text>
      {rows.map((row, index) => {
        const y = 46 + index * 18;
        return (
          <g key={row.key}>
            <rect
              x="16"
              y={y - 9}
              width="11"
              height="11"
              rx="2"
              fill={row.checked ? GOLD : "none"}
              stroke={row.checked ? GOLD : BAR}
              strokeWidth="1.4"
            />
            {row.checked && (
              <path
                d={`M18.5 ${y - 4}l2.2 2.2 4.3-4.3`}
                fill="none"
                stroke={INK}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <text x="34" y={y} fill={row.checked ? LIGHT : DIM} fontSize="10.5" fontFamily="DM Sans, sans-serif">
              {row.label}
            </text>
          </g>
        );
      })}

      <line x1="16" y1="154" x2="284" y2="154" stroke={BORDER} />
      <text x="16" y="170" fill={DIM} fontSize="10" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.ipRestrictions")}
      </text>
      <circle cx="22" cy="188" r="5.5" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <circle cx="22" cy="188" r="2.4" fill={GOLD} />
      <text x="34" y="191" fill={LIGHT} fontSize="10" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.unrestricted")}
      </text>
      <circle cx="22" cy="204" r="5.5" fill="none" stroke={BAR} strokeWidth="1.6" />
      <text x="34" y="207" fill={DIM} fontSize="9.5" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.restrictIp")}
      </text>
    </MockFrame>
  );
}

/** The API Key and Secret Key fields with their copy affordances. */
export function KeysMock() {
  const { t } = useTranslation();

  return (
    <MockFrame height={140}>
      <text x="16" y="24" fill={DIM} fontSize="10" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.apiKey")}
      </text>
      <rect x="16" y="32" width="268" height="30" rx="6" fill={SURFACE} stroke={BORDER} />
      <rect x="26" y="43" width="100" height="8" rx="4" fill={BAR} opacity="0.7" />
      <rect x="254" y="40" width="12" height="14" rx="2" fill="none" stroke={DIM} strokeWidth="1.4" />
      <rect x="258" y="36" width="12" height="14" rx="2" fill="none" stroke={GOLD} strokeWidth="1.4" />

      <text x="16" y="86" fill={DIM} fontSize="10" fontFamily="DM Sans, sans-serif">
        {t("binance.connect.mock.secretKey")}
      </text>
      <rect x="16" y="94" width="268" height="30" rx="6" fill={SURFACE} stroke={BORDER} />
      <rect x="26" y="105" width="76" height="8" rx="4" fill={BAR} opacity="0.7" />
      <path d="M232 109c3-4 8-6 12-6s9 2 12 6c-3 4-8 6-12 6s-9-2-12-6z" fill="none" stroke={DIM} strokeWidth="1.3" />
      <circle cx="244" cy="109" r="2.5" fill={DIM} />
      <rect x="264" y="102" width="12" height="14" rx="2" fill="none" stroke={DIM} strokeWidth="1.4" />
      <rect x="268" y="98" width="12" height="14" rx="2" fill="none" stroke={GOLD} strokeWidth="1.4" />
    </MockFrame>
  );
}

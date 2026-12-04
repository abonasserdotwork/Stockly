import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Boxes,
  ChartNoAxesCombined,
  CircleCheck,
  CircleX,
  LayoutDashboard,
  Package,
  ReceiptText,
  TriangleAlert,
} from "lucide-react";
import Badge from "../../ui/Badge";
import CountUp from "../../ui/CountUp";
import { useLanguage } from "../../../hooks/useLanguage";

const lowStock = [
  { name: "Oat Milk 1L", left: "4 left", tone: "warning", icon: TriangleAlert, label: "Low stock" },
  { name: "Olive Oil 500ml", left: "0 left", tone: "danger", icon: CircleX, label: "Out of stock" },
  { name: "Green Tea Box", left: "7 left", tone: "warning", icon: TriangleAlert, label: "Low stock" },
];

const navIcons = [LayoutDashboard, Package, ReceiptText, ChartNoAxesCombined];

function Chip({ className, delay, children }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      animate={reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 5, delay, repeat: Infinity, ease: "easeInOut" }}
      className={`absolute hidden items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-ink shadow-pop md:flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

// A coded "screenshot" of the dashboard. It tilts toward the pointer.
export default function HeroPreview() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 16 });
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 120, damping: 16 });

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  }
  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div
      className="relative mx-auto mt-14 max-w-5xl px-2 sm:px-6"
      onPointerMove={reduce ? undefined : handleMove}
      onPointerLeave={reduce ? undefined : handleLeave}
    >
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1200 }}
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-pop"
      >
        <div className="flex items-center gap-2 border-b border-border bg-page px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
          <span className="ml-3 text-xs font-medium text-muted">{t("Overview")}</span>
        </div>

        <div className="grid grid-cols-[52px_minmax(0,1fr)] text-left">
          <div className="flex flex-col items-center gap-2 bg-sidebar py-4">
            {navIcons.map((Icon, index) => (
              <span
                key={index}
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  index === 0 ? "bg-primary text-white" : "text-white/70"
                }`}
              >
                <Icon size={16} />
              </span>
            ))}
          </div>

          <div className="space-y-4 bg-page p-4 sm:p-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total products", value: <CountUp to={248} />, icon: Boxes, tint: "bg-primary/10 text-primary" },
                { label: "Low-stock items", value: <CountUp to={12} />, icon: TriangleAlert, tint: "bg-warning-soft text-warning" },
                { label: "Sales, 30 days", value: <CountUp to={84500} prefix="EGP " />, icon: ChartNoAxesCombined, tint: "bg-info-soft text-info" },
              ].map(({ label, value, icon: Icon, tint }) => (
                <div key={label} className="rounded-xl border border-border bg-surface p-3 sm:p-4">
                  <span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}>
                    <Icon size={15} />
                  </span>
                  <p className="truncate text-[11px] font-medium text-muted sm:text-xs">{t(label)}</p>
                  <p className="mt-0.5 truncate text-base font-bold text-ink sm:text-2xl">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 md:grid-cols-[3fr_2fr]">
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="mb-2 text-sm font-semibold text-ink">{t("Sales over time")}</p>
                <svg viewBox="0 0 400 120" className="h-28 w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style={{ stopColor: "var(--color-primary)", stopOpacity: 0.28 }} />
                      <stop offset="100%" style={{ stopColor: "var(--color-primary)", stopOpacity: 0.02 }} />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d="M0,92 C40,82 62,98 100,72 S160,52 200,60 S262,30 300,42 S360,16 400,24 L400,120 L0,120 Z"
                    fill="url(#heroArea)"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 1 }}
                  />
                  <motion.path
                    d="M0,92 C40,82 62,98 100,72 S160,52 200,60 S262,30 300,42 S360,16 400,24"
                    className="fill-none stroke-primary"
                    strokeWidth="3"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6, delay: 0.6, ease: "easeOut" }}
                  />
                </svg>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="mb-2 text-sm font-semibold text-ink">{t("Low-stock items")}</p>
                <ul className="space-y-2">
                  {lowStock.map((item) => (
                    <li key={item.name} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">{t(item.name)}</p>
                        <p className="text-[11px] text-muted">{t(item.left)}</p>
                      </div>
                      <Badge tone={item.tone} icon={item.icon} label={item.label} className="shrink-0" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <Chip className="-top-4 left-10 lg:left-14" delay={0}>
        <CircleCheck size={16} className="text-success" />
        {t("Sale INV-1042 completed")}
      </Chip>
      <Chip className="-bottom-4 right-10 lg:right-14" delay={1.2}>
        <TriangleAlert size={16} className="text-warning" />
        {t("Oat Milk 1L is running low")}
      </Chip>
    </div>
  );
}

"use client";

const LOGOS = [
  "ACME",
  "GLOBEX",
  "SOYLENT",
  "INITECH",
  "UMBRELLA",
  "MASSIVE",
  "HOOLI",
  "PIEDPIPER",
];

function CornerBrackets() {
  const s = "5px";
  const color = "rgba(255,255,255,0.4)";
  return (
    <>
      <span
        className="absolute top-0 left-0 pointer-events-none"
        style={{
          width: s,
          height: s,
          borderTop: `1px solid ${color}`,
          borderLeft: `1px solid ${color}`,
        }}
      />
      <span
        className="absolute top-0 right-0 pointer-events-none"
        style={{
          width: s,
          height: s,
          borderTop: `1px solid ${color}`,
          borderRight: `1px solid ${color}`,
        }}
      />
      <span
        className="absolute bottom-0 left-0 pointer-events-none"
        style={{
          width: s,
          height: s,
          borderBottom: `1px solid ${color}`,
          borderLeft: `1px solid ${color}`,
        }}
      />
      <span
        className="absolute bottom-0 right-0 pointer-events-none"
        style={{
          width: s,
          height: s,
          borderBottom: `1px solid ${color}`,
          borderRight: `1px solid ${color}`,
        }}
      />
    </>
  );
}

const tripled = [...LOGOS, ...LOGOS, ...LOGOS];

export default function LogoStrip() {
  return (
        <div
      className="overflow-hidden py-4"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <div className="flex animate-scroll-logos whitespace-nowrap">
        {tripled.map((name, i) => (
          <div
            key={i}
            className="relative flex items-center justify-center px-10 py-5 min-w-[130px] border-r border-foreground/10"
          >
            <CornerBrackets />
            <span
              className="text-foreground/80 text-[15px] font-bold tracking-[0.08em] italic"
            >
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";

const SECTIONS = [
  { id: "hero", label: "Hero", num: "01" },
  { id: "quick-actions", label: "Actions", num: "02" },
  { id: "analytics", label: "Analytics", num: "03" },
  { id: "budget", label: "Budget", num: "04" },
  { id: "transactions", label: "Transactions", num: "05" },
  { id: "insights", label: "Insights", num: "06" },
  { id: "statements", label: "Statements", num: "07" },
  { id: "reports", label: "Reports", num: "08" },
];

function ProgressRail() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
    );

    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="progress-rail">
      {SECTIONS.map((s) => (
        <button
          key={s.id}
          className={`pr-item${active === s.id ? " active" : ""}`}
          onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })}
        >
          <div className="pr-dot" />
          <div className="pr-meta">
            <span className="pr-num">{s.num}</span>
            <span className="pr-label">{s.label}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

export default ProgressRail;

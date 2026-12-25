"use client";
import { Download } from "lucide-react";
import { bomTemplate, inventoryTemplate } from "../../lib/sampleData";
import { download } from "../../lib/exporters";
export default function Downloads() {
  return (
    <div className="actions">
      {["BOM", "Inventory"].map((s, i) => (
        <button
          className="primary"
          key={s}
          onClick={() =>
            download(
              "kitpick-" + s.toLowerCase() + "-template.csv",
              i ? inventoryTemplate : bomTemplate,
            )
          }
        >
          <Download />
          One-Click Download {s} CSV Template
        </button>
      ))}
    </div>
  );
}

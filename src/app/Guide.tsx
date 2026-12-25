import ScrollTable from "./ScrollTable";
import { ArrowRight } from "lucide-react";
export function Guide({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <article>
        {children}
        <a className="btn primary cta" href="/">
          Open the workbench <ArrowRight />
        </a>
      </article>
    </main>
  );
}
export function Table({ rows }: { rows: [string[], ...string[][]] }) {
  return (
    <ScrollTable card>
      <table>
        <thead>
          <tr>
            {rows[0].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((r, i) => (
            <tr key={i}>
              {r.map((s, j) => (
                <td
                  key={j}
                  className={
                    rows[0][j].endsWith("SKU") ? "whitespace-nowrap" : undefined
                  }
                >
                  {s}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollTable>
  );
}
export function Email() {
  return <a href="mailto:kitpick@aiotfy.com">kitpick@aiotfy.com</a>;
}

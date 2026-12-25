import { JsonLd, howToJsonLd, faqJsonLd, type Step, type Faq } from "./geo";

export function Instructions({
  name,
  description,
  steps,
}: {
  name: string;
  description: string;
  steps: Step[];
}) {
  return (
    <section>
      <JsonLd data={howToJsonLd(name, description, steps)} />
      <h2>{name}</h2>
      <ol className="steps">
        {steps.map(({ name, text }) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Questions({ items }: { items: Faq[] }) {
  return (
    <section>
      <JsonLd data={faqJsonLd(items)} />
      <h2>Frequently asked questions</h2>
      <div className="questions">
        {items.map(({ question, answer }) => (
          <div key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

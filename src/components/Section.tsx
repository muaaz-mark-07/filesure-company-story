import type { ReactNode } from "react";

export function Section(props: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={props.id} className="section" aria-labelledby={`${props.id}-title`}>
      <h2 id={`${props.id}-title`}>{props.title}</h2>
      <p className="section-intro">{props.intro}</p>
      {props.children}
    </section>
  );
}

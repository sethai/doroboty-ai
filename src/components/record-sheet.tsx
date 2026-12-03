import type { ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";

type RecordSection = { value: string; label: string; content: ReactNode };

/** Panel & Piksel record sheet: `.panel` with `.tabs` (`role="tab"` + `aria-selected`, Base UI owns keyboard). */
export function RecordSheet({
  label,
  sections,
  lead,
  attachment,
  children,
  footer,
  onValueChange,
}: {
  label: string;
  sections: RecordSection[];
  lead?: ReactNode;
  attachment?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Called with the newly selected section value. */
  onValueChange?: (value: string) => void;
}) {
  return (
    <section className="panel record-sheet" aria-label={label}>
      <h2 className="sr-only">{label}</h2>
      {lead && <div className="record-lead">{lead}</div>}
      <Tabs.Root
        defaultValue={sections[0]?.value}
        onValueChange={(value) => onValueChange?.(String(value))}
      >
        <Tabs.List className="tabs record-tabs" aria-label={label} activateOnFocus>
          {sections.map((section) => (
            <Tabs.Tab key={section.value} value={section.value}>
              {section.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {attachment && <div className="record-attachment">{attachment}</div>}
        {sections.map((section) => (
          <Tabs.Panel key={section.value} value={section.value} className="record-reading">
            {section.content}
          </Tabs.Panel>
        ))}
      </Tabs.Root>
      {children && <div className="record-section">{children}</div>}
      {footer && <footer className="record-footer">{footer}</footer>}
    </section>
  );
}

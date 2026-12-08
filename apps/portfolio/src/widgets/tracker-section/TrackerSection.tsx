import { Section } from "@portfolio/ui";
import { MessageTracker } from "@/features/message-tracker";

/** Rastreador de tickets de contacto. */
export function TrackerSection() {
  return (
    <Section title="Rastrea tu Mensaje">
      <MessageTracker />
    </Section>
  );
}

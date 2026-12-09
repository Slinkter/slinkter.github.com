import type { ComponentType } from "react";
import { Cloud, Database, ListChecks } from "lucide-react";
import {
  AndroidIcon,
  ChakraIcon,
  Css3Icon,
  FigmaIcon,
  FirebaseIcon,
  GitIcon,
  Html5Icon,
  JavaIcon,
  JavaScriptIcon,
  NodeIcon,
  OpenAIIcon,
  PythonIcon,
  ReactIcon,
  TailwindIcon,
  TypeScriptIcon,
} from "@portfolio/ui";

/** Habilidad con su icono. */
export interface Skill {
  readonly name: string;
  readonly icon: ComponentType<{ className?: string }>;
}

/** Stack tecnológico mostrado en la portada. Iconos de marca propios o de Lucide. */
export const skills: readonly Skill[] = [
  { name: "React 19", icon: ReactIcon },
  { name: "Node.js", icon: NodeIcon },
  { name: "TypeScript", icon: TypeScriptIcon },
  { name: "JavaScript", icon: JavaScriptIcon },
  { name: "HTML5", icon: Html5Icon },
  { name: "CSS3", icon: Css3Icon },
  { name: "Tailwind CSS", icon: TailwindIcon },
  { name: "Chakra UI", icon: ChakraIcon },
  { name: "Android", icon: AndroidIcon },
  { name: "Java", icon: JavaIcon },
  { name: "Python", icon: PythonIcon },
  { name: "SQL", icon: Database },
  { name: "Firebase", icon: FirebaseIcon },
  { name: "AWS", icon: Cloud },
  { name: "Figma", icon: FigmaIcon },
  { name: "Git", icon: GitIcon },
  { name: "PMI / Agile", icon: ListChecks },
  { name: "AI / Data", icon: OpenAIIcon },
];

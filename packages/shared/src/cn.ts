import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": ["text-display"],
      rounded: ["rounded-control", "rounded-card"],
    },
  },
});

/** Une clases y resuelve conflictos de Tailwind: gana la última. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

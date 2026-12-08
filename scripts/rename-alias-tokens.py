"""Renombra clases de token alias a los tokens canónicos del design system (ADR-0011, Fase 5).
Uso: python3 scripts/rename-alias-tokens.py [--apply]  (sin --apply solo muestra el resumen)."""
import pathlib, re, sys, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
TARGETS = [ROOT / "apps" / a / "src" for a in ["devbites", "pokeverse", "nexshop", "socialgallery"]] + [ROOT / "packages" / "ui" / "src", ROOT / "packages" / "weather" / "src"]

# alias antiguo -> token canónico. Un valor con sufijo ("/90") se aplica tal cual.
MAP = {
    "canvas": "surface-base",
    "surface": "surface-elevated",
    "line": "separator",
    "line-control": "content-muted",
    "content": "content-main",
    "primary": "brand-primary",
    "primary-hover": "brand-primary/90",
    "on-primary": "brand-on",
    "secondary": "surface-section",
    "secondary-hover": "separator",
    "on-secondary": "content-main",
    "accent": "brand-primary",
    "accent-solid": "brand-primary",
    "on-accent": "brand-on",
    "focus": "brand-primary",
    "skeleton": "surface-section",
    "disabled": "separator",
    "on-disabled": "content-muted",
}
PREFIXES = r"(?:bg|text|border(?:-[xytblr])?|ring(?:-offset)?|outline|fill|stroke|from|to|via|shadow|placeholder|decoration|accent|caret|divide)"
TOKENS = "|".join(sorted(map(re.escape, MAP), key=len, reverse=True))
PATTERN = re.compile(rf"(?<![\w-])({PREFIXES})-({TOKENS})(?=$|[^\w-])")

def replace(match):
    prefix, token = match.group(1), match.group(2)
    return f"{prefix}-{MAP[token]}"

def main():
    apply = "--apply" in sys.argv
    counts = collections.Counter()
    files_changed = 0
    for base in TARGETS:
        for path in base.rglob("*"):
            if path.suffix not in {".ts", ".tsx", ".css", ".js", ".jsx"} or not path.is_file():
                continue
            text = path.read_text(encoding="utf-8")
            new, n = PATTERN.subn(lambda m: (counts.update([m.group(2)]), replace(m))[1], text)
            if n and new != text:
                files_changed += 1
                if apply:
                    path.write_text(new, encoding="utf-8")
    print("archivos con cambios:", files_changed)
    for token, n in counts.most_common():
        print(f"  {token:18s} -> {MAP[token]:18s} x{n}")
    print("total reemplazos:", sum(counts.values()), "(aplicado)" if apply else "(simulación, usa --apply)")

main()

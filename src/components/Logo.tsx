import { Link } from "@tanstack/react-router";
import { CarFront } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Autolink home">
      <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
        <CarFront size={19} strokeWidth={2.4} />
      </span>
      <span className={`text-xl font-extrabold ${light ? "text-background" : "text-foreground"}`}>
        Auto<span className={light ? "text-lime" : "text-primary"}>link</span>
      </span>
    </Link>
  );
}

import {
  IconBodySlim,
  IconFaceMask,
  IconLeaf,
  IconMassageLaser,
  IconSerumDrop,
  IconSparkle,
  IconSyringe,
} from "@/components/icons/beauty-icons";
import type { ServiceIconKey } from "@/config/services";
import { cn } from "cn";

const icons = {
  laser: IconMassageLaser,
  glow: IconSparkle,
  droplet: IconSerumDrop,
  syringe: IconSyringe,
  hair: IconLeaf,
  body: IconBodySlim,
  facial: IconFaceMask,
  leaf: IconLeaf,
} as const;

export function ServiceIcon({ name, className }: { name: ServiceIconKey; className?: string }) {
  const Icon = icons[name];

  return <Icon aria-hidden="true" className={cn("size-5", className)} />;
}

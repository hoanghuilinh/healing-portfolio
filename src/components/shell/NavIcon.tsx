"use client"

import {
  FeatherIcon,
  FileContentIcon,
  FlaskIcon,
  FrameIcon,
  GiftIcon,
  HouseIcon,
  SparkleIcon,
  SuitcaseIcon,
  UserIcon,
} from "@healing-icons/react"
import { FeatherIcon as FeatherFill, FileContentIcon as FileContentFill, FlaskIcon as FlaskFill, FrameIcon as FrameFill, GiftIcon as GiftFill, HouseIcon as HouseFill, SparkleIcon as SparkleFill, SuitcaseIcon as SuitcaseFill, UserIcon as UserFill } from "@healing-icons/react/fill"

const OUTLINE = { house: HouseIcon, suitcase: SuitcaseIcon, frame: FrameIcon, sparkle: SparkleIcon, feather: FeatherIcon, gift: GiftIcon, flask: FlaskIcon, user: UserIcon, "file-content": FileContentIcon }
const FILL = { house: HouseFill, suitcase: SuitcaseFill, frame: FrameFill, sparkle: SparkleFill, feather: FeatherFill, gift: GiftFill, flask: FlaskFill, user: UserFill, "file-content": FileContentFill }

/** Icon menu: outline khi thường, fill khi đang ở trang đó. */
export function NavIcon({ name, active, className }: { name: string; active?: boolean; className?: string }) {
  const set = active ? FILL : OUTLINE
  const Icon = set[name as keyof typeof set] ?? HouseIcon
  return <Icon size={18} className={className} />
}

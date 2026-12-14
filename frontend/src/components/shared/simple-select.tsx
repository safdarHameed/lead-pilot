"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export type Option = { value: string; label: string }

export function SimpleSelect({
  value,
  onChange,
  options,
  placeholder,
  className,
  size,
}: {
  value: string
  onChange: (v: string) => void
  options: Option[]
  placeholder?: string
  className?: string
  size?: "sm" | "default"
}) {
  return (
    <Select
      value={value}
      items={options}
      onValueChange={(v) => v != null && onChange(v as string)}
    >
      <SelectTrigger size={size} className={cn("min-w-36", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

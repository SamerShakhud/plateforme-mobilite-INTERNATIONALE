import { AR, AU, BR, CA, IT, JP, KR, MA, MX, NL, NZ, SE, SG, US, ZA } from 'country-flag-icons/react/1x1'

import type { CountryCode } from '@/data/destinations'
import { cn } from '@/utils/cn'

const FLAGS: Record<CountryCode, typeof NL> = {
  AR,
  AU,
  BR,
  CA,
  IT,
  JP,
  KR,
  MA,
  MX,
  NL,
  NZ,
  SE,
  SG,
  US,
  ZA,
}

type FlagProps = {
  code: CountryCode
  className?: string
  // Decorative by default, the country name is usually written next to it.
  label?: string
}

export function Flag({ code, className, label }: FlagProps) {
  const Svg = FLAGS[code]
  return (
    <Svg
      className={cn('size-6 shrink-0 rounded-full ring-1 ring-stroke-soft-200', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  )
}

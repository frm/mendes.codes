import { GitHub, X } from "@/components/icons"
import { SmartLink } from "@/components/SmartLink"
import { site } from "@/lib/site"

export const Social = () => (
  <div className="soc">
    <SmartLink href={site.github} aria-label="GitHub" title="GitHub">
      <GitHub />
    </SmartLink>
    <SmartLink href={site.x} aria-label="X" title="X">
      <X />
    </SmartLink>
  </div>
)

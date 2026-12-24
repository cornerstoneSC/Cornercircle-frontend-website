import Link from "next/link";
import type { ComponentProps } from "react";

/** A normal link, except that Services opens in a new tab because it is its own area. */
export default function SiteLink({ children, ...props }: ComponentProps<typeof Link>) {
  const opensServices = typeof props.href === "string" && /^\/services(?=$|[/?#])/.test(props.href);
  return <Link {...props} {...(opensServices && { target: "_blank" })}>{children}{opensServices && <span className="sr-only"> (opens in a new tab)</span>}</Link>;
}

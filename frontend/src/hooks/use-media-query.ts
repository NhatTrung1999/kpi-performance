import { useCallback, useSyncExternalStore } from "react"

/** Theo dõi một media query, vd. useMediaQuery("(max-width: 1199px)") — tự cập nhật khi đổi cỡ màn hình. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query)
      mq.addEventListener("change", onChange)
      return () => mq.removeEventListener("change", onChange)
    },
    [query]
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

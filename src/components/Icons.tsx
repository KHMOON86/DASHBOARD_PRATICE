type IconProps = { className?: string; size?: number }

export function IconSearch({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242 1.106a5.5 5.5 0 1 1 0-11 5.5 5.5 0 0 1 0 11z" />
    </svg>
  )
}

export function IconChevronRight({ className, size = 12 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06z" />
    </svg>
  )
}

export function IconPlus({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 2.75a.75.75 0 0 1 .75.75v4.5h4.5a.75.75 0 0 1 0 1.5h-4.5v4.5a.75.75 0 0 1-1.5 0v-4.5h-4.5a.75.75 0 0 1 0-1.5h4.5v-4.5A.75.75 0 0 1 8 2.75z" />
    </svg>
  )
}

export function IconDots({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M3 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
    </svg>
  )
}

export function IconSidebar({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
      <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5v-11zm2 0v11h3.5v-11H5zm5 0v11h5.5v-11h-5.5z" />
    </svg>
  )
}

export function IconComment({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
      <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h9A2.5 2.5 0 0 1 17 5.5v6a2.5 2.5 0 0 1-2.5 2.5H8.707l-3.573 2.622A1 1 0 0 1 3.5 16v-10.5z" />
    </svg>
  )
}

export function IconClock({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 1.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zm-.75 2.75a.75.75 0 0 1 1.5 0v2.69l1.78 1.03a.75.75 0 0 1-.75 1.3l-2.28-1.32a.75.75 0 0 1-.375-.65V7.25z" />
    </svg>
  )
}

export function IconStar({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1.5l1.87 3.79 4.18.61-3.03 2.95.72 4.16L8 10.77l-3.74 1.97.72-4.16-3.03-2.95 4.18-.61L8 1.5z" />
    </svg>
  )
}

export function IconTrash({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M5 3.5V2.75A1.75 1.75 0 0 1 6.75 1h2.5A1.75 1.75 0 0 1 11 2.75V3.5h3.25a.75.75 0 0 1 0 1.5H12v8.75A2.25 2.25 0 0 1 9.75 15.5h-3.5A2.25 2.25 0 0 1 4 13.25V5h-1.25a.75.75 0 0 1 0-1.5H5zm1.5-.75a.25.25 0 0 1 .25-.25h2.5a.25.25 0 0 1 .25.25V3.5h-3V2.75zM5.5 5v8.25c0 .414.336.75.75.75h3.5a.75.75 0 0 0 .75-.75V5h-5z" />
    </svg>
  )
}

export function IconSettings({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm-7.25 3.5a.75.75 0 0 1 .75-.75h1.02a6.47 6.47 0 0 1 .18-1.08l-.88-.51a.75.75 0 0 1 .75-1.3l.88.51c.26-.35.56-.66.89-.93l-.33-.95a.75.75 0 0 1 1.42-.49l.33.95a6.5 6.5 0 0 1 1.08.18V2.75a.75.75 0 0 1 1.5 0v1.02c.37.05.73.13 1.08.18l.33-.95a.75.75 0 1 1 1.42.49l-.33.95c.33.27.63.58.89.93l.88-.51a.75.75 0 0 1 .75 1.3l-.88.51c.05.35.13.71.18 1.08h1.02a.75.75 0 0 1 0 1.5h-1.02a6.47 6.47 0 0 1-.18 1.08l.88.51a.75.75 0 0 1-.75 1.3l-.88-.51a6.5 6.5 0 0 1-.89.93l.33.95a.75.75 0 0 1-1.42.49l-.33-.95a6.5 6.5 0 0 1-1.08-.18v1.02a.75.75 0 0 1-1.5 0v-1.02a6.47 6.47 0 0 1-1.08-.18l-.33.95a.75.75 0 1 1-1.42-.49l.33-.95a6.5 6.5 0 0 1-.89-.93l-.88.51a.75.75 0 0 1-.75-1.3l.88-.51a6.47 6.47 0 0 1-.18-1.08H3.5a.75.75 0 0 1-.75-.75z" />
    </svg>
  )
}

export function IconHome({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8.354 1.854a.5.5 0 0 0-.708 0l-6.5 6.5A.5.5 0 0 0 1.5 9v4.5A1.5 1.5 0 0 0 3 15h3.5a.5.5 0 0 0 .5-.5V11h1v3.5a.5.5 0 0 0 .5.5H13a1.5 1.5 0 0 0 1.5-1.5V9a.5.5 0 0 0-.146-.354l-6.5-6.5z" />
    </svg>
  )
}

export function IconInbox({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h9A1.5 1.5 0 0 1 14 4.5V12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12V4.5zm2 0V12h8V4.5H4zm2 2.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75z" />
    </svg>
  )
}
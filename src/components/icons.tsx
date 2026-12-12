import { ArrowDownToLine, Check, ChevronRight, CircleAlert, Info, LoaderCircle, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'

export const Logo = ({ size = 22 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 45 45"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="UISqueezy"
  >
    <rect width="45" height="45" rx="8" fill="var(--primary)" />
    <path
      fill="var(--on-primary)"
      d="M23.873 15H25.8105V25.5937C25.8105 26.6875 25.5527 27.6641 25.0371 28.5234C24.5267 29.3776 23.8053 30.0521 22.873 30.5469C21.9408 31.0365 20.847 31.2813 19.5918 31.2813C18.3366 31.2813 17.2428 31.0365 16.3105 30.5469C15.3783 30.0521 14.6543 29.3776 14.1387 28.5234C13.6283 27.6641 13.373 26.6875 13.373 25.5937V15H15.3105V25.4375C15.3105 26.2187 15.4824 26.9141 15.8262 27.5234C16.1699 28.1276 16.6595 28.6042 17.2949 28.9531C17.9355 29.2969 18.7012 29.4687 19.5918 29.4687C20.4824 29.4687 21.248 29.2969 21.8887 28.9531C22.5293 28.6042 23.0189 28.1276 23.3574 27.5234C23.7012 26.9141 23.873 26.2187 23.873 25.4375V15ZM31.6172 15V31H29.6797V15H31.6172Z"
    />
  </svg>
)

/**
 * Navigation icons are Heroicons (outline, MIT) so the plugin sidebar matches the web app's sidebar.
 */
const HeroIcon = ({ children }: { children: ReactNode }) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
  >
    {children}
  </svg>
)

export const HomeIcon = (_: { active: boolean }) => (
  <HeroIcon>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
    />
  </HeroIcon>
)

export const VariablesIcon = (_: { active: boolean }) => (
  <HeroIcon>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4.098 19.902a3.75 3.75 0 0 0 5.304 0l6.401-6.402M6.75 21A3.75 3.75 0 0 1 3 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 0 0 3.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008Z"
    />
  </HeroIcon>
)

export const CollectionsIcon = (_: { active: boolean }) => (
  <HeroIcon>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"
    />
  </HeroIcon>
)

export const ExportIcon = (_: { active: boolean }) => (
  <HeroIcon>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
    />
  </HeroIcon>
)

export const SettingsIcon = (_: { active: boolean }) => (
  <HeroIcon>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"
    />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </HeroIcon>
)

export const SyncIcon = () => <RefreshCw size={14} strokeWidth={2.5} aria-hidden="true" />

export const ChevronIcon = ({ open }: { open: boolean }) => (
  <ChevronRight
    size={12}
    color="var(--mid)"
    strokeWidth={2.5}
    aria-hidden="true"
    style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}
  />
)

export const PullIcon = () => <ArrowDownToLine size={14} aria-hidden="true" />

export const CheckIcon = () => <Check size={14} aria-hidden="true" />

export const AlertIcon = () => <CircleAlert size={14} aria-hidden="true" />

export const InfoIcon = () => <Info size={14} aria-hidden="true" />

export const Spinner = () => <LoaderCircle size={14} className="uq-spin" aria-hidden="true" />

import {
  ArrowDownToLine,
  Check,
  ChevronRight,
  CircleAlert,
  Code,
  House,
  Info,
  Layers,
  LoaderCircle,
  RefreshCw,
  Settings,
  Variable,
} from 'lucide-react'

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

export const HomeIcon = (_: { active: boolean }) => <House size={16} aria-hidden="true" />

export const VariablesIcon = (_: { active: boolean }) => <Variable size={16} aria-hidden="true" />

export const CollectionsIcon = (_: { active: boolean }) => <Layers size={16} aria-hidden="true" />

export const ExportIcon = (_: { active: boolean }) => <Code size={16} aria-hidden="true" />

export const SettingsIcon = (_: { active: boolean }) => <Settings size={16} aria-hidden="true" />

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

import {
  Clock,
  CheckCheck,
  Package,
  PackageCheck,
  Truck,
  MapPin,
  Home,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Banknote,
  Eye,
  ThumbsUp,
  ThumbsDown,
  CircleCheck,
  CircleAlert,
} from 'lucide-react'

function make(key, Icon, hex, badge) {
  return { key, Icon, hex, badge }
}

export const ORDER_STATUSES = {
  pending: make(
    'pending',
    Clock,
    '#f59e0b',
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  ),
  confirmed: make(
    'confirmed',
    CheckCheck,
    '#0ea5e9',
    'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
  ),
  preparing: make(
    'preparing',
    Package,
    '#6366f1',
    'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30',
  ),
  packed: make(
    'packed',
    PackageCheck,
    '#8b5cf6',
    'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
  ),
  shipped: make(
    'shipped',
    Truck,
    '#3b82f6',
    'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30',
  ),
  out_for_delivery: make(
    'out_for_delivery',
    MapPin,
    '#14b8a6',
    'bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30',
  ),
  delivered: make(
    'delivered',
    Home,
    '#10b981',
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  ),
  completed: make(
    'completed',
    CheckCircle2,
    '#16a34a',
    'bg-green-50 text-green-700 ring-green-200 dark:bg-green-500/10 dark:text-green-300 dark:ring-green-500/30',
  ),
  cancelled: make(
    'cancelled',
    XCircle,
    '#ef4444',
    'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
  ),
  returned: make(
    'returned',
    RotateCcw,
    '#f97316',
    'bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/30',
  ),
  refunded: make(
    'refunded',
    Banknote,
    '#64748b',
    'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30',
  ),
}

export const REVIEW_STATUSES = {
  pending: make('pending', Eye, '#f59e0b', 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30'),
  approved: make('approved', ThumbsUp, '#16a34a', 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30'),
  rejected: make('rejected', ThumbsDown, '#ef4444', 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30'),
}

export const PRODUCT_STATUSES = {
  active: make('active', CheckCircle2, '#16a34a', 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30'),
  draft: make('draft', CircleCheck, '#64748b', 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30'),
  archived: make('archived', CircleAlert, '#f59e0b', 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30'),
}

export const CUSTOMER_STATUSES = {
  active: make('active', CheckCircle2, '#16a34a', 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30'),
  inactive: make('inactive', CircleAlert, '#64748b', 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30'),
}

export const NOTIFICATION_TYPES = {
  new_order: { icon: Package, hex: '#0ea5e9', badge: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30' },
  order_cancelled: { icon: XCircle, hex: '#ef4444', badge: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30' },
  low_stock: { icon: CircleAlert, hex: '#f59e0b', badge: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30' },
  new_customer: { icon: CircleCheck, hex: '#16a34a', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30' },
  new_review: { icon: ThumbsUp, hex: '#8b5cf6', badge: 'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30' },
  system: { icon: CircleAlert, hex: '#64748b', badge: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30' },
}

export const ORDER_FLOW = [
  'pending',
  'confirmed',
  'preparing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'completed',
]

export function orderStatusMeta(key) {
  return ORDER_STATUSES[key] ?? ORDER_STATUSES.pending
}

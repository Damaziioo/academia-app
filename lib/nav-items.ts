import type { LucideIcon } from 'lucide-react'
import { LayoutDashboard, Users, BadgeDollarSign, ClipboardList, Building2 } from 'lucide-react'

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

export const NAV_BY_ROLE: Record<'admin' | 'staff', NavItem[]> = {
  admin: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Academias', href: '/academias', icon: Building2 },
    { label: 'Alunas', href: '/alunas', icon: Users },
    { label: 'Planos', href: '/planos', icon: BadgeDollarSign },
    { label: 'Matrículas', href: '/matriculas', icon: ClipboardList },
  ],
  staff: [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Alunas', href: '/alunas', icon: Users },
    { label: 'Planos', href: '/planos', icon: BadgeDollarSign },
    { label: 'Matrículas', href: '/matriculas', icon: ClipboardList },
  ],
}

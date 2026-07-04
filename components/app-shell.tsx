'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, LogOut } from 'lucide-react'
import { NAV_BY_ROLE } from '@/lib/nav-items'
import { logoutAction } from '@/lib/actions/auth'

type Props = {
    role: 'admin' | 'staff'
    nome: string
    children: React.ReactNode
}

export default function AppShell({ role, nome, children }: Props) {
    const [menuAberto, setMenuAberto] = useState(false)
    const pathname = usePathname()
    const navItems = NAV_BY_ROLE[role]
    const iniciais = nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

    const sidebarContent = (
        <>
            <div className="flex items-center gap-2.5 px-2 pb-5">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
                    style={{ background: 'linear-gradient(135deg, var(--gold), #9a7d1e)', color: 'var(--bg)' }}
                >
                    🏋️
                </div>
                <h1 className="font-display text-[17px] leading-tight">
                    ACADEMIA
                    <span className="block text-[11px] tracking-wider" style={{ color: 'var(--gold)' }}>
                        PAINEL
                    </span>
                </h1>
            </div>

            <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                    const ativo = pathname === item.href
                    const Icon = item.icon
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuAberto(false)}
                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition-colors"
                            style={{
                                color: ativo ? 'var(--gold)' : 'var(--muted)',
                                background: ativo ? 'rgba(212,175,55,.12)' : 'transparent',
                            }}
                        >
                            <Icon size={19} strokeWidth={2} />
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            <div className="mt-auto pt-3.5" style={{ borderTop: '1px solid var(--line)' }}>
                <div className="flex items-center gap-2.5 px-2 mb-2">
                    <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ background: 'var(--navy)', color: 'var(--gold)' }}
                    >
                        {iniciais}
                    </div>
                    <div>
                        <h4 className="text-[13px]">{nome}</h4>
                        <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                            {role === 'admin' ? 'Administrador' : 'Staff'}
                        </p>
                    </div>
                </div>
                <form action={logoutAction}>
                    <button
                        type="submit"
                        className="flex items-center gap-2 px-2 py-2 text-sm w-full rounded-lg transition-colors"
                        style={{ color: 'var(--muted)' }}
                    >
                        <LogOut size={16} /> Sair
                    </button>
                </form>
            </div>
        </>
    )

    return (
        <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
            {/* Sidebar desktop */}
            <aside
                className="hidden md:flex flex-col w-[248px] fixed h-screen p-[22px_14px] overflow-y-auto"
                style={{ background: '#0d1015', borderRight: '1px solid var(--line)' }}
            >
                {sidebarContent}
            </aside>

            {/* Off-canvas mobile */}
            {menuAberto && (
                <div className="md:hidden fixed inset-0 z-50 flex">
                    <div className="absolute inset-0 bg-black/70" onClick={() => setMenuAberto(false)} />
                    <aside
                        className="relative flex flex-col w-[248px] h-full p-[22px_14px] overflow-y-auto"
                        style={{ background: '#0d1015' }}
                    >
                        <button
                            onClick={() => setMenuAberto(false)}
                            className="absolute top-4 right-3 text-white"
                        >
                            <X size={20} />
                        </button>
                        {sidebarContent}
                    </aside>
                </div>
            )}

            {/* Conteúdo principal */}
            <div className="flex-1 md:ml-[248px]">
                {/* Topbar mobile com hambúrguer */}
                <div
                    className="md:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-40"
                    style={{ background: 'var(--bg)', borderBottom: '1px solid var(--line)' }}
                >
                    <button onClick={() => setMenuAberto(true)} style={{ color: 'var(--text)' }}>
                        <Menu size={22} />
                    </button>
                    <span className="font-display text-lg">ACADEMIA</span>
                </div>

                <main className="p-5 md:p-[28px_34px]">{children}</main>
            </div>
        </div>
    )
}

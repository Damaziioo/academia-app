'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'

type Props = {
    academias: { id: string; nome: string }[]
}

export default function AcademiaSelector({ academias }: Props) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const atual = searchParams.get('academia') ?? ''

    function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const valor = e.target.value
        router.push(valor ? `${pathname}?academia=${valor}` : pathname)
    }

    return (
        <div className="max-w-xs">
            <label className="field-label">Visualizando academia</label>
            <select value={atual} onChange={onChange} className="field-input">
                <option value="">Selecione uma academia</option>
                {academias.map((a) => (
                    <option key={a.id} value={a.id}>{a.nome}</option>
                ))}
            </select>
        </div>
    )
}

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { deletarPlanoAction } from '@/lib/actions/planos'
import { Trash2, Dumbbell, Pencil } from 'lucide-react'
import Link from 'next/link'
import NovoPlanoForm from './novo-plano-form'
import AcademiaSelector from '@/components/academia-selector'

const SUFIXO_PERIODICIDADE: Record<string, string> = {
  Mensal: '/mês',
  Trimestral: '/trimestre',
  Semestral: '/semestre',
  Anual: '/ano',
}

export default async function PlanosPage({
  searchParams,
}: {
  searchParams: Promise<{ academia?: string }>
}) {
  const { academia: academiaParam } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, academia_id')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role === 'aluna') redirect('/portal')

  let academiaId: string | null = null
  let academias: { id: string; nome: string }[] = []

  if (profile.role === 'staff') {
    academiaId = profile.academia_id
  } else {
    const { data } = await supabase.from('academias').select('id, nome').order('nome')
    academias = data ?? []
    academiaId = academiaParam ?? null
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl">Planos</h2>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          Cadastre os planos e a periodicidade de cada um
        </p>
      </div>

      {profile.role === 'admin' && <AcademiaSelector academias={academias} />}

      {profile.role === 'admin' && !academiaId && (
        <div className="panel">
          <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
            Selecione uma academia acima para ver os planos dela.
          </p>
        </div>
      )}

      {academiaId && (
        <PlanosConteudo academiaId={academiaId} isAdmin={profile.role === 'admin'} />
      )}
    </div>
  )

  async function PlanosConteudo({ academiaId, isAdmin }: { academiaId: string; isAdmin: boolean }) {
    const { data: planos, error } = await supabase
      .from('planos')
      .select('id, nome_plano, preco, modalidade, periodicidade')
      .eq('academia_id', academiaId)
      .order('nome_plano')

    return (
      <>
        <NovoPlanoForm academiaId={isAdmin ? academiaId : undefined} />

        {error && (
          <p className="text-sm" style={{ color: 'var(--danger)' }}>
            Erro ao carregar planos: {error.message}
          </p>
        )}

        {planos?.length === 0 && (
          <div className="panel">
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
              Nenhum plano cadastrado ainda.
            </p>
          </div>
        )}

        <div className="plan-grid">
          {planos?.map((plano) => (
            <div key={plano.id} className="plan-card">
              <span className="pill">
                <Dumbbell size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
                {plano.modalidade}
              </span>

              <h3 className="font-display text-xl mt-3">{plano.nome_plano}</h3>

              <div className="plan-price">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(plano.preco)}
                <small>{SUFIXO_PERIODICIDADE[plano.periodicidade] ?? ''}</small>
              </div>

              <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
                Periodicidade: {plano.periodicidade}
              </p>

              <div className="mt-auto pt-3 flex gap-2" style={{ borderTop: '1px solid var(--line)' }}>
                <Link
                  href={`/planos/${plano.id}/editar`}
                  className="flex items-center gap-1.5 text-xs flex-1 justify-center py-2 rounded-lg transition-colors"
                  style={{ color: 'var(--gold)' }}
                >
                  <Pencil size={14} /> Editar
                </Link>
                <form action={deletarPlanoAction.bind(null, plano.id)} className="flex-1">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 text-xs w-full justify-center py-2 rounded-lg transition-colors"
                    style={{ color: 'var(--danger)' }}
                  >
                    <Trash2 size={14} /> Excluir
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }
}

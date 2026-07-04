import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { deletarMatriculaAction } from '@/lib/actions/matriculas'
import { Trash2 } from 'lucide-react'
import NovaMatriculaForm from './nova-matricula-form'
import AcademiaSelector from '@/components/academia-selector'

export default async function MatriculasPage({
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
        <h2 className="font-display text-2xl">Matrículas</h2>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          Vincule alunas a planos e acompanhe vigência
        </p>
      </div>

      {profile.role === 'admin' && <AcademiaSelector academias={academias} />}

      {profile.role === 'admin' && !academiaId && (
        <div className="panel">
          <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
            Selecione uma academia acima para ver as matrículas dela.
          </p>
        </div>
      )}

      {academiaId && (
        <MatriculasConteudo academiaId={academiaId} isAdmin={profile.role === 'admin'} />
      )}
    </div>
  )

  async function MatriculasConteudo({ academiaId, isAdmin }: { academiaId: string; isAdmin: boolean }) {
    const [{ data: matriculas, error }, { data: alunas }, { data: planos }] = await Promise.all([
      supabase
        .from('matriculas')
        .select('id, data_inicio, data_fim, alunas(nome), planos(nome_plano)')
        .eq('academia_id', academiaId)
        .order('data_inicio', { ascending: false }),
      supabase.from('alunas').select('id, nome').eq('academia_id', academiaId).eq('status', 'Ativa').order('nome'),
      supabase.from('planos').select('id, nome_plano, periodicidade').eq('academia_id', academiaId).order('nome_plano'),
    ])

    const hoje = new Date().toISOString().split('T')[0]

    const iniciais = (nome: string) =>
      nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

    return (
      <>
        <NovaMatriculaForm
          alunas={alunas ?? []}
          planos={planos ?? []}
          academiaId={isAdmin ? academiaId : undefined}
        />

        {error && (
          <p className="text-sm" style={{ color: 'var(--danger)' }}>
            Erro ao carregar matrículas: {error.message}
          </p>
        )}

        {matriculas?.length === 0 && (
          <div className="panel">
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
              Nenhuma matrícula cadastrada ainda.
            </p>
          </div>
        )}

        {/* Desktop: tabela */}
        {matriculas && matriculas.length > 0 && (
          <div className="panel hidden md:block">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Aluna</th>
                  <th>Plano</th>
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {matriculas.map((m) => {
                  const expirada = m.data_fim < hoje
                  return (
                    <tr key={m.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="avatar">{iniciais(m.alunas?.nome ?? '?')}</div>
                          <span className="font-medium">{m.alunas?.nome}</span>
                        </div>
                      </td>
                      <td>{m.planos?.nome_plano}</td>
                      <td>{new Date(m.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                      <td>{new Date(m.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                      <td>
                        <span className={`badge ${expirada ? 'badge-bad' : 'badge-ok'}`}>
                          {expirada ? 'Expirada' : 'Ativa'}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <form action={deletarMatriculaAction.bind(null, m.id)}>
                            <button type="submit" className="icon-btn danger" title="Excluir">
                              <Trash2 size={16} />
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Mobile: cards */}
        {matriculas && matriculas.length > 0 && (
          <div className="md:hidden space-y-3">
            {matriculas.map((m) => {
              const expirada = m.data_fim < hoje
              return (
                <div key={m.id} className="panel !p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="avatar shrink-0">{iniciais(m.alunas?.nome ?? '?')}</div>
                      <div className="min-w-0">
                        <div className="font-medium truncate">{m.alunas?.nome}</div>
                        <div className="text-xs truncate" style={{ color: 'var(--muted)' }}>
                          {m.planos?.nome_plano}
                        </div>
                      </div>
                    </div>
                    <span className={`badge shrink-0 ${expirada ? 'badge-bad' : 'badge-ok'}`}>
                      {expirada ? 'Expirada' : 'Ativa'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid var(--line)' }}>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>
                      {new Date(m.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}
                      {' → '}
                      {new Date(m.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </div>
                    <form action={deletarMatriculaAction.bind(null, m.id)}>
                      <button type="submit" className="icon-btn danger" title="Excluir">
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </>
    )
  }
}

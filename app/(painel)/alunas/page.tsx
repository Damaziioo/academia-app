import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { deletarAlunaAction, alternarStatusAlunaAction } from '@/lib/actions/alunas'
import { convidarAlunaAction, reenviarConviteAction } from '@/lib/actions/convite-aluna'
import { UserPlus, Mail, Power, Trash2, Pencil } from 'lucide-react'
import Link from 'next/link'
import NovaAlunaForm from './nova-aluna-form'
import AcademiaSelector from '@/components/academia-selector'

export default async function AlunasPage({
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

  const iniciais = (nome: string) =>
    nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl">Alunas</h2>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          Cadastro, status e acesso ao portal
        </p>
      </div>

      {profile.role === 'admin' && <AcademiaSelector academias={academias} />}

      {profile.role === 'admin' && !academiaId && (
        <div className="panel">
          <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
            Selecione uma academia acima para ver as alunas dela.
          </p>
        </div>
      )}

      {academiaId && (
        <AlunasConteudo academiaId={academiaId} isAdmin={profile.role === 'admin'} />
      )}
    </div>
  )

  async function AlunasConteudo({ academiaId, isAdmin }: { academiaId: string; isAdmin: boolean }) {
    const { data: alunas, error } = await supabase
      .from('alunas')
      .select('id, nome, email, telefone, status, user_id')
      .eq('academia_id', academiaId)
      .order('nome')

    return (
      <>
        <NovaAlunaForm academiaId={isAdmin ? academiaId : undefined} />

        {error && (
          <p className="text-sm" style={{ color: 'var(--danger)' }}>
            Erro ao carregar alunas: {error.message}
          </p>
        )}

        {alunas?.length === 0 && (
          <div className="panel">
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
              Nenhuma aluna cadastrada ainda.
            </p>
          </div>
        )}

        {alunas && alunas.length > 0 && (
          <div className="panel hidden md:block">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Aluna</th>
                  <th>Telefone</th>
                  <th>Status</th>
                  <th>Portal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {alunas.map((aluna) => (
                  <tr key={aluna.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="avatar">{iniciais(aluna.nome)}</div>
                        <div>
                          <div className="font-medium">{aluna.nome}</div>
                          <div className="text-xs" style={{ color: 'var(--muted)' }}>
                            {aluna.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{aluna.telefone ?? '-'}</td>
                    <td>
                      <span className={`badge ${aluna.status === 'Ativa' ? 'badge-ok' : 'badge-bad'}`}>
                        {aluna.status}
                      </span>
                    </td>
                    <td>
                      {aluna.user_id ? (
                        <span className="badge badge-gold">Ativo</span>
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--muted)' }}>
                          Não convidada
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="flex gap-1 justify-end">
                        <Link href={`/alunas/${aluna.id}/editar`} className="icon-btn" title="Editar dados">
                          <Pencil size={16} />
                        </Link>
                        {aluna.user_id ? (
                          <form action={reenviarConviteAction.bind(null, aluna.email)}>
                            <button type="submit" className="icon-btn" title="Reenviar convite">
                              <Mail size={16} />
                            </button>
                          </form>
                        ) : (
                          <form action={convidarAlunaAction.bind(null, aluna.id)}>
                            <button type="submit" className="icon-btn" title="Convidar pro portal">
                              <UserPlus size={16} />
                            </button>
                          </form>
                        )}
                        <form action={alternarStatusAlunaAction.bind(null, aluna.id, aluna.status)}>
                          <button type="submit" className="icon-btn" title={aluna.status === 'Ativa' ? 'Inativar' : 'Ativar'}>
                            <Power size={16} />
                          </button>
                        </form>
                        <form action={deletarAlunaAction.bind(null, aluna.id)}>
                          <button type="submit" className="icon-btn danger" title="Excluir">
                            <Trash2 size={16} />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {alunas && alunas.length > 0 && (
          <div className="md:hidden space-y-3">
            {alunas.map((aluna) => (
              <div key={aluna.id} className="panel !p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="avatar shrink-0">{iniciais(aluna.nome)}</div>
                    <div className="min-w-0">
                      <div className="font-medium truncate">{aluna.nome}</div>
                      <div className="text-xs truncate" style={{ color: 'var(--muted)' }}>
                        {aluna.email}
                      </div>
                    </div>
                  </div>
                  <span className={`badge shrink-0 ${aluna.status === 'Ativa' ? 'badge-ok' : 'badge-bad'}`}>
                    {aluna.status}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid var(--line)' }}>
                  <div className="text-xs" style={{ color: 'var(--muted)' }}>
                    {aluna.telefone ?? 'Sem telefone'}
                    {' · '}
                    {aluna.user_id ? <span style={{ color: 'var(--gold)' }}>Portal ativo</span> : 'Não convidada'}
                  </div>
                  <div className="flex gap-1">
                    <Link href={`/alunas/${aluna.id}/editar`} className="icon-btn" title="Editar dados">
                      <Pencil size={16} />
                    </Link>
                    {aluna.user_id ? (
                      <form action={reenviarConviteAction.bind(null, aluna.email)}>
                        <button type="submit" className="icon-btn" title="Reenviar convite">
                          <Mail size={16} />
                        </button>
                      </form>
                    ) : (
                      <form action={convidarAlunaAction.bind(null, aluna.id)}>
                        <button type="submit" className="icon-btn" title="Convidar pro portal">
                          <UserPlus size={16} />
                        </button>
                      </form>
                    )}
                    <form action={alternarStatusAlunaAction.bind(null, aluna.id, aluna.status)}>
                      <button type="submit" className="icon-btn" title={aluna.status === 'Ativa' ? 'Inativar' : 'Ativar'}>
                        <Power size={16} />
                      </button>
                    </form>
                    <form action={deletarAlunaAction.bind(null, aluna.id)}>
                      <button type="submit" className="icon-btn danger" title="Excluir">
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    )
  }
}

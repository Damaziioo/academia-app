import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { alternarStatusAlunaAction, deletarAlunaAction } from '@/lib/actions/alunas'
import { convidarAlunaAction, reenviarConviteAction } from '@/lib/actions/convite-aluna'
import { requireRole } from '@/lib/auth/guards'
import NovaAlunaForm from './nova-aluna-form'
import LogoutButton from '@/components/logout-button'


export default async function AlunasPage() {
  await requireRole(['admin', 'staff'])

  const supabase = await createClient()

  const { data: alunas, error } = await supabase
    .from('alunas')
    .select('id, nome, email, telefone, status, user_id')
    .order('nome')

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 space-y-8">
      <h1 className="text-2xl font-bold">Alunas</h1>
      <LogoutButton />

      <NovaAlunaForm />

      {error && <p className="text-red-600 text-sm">Erro ao carregar alunas: {error.message}</p>}

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b">
            <th className="py-2">Nome</th>
            <th>E-mail</th>
            <th>Telefone</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {alunas?.map((aluna) => (
            <tr key={aluna.id} className="border-b">
              <td className="py-2">{aluna.nome}</td>
              <td>{aluna.email}</td>
              <td>{aluna.telefone ?? '-'}</td>
              <td>
                <span className={aluna.status === 'Ativa' ? 'text-green-600' : 'text-gray-500'}>
                  {aluna.status}
                </span>
              </td>
              <td className="flex gap-2 py-2">
                <form action={alternarStatusAlunaAction.bind(null, aluna.id, aluna.status)}>
                  <button type="submit" className="text-sm underline">
                    {aluna.status === 'Ativa' ? 'Inativar' : 'Ativar'}
                  </button>
                </form>
                <form action={deletarAlunaAction.bind(null, aluna.id)}>
                  <button type="submit" className="text-sm text-red-600 underline">
                    Excluir
                  </button>
                </form>
              </td>
              <td>
                {aluna.user_id ? (
                  <form action={reenviarConviteAction.bind(null, aluna.email)}>
                    <button type="submit" className="text-sm underline">Reenviar convite</button>
                  </form>
                ) : (
                  <form action={convidarAlunaAction.bind(null, aluna.id)}>
                    <button type="submit" className="text-sm underline">Convidar</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {alunas?.length === 0 && <p className="text-gray-500">Nenhuma aluna cadastrada ainda.</p>}
    </div>
  )
}

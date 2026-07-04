'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function convidarAlunaAction(alunaId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  const { data: aluna, error: alunaError } = await supabase
    .from('alunas')
    .select('id, nome, email, user_id, academia_id')
    .eq('id', alunaId)
    .single()

  if (alunaError || !aluna) {
    throw new Error('Aluna não encontrada.')
  }

  if (aluna.user_id) {
    throw new Error('Essa aluna já tem acesso ao portal.')
  }

  const adminClient = createAdminClient()

  const { data: inviteData, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
    aluna.email,
    {
      data: {
        academia_id: aluna.academia_id,
        role: 'aluna',
        nome: aluna.nome,
      },
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    }
  )

  if (inviteError || !inviteData.user) {
    throw new Error(inviteError?.message ?? 'Não foi possível enviar o convite.')
  }

  const { error: linkError } = await adminClient
    .from('alunas')
    .update({ user_id: inviteData.user.id })
    .eq('id', alunaId)

  if (linkError) {
    await adminClient.auth.admin.deleteUser(inviteData.user.id)
    throw new Error('Não foi possível vincular o convite. Tente novamente.')
  }

  revalidatePath('/alunas')
}

export async function reenviarConviteAction(email: string) {
  const supabase = await createClient()

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
  })

  if (error) {
    console.error('Erro ao reenviar convite:', error)
    throw new Error('Não foi possível reenviar o convite.')
  }
}

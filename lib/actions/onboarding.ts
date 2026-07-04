'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { requireRole } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'

export type OnboardingState = { error: string | null; success?: boolean }

export async function onboardingAction(
  _prevState: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  await requireRole(['admin']) // só admin global pode criar academias

  const nomeAcademia = formData.get('nomeAcademia') as string
  const nomeStaff = formData.get('nomeStaff') as string
  const email = formData.get('email') as string

  if (!nomeAcademia || !nomeStaff || !email) {
    return { error: 'Preencha todos os campos.' }
  }

  const adminClient = createAdminClient()

  const { data: academia, error: academiaError } = await adminClient
    .from('academias')
    .insert({ nome: nomeAcademia })
    .select('id')
    .single()

  if (academiaError || !academia) {
    return { error: 'Não foi possível criar a academia.' }
  }

  const { error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: { academia_id: academia.id, role: 'staff', nome: nomeStaff },
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
  })

  if (inviteError) {
    await adminClient.from('academias').delete().eq('id', academia.id)
    return { error: inviteError.message }
  }

  revalidatePath('/academias')
  return { error: null, success: true }
}

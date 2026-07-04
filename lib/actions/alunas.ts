'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export type AlunaFormState = { error: string | null }
export type EditarAlunaState = { error: string | null }

export async function criarAlunaAction(
  _prevState: AlunaFormState,
  formData: FormData
): Promise<AlunaFormState> {
  const nome = formData.get('nome') as string
  const email = formData.get('email') as string
  const telefone = formData.get('telefone') as string
  const dataNascimento = formData.get('data_nascimento') as string

  if (!nome || !email) {
    return { error: 'Nome e e-mail são obrigatórios.' }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Sessão expirada. Faça login novamente.' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, academia_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return { error: 'Perfil não encontrado.' }
  }

  let academiaId: string | null
  if (profile.role === 'staff') {
    academiaId = profile.academia_id
  } else if (profile.role === 'admin') {
    academiaId = formData.get('academia_id') as string
    if (!academiaId) return { error: 'Selecione uma academia.' }
  } else {
    return { error: 'Sem permissão para essa ação.' }
  }

  const { error } = await supabase.from('alunas').insert({
    academia_id: academiaId,
    nome,
    email,
    telefone: telefone || null,
    data_nascimento: dataNascimento || null,
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'Já existe uma aluna com esse e-mail.' }
    }
    return { error: error.message }
  }

  revalidatePath('/alunas')
  return { error: null }
}

export async function alternarStatusAlunaAction(id: string, statusAtual: 'Ativa' | 'Inativa') {
  const supabase = await createClient()
  const novoStatus = statusAtual === 'Ativa' ? 'Inativa' : 'Ativa'

  const { error } = await supabase.from('alunas').update({ status: novoStatus }).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/alunas')
}

export async function deletarAlunaAction(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('alunas').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/alunas')
}

export async function atualizarAlunaAction(
  id: string,
  _prevState: EditarAlunaState,
  formData: FormData
): Promise<EditarAlunaState> {
  const nome = formData.get('nome') as string
  const email = formData.get('email') as string
  const telefone = formData.get('telefone') as string
  const dataNascimento = formData.get('data_nascimento') as string

  if (!nome || !email) {
    return { error: 'Nome e e-mail são obrigatórios.' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('alunas')
    .update({
      nome,
      email,
      telefone: telefone || null,
      data_nascimento: dataNascimento || null,
    })
    .eq('id', id)

  if (error) {
    if (error.code === '23505') {
      return { error: 'Já existe uma aluna com esse e-mail nessa academia.' }
    }
    return { error: error.message }
  }

  revalidatePath('/alunas')
  redirect('/alunas')
}

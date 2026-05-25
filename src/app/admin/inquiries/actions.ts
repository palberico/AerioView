'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/service'

export async function deleteInquiry(id: string) {
  const supabase = createServiceClient()
  await supabase.from('inquiries').delete().eq('id', id)
  revalidatePath('/admin/inquiries')
  revalidatePath('/admin')
}

export async function markResponded(id: string) {
  const supabase = createServiceClient()
  const { error } = await supabase
    .from('inquiries')
    .update({ responded_at: new Date().toISOString() })
    .eq('id', id)
  if (error) console.error('[markResponded]', error.message)
  revalidatePath('/admin/inquiries')
}

export async function createClientFromInquiry(
  id: string,
  params: { company: string; name: string; email: string; phone?: string | null }
) {
  const supabase = createServiceClient()
  await supabase
    .from('inquiries')
    .update({ converted_at: new Date().toISOString() })
    .eq('id', id)
  revalidatePath('/admin/inquiries')

  const qs = new URLSearchParams({
    company: params.company,
    name: params.name,
    email: params.email,
    ...(params.phone ? { phone: params.phone } : {}),
  })
  redirect(`/admin/clients/new?${qs.toString()}`)
}

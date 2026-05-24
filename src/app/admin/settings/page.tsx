import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AccountSettingsForm from './account-settings-form'

export default async function AdminSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('password_set')
    .eq('id', user.id)
    .single()

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-1">Account Settings</h1>
      <p className="text-sm text-muted-foreground mb-8">{user.email}</p>

      <AccountSettingsForm
        userId={user.id}
        passwordSet={profile?.password_set ?? false}
      />
    </div>
  )
}

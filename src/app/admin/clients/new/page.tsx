import ClientForm from '@/components/admin/client-form'

export default function NewClientPage({ searchParams }: { searchParams: Record<string, string> }) {
  const initialValues = {
    company:      searchParams.company,
    phone:        searchParams.phone,
    contactName:  searchParams.name,
    contactEmail: searchParams.email,
  }
  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">New Client</h1>
      <p className="text-sm text-muted-foreground mb-6 -mt-4">Fill in the company details and primary contact. An invite email will be sent automatically.</p>
      <ClientForm initialValues={initialValues} />
    </div>
  )
}

import type { Metadata } from 'next'
import LandingHrc from '@/components/landing-hrc'

// Dedicated direct route for the HRC (Hard Rank Club) Standoff 2
// landing. Renders regardless of site_settings.active_landing — useful
// for direct links, ad campaigns and internal testing that must always
// land here. Indexable; marketing copy is editable from the admin.
export const metadata: Metadata = {
  title: 'HRC — Hard Rank Club · Standoff 2',
  description:
    'Клановый центр Standoff 2: гайды, спарринги, турниры, свежая мета. Вступай в HRC и тренируйся как про.',
}

export default function HrcPage() {
  return <LandingHrc />
}

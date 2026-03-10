import { ProfessionalProfile } from "@/components/professionals/professional-profile"

interface ProfessionalPageProps {
  params: {
    id: string
  }
}

export default function ProfessionalPage({ params }: ProfessionalPageProps) {
  return <ProfessionalProfile professionalId={params.id} />
}

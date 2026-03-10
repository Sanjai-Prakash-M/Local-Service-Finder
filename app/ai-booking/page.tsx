"use client"

import { useState } from "react"
import { AIBookingAssistant } from "@/components/booking/ai-booking-assistant"
import { EnhancedBookingModal } from "@/components/booking/enhanced-booking-modal"
import { mockProfessionals } from "@/lib/mock-data"
import type { AIRecommendation } from "@/lib/ai-service"

export default function AIBookingPage() {
  const [selectedProfessional, setSelectedProfessional] = useState<string | null>(null)
  const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendation | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)

  const handleBookingSelect = (professionalId: string, recommendation: AIRecommendation) => {
    setSelectedProfessional(professionalId)
    setSelectedRecommendation(recommendation)
    setShowBookingModal(true)
  }

  const professional = selectedProfessional ? mockProfessionals.find((p) => p.id === selectedProfessional) : null

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AIBookingAssistant onBookingSelect={handleBookingSelect} />

        {professional && selectedRecommendation && (
          <EnhancedBookingModal
            isOpen={showBookingModal}
            onClose={() => {
              setShowBookingModal(false)
              setSelectedProfessional(null)
              setSelectedRecommendation(null)
            }}
            professional={professional}
            recommendation={selectedRecommendation}
          />
        )}
      </div>
    </div>
  )
}

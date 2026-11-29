import { useState } from 'react'
import Navbar from '../components/public/Navbar'
import Hero from '../components/public/Hero'
import Services from '../components/public/Services'
import About from '../components/public/About'
import Stories from '../components/public/Stories'
import Booking from '../components/public/Booking'
import Footer from '../components/public/Footer'
import { usePublicData } from '../hooks/usePublicData'
import type { Service } from '../lib/types'

export default function PublicSite() {
  const { services, businessHours, blockedDates, settings, loading, error, setupMissing, refresh } =
    usePublicData()
  const studioName = settings?.business_name || 'Pawsome'
  const [initialService, setInitialService] = useState<Service | null>(null)

  function handleServiceSelect(s: Service) {
    setInitialService(s)
  }

  return (
    <div className="min-h-screen">
      <Navbar studioName={studioName} />
      <main>
        <Hero studioName={studioName} address={settings?.business_address} />
        <Services
          services={services}
          loading={loading}
          onSelect={handleServiceSelect}
        />
        <About studioName={studioName} />
        <Stories />
        <Booking
          services={services}
          businessHours={businessHours}
          blockedDates={blockedDates}
          settings={settings}
          catalogLoading={loading}
          loadError={!!error}
          setupMissing={setupMissing}
          onRetryLoad={refresh}
          initialService={initialService}
          onClearInitial={() => setInitialService(null)}
        />
      </main>
      <Footer settings={settings} studioName={studioName} />
    </div>
  )
}

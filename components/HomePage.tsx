'use client';

import { useState } from 'react';
import PreviewChrome from './PreviewChrome';
import Hero from './Hero';
import Clients from './Clients';
import WhatWeDo from './WhatWeDo';
import Services from './Services';
import WhyDelfyle from './WhyDelfyle';
import WhoWeWorkWith from './WhoWeWorkWith';
import HowItWorks from './HowItWorks';
import ProudShowcase from './ProudShowcase';
import Team from './Team';
import Reviews from './Reviews';
import ContactSection from './ContactSection';
import type { ContactServiceOption } from './data';

export default function HomePage() {
  const [selectedService, setSelectedService] =
    useState<ContactServiceOption>('Business registration');
  const [prefillMessage, setPrefillMessage] = useState('');
  const [selectionToken, setSelectionToken] = useState(0);

  const handleSelectService = (service: ContactServiceOption, note?: string) => {
    setSelectedService(service);
    setPrefillMessage(note ?? '');
    setSelectionToken((count) => count + 1);
  };

  return (
    <>
      <PreviewChrome />
      <main>
        <Hero />
        <Clients />
        <WhatWeDo onSelectService={handleSelectService} />
        <Services onSelectService={handleSelectService} />
        <WhyDelfyle />
        <WhoWeWorkWith onSelectService={handleSelectService} />
        <HowItWorks />
        <ProudShowcase />
        <Team />
        <Reviews />
        <ContactSection
          selectedService={selectedService}
          prefillMessage={prefillMessage}
          selectionToken={selectionToken}
        />
      </main>
    </>
  );
}

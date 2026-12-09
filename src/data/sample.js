// Sample data for trying the app. Values are illustrative, not supplier quotes.
export const sampleConnectors = [
  {
    name: 'DT04-2P',
    attributes: [
      { key: 'Manufacturer', value: 'TE Connectivity (Deutsch)' },
      { key: 'Assembly Time', value: '45 sec' },
      { key: 'Lead Time', value: '12 weeks' },
      { key: 'MOQ', value: '100' },
      { key: 'RFQ', value: 'RFQ-2026-001' },
      { key: 'Supplier', value: 'Mouser' },
      { key: 'Labour Calculation', value: '0.75 min / unit' },
    ],
    parts: [
      { type: 'Mating Connector', name: 'DT06-2S', attributes: [{ key: 'Lead Time', value: '18 weeks' }, { key: 'MOQ', value: '200' }, { key: 'Assembly Time', value: '40 sec' }] },
      { type: 'Pin', name: '0460-202-16141', attributes: [{ key: 'Lead Time', value: '6 weeks' }, { key: 'MOQ', value: '1000' }, { key: 'Wire Gauge', value: '16-20 AWG' }] },
      { type: 'Crimping Tool', name: 'HDT-48-00', attributes: [{ key: 'Lead Time', value: '4 weeks' }, { key: 'MOQ', value: '1' }] },
      { type: 'Sealing Ring', name: '114017', attributes: [{ key: 'Lead Time', value: '8 weeks' }, { key: 'MOQ', value: '500' }] },
      { type: 'Wedge Lock', name: 'W2P', attributes: [{ key: 'Lead Time', value: '6 weeks' }, { key: 'MOQ', value: '500' }] },
    ],
  },
  {
    name: 'DT06-4S',
    attributes: [
      { key: 'Manufacturer', value: 'TE Connectivity (Deutsch)' },
      { key: 'Assembly Time', value: '70 sec' },
      { key: 'Lead Time', value: '14 weeks' },
      { key: 'MOQ', value: '100' },
      { key: 'RFQ', value: 'RFQ-2026-002' },
      { key: 'Supplier', value: 'Digi-Key' },
    ],
    parts: [
      { type: 'Mating Connector', name: 'DT04-4P', attributes: [{ key: 'Lead Time', value: '12 weeks' }, { key: 'MOQ', value: '100' }] },
      { type: 'Socket', name: '0462-201-16141', attributes: [{ key: 'Lead Time', value: '6 weeks' }, { key: 'MOQ', value: '1000' }] },
      { type: 'Crimping Tool', name: 'HDT-48-00', attributes: [{ key: 'Lead Time', value: '4 weeks' }] },
      { type: 'Wedge Lock', name: 'W4S', attributes: [{ key: 'Lead Time', value: '6 weeks' }, { key: 'MOQ', value: '500' }] },
    ],
  },
  {
    name: 'DTM04-3P',
    attributes: [
      { key: 'Manufacturer', value: 'TE Connectivity (Deutsch)' },
      { key: 'Assembly Time', value: '55 sec' },
      { key: 'Lead Time', value: '10 weeks' },
      { key: 'MOQ', value: '50' },
      { key: 'RFQ', value: 'RFQ-2026-003' },
    ],
    parts: [
      { type: 'Mating Connector', name: 'DTM06-3S', attributes: [{ key: 'Lead Time', value: '18 weeks' }, { key: 'MOQ', value: '50' }] },
      { type: 'Pin', name: '0460-202-20141', attributes: [{ key: 'Wire Gauge', value: '20-24 AWG' }, { key: 'MOQ', value: '1000' }] },
      { type: 'Crimping Tool', name: 'HDT-48-00' },
      { type: 'Sealing Ring', name: '0413-204-2005', attributes: [{ key: 'MOQ', value: '500' }] },
    ],
  },
];

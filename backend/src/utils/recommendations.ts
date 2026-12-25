export interface RecommendationResult {
  categoryId: number;
  categoryName: string;
  generalGuidance: string[];
  safetyPrecautions: string[];
  dataPrivacyAdvice?: string[];
  recommendedDisposalMethod: 'pickup' | 'drop_off' | 'either';
  prohibitedActions: string[];
  disclaimer: string;
}

export const CATEGORY_RECOMMENDATIONS: Record<number, RecommendationResult> = {
  // 1: Computing Equipment
  1: {
    categoryId: 1,
    categoryName: 'Computing Equipment',
    generalGuidance: [
      'Prefer authorized e-waste collection facilities and certified computer refurbishers.',
      'Separate removable cables, power adapters, and peripherals prior to handing over.',
      'Check if internal RAM or working storage drives can be safely repurposed before final recycling.',
    ],
    safetyPrecautions: [
      'Do not attempt to open or dismantle power supply units (PSUs) or internal transformer units — high capacitance hazard.',
      'Do not crush screens or LCD panels; liquid crystal matrices and fluorescent backlights contain chemical compounds.',
      'If the laptop battery is swollen, do not attempt to pry or puncture the battery enclosure.',
    ],
    dataPrivacyAdvice: [
      'Back up all personal files, documents, and credentials to a cloud or secure external drive.',
      'Perform a cryptographic wipe or secure factory reset of the storage drive.',
      'If the device does not boot, request physical degaussing or hard drive destruction from the recycler.',
    ],
    recommendedDisposalMethod: 'either',
    prohibitedActions: [
      'Do not dispose of in general household or municipal garbage bins.',
      'Do not burn any plastics, cables, or circuit boards.',
      'Do not crush LCD screens.',
    ],
    disclaimer:
      'Notice: Guidelines provided are general precautionary recommendations. Always follow handling and drop-off instructions specified by your chosen recycling facility.',
  },

  // 2: Mobile Devices
  2: {
    categoryId: 2,
    categoryName: 'Mobile Devices',
    generalGuidance: [
      'Use a local e-waste collection centre or verified electronic refurbishment partner.',
      'Remove SIM cards and external microSD memory cards prior to dispatch.',
      'Keep the original box or charger paired with the phone if usable, to aid device refurbishment.',
    ],
    safetyPrecautions: [
      'If the battery is visibly swollen or heating up, keep the device away from flammable materials in a cool, ventilated container.',
      'Never puncture, bend, or force open a sealed smartphone casing.',
      'Avoid handling devices with shattered glass displays without protective gloves.',
    ],
    dataPrivacyAdvice: [
      'Sign out of Google/Apple ID accounts and disable device activation locks (e.g. Find My / FRP).',
      'Perform a full factory data reset to clear personal contacts, photos, and payment methods.',
    ],
    recommendedDisposalMethod: 'drop_off',
    prohibitedActions: [
      'Never discard smartphones or tablets in municipal garbage.',
      'Never incinerate phones or expose swollen batteries to direct heat.',
      'Do not attempt to extract glued-in pouch batteries using sharp metal tools.',
    ],
    disclaimer:
      'Notice: Guidelines provided are general precautionary recommendations. Always follow handling instructions from your local collection partner.',
  },

  // 3: Batteries
  3: {
    categoryId: 3,
    categoryName: 'Batteries',
    generalGuidance: [
      'Lithium-ion and heavy-metal batteries require dedicated hazardous waste handling.',
      'Tape over exposed metallic contact terminals using non-conductive electrical tape to prevent short-circuiting during transit.',
      'Store retired batteries in a non-conductive, non-combustible box (such as cardboard or plastic bin with sand).',
    ],
    safetyPrecautions: [
      'CRITICAL: Never puncture, crush, hammer, or incinerate lithium-ion or lead-acid batteries.',
      'Damaged, swollen, or leaking cells present severe thermal runaway and chemical fire hazards.',
      'Keep swollen batteries isolated from wood, paper, and flammable liquids; do not inhale any chemical fumes.',
      'Seek prompt assistance from a certified hazardous e-waste collection centre.',
    ],
    recommendedDisposalMethod: 'drop_off',
    prohibitedActions: [
      'NEVER dispose of batteries in general household waste or compost bins.',
      'Do not throw batteries into water bodies or open fires.',
      'Do not attempt to recharge deeply discharged or mechanically deformed battery cells.',
    ],
    disclaimer:
      'Precautionary Warning: Ordinary photographs cannot verify chemical composition or internal cell degradation. Never dismantle hazardous batteries yourself.',
  },

  // 4: Accessories
  4: {
    categoryId: 4,
    categoryName: 'Accessories',
    generalGuidance: [
      'Bundle loose cables, earphone cords, and charging adapters neatly using string or rubber bands.',
      'Copper wiring inside cables has high recyclable value when processed through mechanical shredding and granulation.',
      'High-wattage adapters and laptop chargers contain copper transformers and capacitors suitable for metal recovery.',
    ],
    safetyPrecautions: [
      'Do not handle damaged charging adapters that have blackened scorch marks or melted plastic casings.',
      'Keep frayed electrical cords unplugged from wall sockets immediately.',
    ],
    recommendedDisposalMethod: 'drop_off',
    prohibitedActions: [
      'NEVER burn plastic cable sheathing to recover copper wire — burning PVC produces toxic dioxins and carcinogens.',
      'Do not throw plastic cords into regular curbside garbage.',
    ],
    disclaimer:
      'Notice: Guidelines provided are general precautionary recommendations. Always follow local collection-facility instructions.',
  },

  // 5: Entertainment Electronics
  5: {
    categoryId: 5,
    categoryName: 'Entertainment Electronics',
    generalGuidance: [
      'For large screen TVs and heavy audio amplifiers, schedule a doorstep pickup request rather than personal transport.',
      'Keep remote controls paired with devices; remove alkaline batteries from remotes before handover.',
      'Gaming consoles and stereo equipment often have working components that can be salvaged by refurbishers.',
    ],
    safetyPrecautions: [
      'Avoid breaking television screens or glass panels — CRT TVs contain leaded glass and high-vacuum tubes; modern TVs contain optical films and diffusion sheets.',
      'Do not disassemble high-power speaker voice coils or CRT anode caps.',
    ],
    recommendedDisposalMethod: 'pickup',
    prohibitedActions: [
      'Do not shatter cathode ray tubes or flat panel displays.',
      'Do not leave large electronic appliances on roadsides or open empty plots.',
    ],
    disclaimer:
      'Notice: Follow facility instructions for bulky electronic pickups.',
  },

  // 6: Home Appliances
  6: {
    categoryId: 6,
    categoryName: 'Home Appliances',
    generalGuidance: [
      'Electronic home appliances (microwaves, induction stoves, electronic purifiers) contain heavy copper transformers, steel chassis, and control circuits.',
      'Book a verified doorstep pickup with a recycler equipped to handle heavy freight.',
      'Clean interior compartments and ensure appliances are disconnected from water and electrical lines.',
    ],
    safetyPrecautions: [
      'Microwave ovens contain high-voltage capacitors that can hold lethal electrical charges even after being unplugged for months.',
      'Do NOT disassemble microwave magnetrons or high-voltage transformers under any circumstance.',
    ],
    recommendedDisposalMethod: 'pickup',
    prohibitedActions: [
      'Do not smash appliances or dump with municipal trash.',
      'Never attempt amateur dismantling of microwave capacitors or induction coils.',
    ],
    disclaimer:
      'Notice: Doorstep pickup is strongly recommended for bulky household appliances.',
  },

  // 7: Electronic Components
  7: {
    categoryId: 7,
    categoryName: 'Electronic Components',
    generalGuidance: [
      'Printed circuit boards (PCBs), RAM sticks, and processor chips contain recoverable precious metals (gold, silver, copper, palladium).',
      'Store loose boards in anti-static or bubble-wrap packaging to prevent physical fragmentation.',
      'Recyclers use automated shredding and chemical smelting in controlled industrial environments to extract resources.',
    ],
    safetyPrecautions: [
      'Do not use blowtorches or acid baths to extract metals at home — this generates toxic acid fumes and hazardous heavy metal residues.',
      'Handle broken circuit boards by edges to avoid skin punctures from sharp fiberglass leads.',
    ],
    recommendedDisposalMethod: 'drop_off',
    prohibitedActions: [
      'NEVER attempt home acid leaching or open-flame desoldering of circuit boards.',
      'Do not crush silicon chips or ceramic capacitor packages.',
    ],
    disclaimer:
      'Safety Standard: Chemical metallurgy must only be performed inside licensed industrial recycling plants.',
  },
};

export function getDisposalRecommendation(
  categoryId: number,
  conditionType?: string
): RecommendationResult {
  const base = CATEGORY_RECOMMENDATIONS[categoryId] || {
    categoryId,
    categoryName: 'General Electronic Waste',
    generalGuidance: [
      'Hand over to an authorized e-waste collection centre.',
      'Keep items dry and away from open weather.',
    ],
    safetyPrecautions: [
      'Do not dismantle or incinerate electronic waste.',
    ],
    recommendedDisposalMethod: 'either',
    prohibitedActions: [
      'Do not throw into household waste bins.',
    ],
    disclaimer: 'Precautionary advice: consult your local e-waste partner.',
  };

  // Add condition-specific safety warnings
  const enhanced = { ...base };
  if (conditionType === 'dead_damaged' || conditionType === 'broken_parts') {
    enhanced.safetyPrecautions = [
      'DEVICE DAMAGED / NON-FUNCTIONAL: Exercise extra caution when transporting. Do not compress or shake damaged hardware.',
      ...enhanced.safetyPrecautions,
    ];
  }

  return enhanced;
}

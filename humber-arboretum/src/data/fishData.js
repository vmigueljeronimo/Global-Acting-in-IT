// src/data/fishData.js
// Central data store for aquatic species.
// When you have a backend, replace this with API calls.

const fishData = [
  {
    id: 1,
    emoji: '🐟',
    name: 'Truta Arco-íris',
    scientific: 'Oncorhynchus mykiss',
    size: '30–76 cm',
    habitat: 'Água fria',
    conservation: 'LC',
    sightings: 142,
    status: 'Nativo',
    description:
      'Espécie icónica dos rios e lagos de água fria do Ontario. Prefere correntes bem oxigenadas e temperatura abaixo dos 18°C.',
  },
  {
    id: 2,
    emoji: '🐡',
    name: 'Perca Amarela',
    scientific: 'Perca flavescens',
    size: '10–30 cm',
    habitat: 'Lagos rasos',
    conservation: 'LC',
    sightings: 89,
    status: 'Nativo',
    description:
      'Um dos peixes de água doce mais abundantes do Canadá. Adapta-se bem a diferentes condições de qualidade de água.',
  },
  {
    id: 3,
    emoji: '🐠',
    name: 'Carpa Comum',
    scientific: 'Cyprinus carpio',
    size: '30–60 cm',
    habitat: 'Rios lentos',
    conservation: 'VU',
    sightings: 57,
    status: 'Introduzido',
    description:
      'Espécie introduzida na América do Norte. Pode alterar o ecossistema aquático ao remexer o sedimento do fundo.',
  },
  {
    id: 4,
    emoji: '🦈',
    name: 'Lúcio do Norte',
    scientific: 'Esox lucius',
    size: '40–120 cm',
    habitat: 'Wetlands',
    conservation: 'LC',
    sightings: 34,
    status: 'Nativo',
    description:
      'Predador de topo dos ecossistemas aquáticos do arboretum. Controla populações de peixes menores e mantém o equilíbrio ecológico.',
  },
];

export default fishData;

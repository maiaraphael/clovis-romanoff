/**
 * ════════════════════════════════════════════════════════════════
 *  CLOVIS ROMANOFF ARQUITETURA — projects-data.js
 *  Fonte única de dados de todos os projetos.
 *
 *  COMO ADICIONAR UM PROJETO:
 *  1. Copie um objeto existente e altere os campos
 *  2. Incremente o id (sequencial)
 *  3. Adicione as imagens em public/images/projects/[slug]/
 *  4. Preencha o array images[] com os caminhos relativos
 *
 *  COMO ADICIONAR IMAGENS A UM PROJETO EXISTENTE:
 *  - images[0]: foto principal / capa (hero da página de projeto)
 *  - images[1..N]: fotos da galeria interna
 *  - Dimensões recomendadas: 1600×1067px, .jpg ou .webp
 * ════════════════════════════════════════════════════════════════
 */

const PROJECTS = [
  {
    id: 1,
    slug: 'residencia-alto-pinheiros',
    name: 'Residência Alto de Pinheiros',
    category: 'Residencial',
    year: 2023,
    location: 'São Paulo, SP',
    area: '480 m²',
    program: 'Residência unifamiliar',
    client: 'Família Almeida',
    status: 'Concluído',
    description: 'Projeto residencial de alto padrão desenvolvido no bairro Alto de Pinheiros. A proposta explora a fluidez entre os espaços internos e externos, integrando jardins, espelhos d\'água e elementos estruturais aparentes de concreto com acabamentos em madeira e pedra natural. A luz natural é protagonista, com pés-direitos duplos e aberturas estratégicas que banham os ambientes ao longo do dia.',
    awards: ['IAB-SP 2023 — Melhor Projeto Residencial'],
    /*
     * ╔════════════════════════════════════════════════════════╗
     * ║  IMAGENS DO PROJETO 01                                 ║
     * ║  Coloque as fotos em:                                  ║
     * ║  public/images/projects/residencia-alto-pinheiros/     ║
     * ║                                                        ║
     * ║  Exemplo:                                              ║
     * ║  images: [                                             ║
     * ║    './images/projects/residencia-alto-pinheiros/01.jpg'║
     * ║    './images/projects/residencia-alto-pinheiros/02.jpg'║
     * ║  ]                                                     ║
     * ╚════════════════════════════════════════════════════════╝
     */
    images: [],
    placeholder: 'img-placeholder-1'
  },
  {
    id: 2,
    slug: 'complexo-torre-faria-lima',
    name: 'Complexo Torre Faria Lima',
    category: 'Corporativo',
    year: 2023,
    location: 'São Paulo, SP',
    area: '12.400 m²',
    program: 'Torre corporativa multiuso',
    client: 'Grupo Faria Lima Ventures',
    status: 'Concluído',
    description: 'Torre corporativa de 28 andares na Avenida Faria Lima, com programa misto de escritórios, lojas e restaurantes nos pavimentos térreos. A volumetria propõe uma torção sutil que otimiza as visuais e reduz o impacto dos ventos, enquanto a fachada ativa em vidro laminado de alto desempenho minimiza a carga térmica e maximiza a iluminação natural.',
    awards: [],
    images: [],
    placeholder: 'img-placeholder-2'
  },
  {
    id: 3,
    slug: 'hotel-boutique-trancoso',
    name: 'Hotel Boutique Trancoso',
    category: 'Hospitalidade',
    year: 2022,
    location: 'Trancoso, BA',
    area: '3.200 m²',
    program: '18 suítes + área de lazer',
    client: 'Grupo Quadrado',
    status: 'Concluído',
    description: 'Hotel boutique inserido no contexto histórico e natural de Trancoso, com 18 suítes distribuídas em bangalôs integrados à vegetação nativa. O projeto dialoga com a arquitetura vernacular baiana, utilizando materiais locais como madeira de demolição, pedra ferro e bambu, com acabamentos contemporâneos que preservam o caráter artesanal e a atmosfera intimista do Quadrado.',
    awards: ['Prêmio ABAV 2022 — Melhor Design Hoteleiro'],
    images: [],
    placeholder: 'img-placeholder-3'
  },
  {
    id: 4,
    slug: 'centro-cultural-ibirapuera',
    name: 'Centro Cultural Ibirapuera',
    category: 'Cultural',
    year: 2022,
    location: 'São Paulo, SP',
    area: '8.700 m²',
    program: 'Centro cultural com auditório, galerias e café',
    client: 'Prefeitura de São Paulo',
    status: 'Concluído',
    description: 'Centro cultural contemporâneo inserido no Parque Ibirapuera, com programa que contempla auditório para 400 lugares, galerias de arte, biblioteca, café e espaços de convivência. A cobertura em estrutura metálica e vidro cria um grande átrio central iluminado naturalmente, articulando os diferentes volumes e gerando uma praça coberta de uso público.',
    awards: ['IAB Nacional 2022 — Obras de Uso Público'],
    images: [],
    placeholder: 'img-placeholder-4'
  },
  {
    id: 5,
    slug: 'condominio-jardins-premium',
    name: 'Condomínio Jardins Premium',
    category: 'Residencial',
    year: 2021,
    location: 'Campinas, SP',
    area: '42.000 m²',
    program: '4 torres residenciais + clube',
    client: 'Incorporadora Jardins',
    status: 'Concluído',
    description: 'Empreendimento residencial de alto padrão em Campinas, composto por 4 torres de 24 andares e extenso programa de lazer. O conjunto valoriza as visuais para a Serra da Mantiqueira e integra extensas áreas verdes, espelhos d\'água e caminhos arborizados que conectam os diferentes blocos ao nível do solo.',
    awards: ['RIBA International Prize 2021 — Finalista'],
    images: [],
    placeholder: 'img-placeholder-5'
  },
  {
    id: 6,
    slug: 'masterplan-zona-norte',
    name: 'Masterplan Zona Norte',
    category: 'Urbanismo',
    year: 2020,
    location: 'Rio de Janeiro, RJ',
    area: '1.200.000 m²',
    program: 'Masterplan urbano misto',
    client: 'Governo do Estado do Rio de Janeiro',
    status: 'Em implantação',
    description: 'Plano diretor para requalificação de área industrial desativada na Zona Norte do Rio de Janeiro, propondo novo bairro misto com habitação de interesse social, equipamentos culturais, parques lineares ao longo dos canais existentes e novos eixos de mobilidade integrados à rede de metrô. O projeto foi vencedor de concurso nacional de ideias urbanísticas.',
    awards: ['Concurso Nacional de Urbanismo 2020 — 1º lugar'],
    images: [],
    placeholder: 'img-placeholder-6'
  }
];

/* Compatibilidade Node.js (server) e browser (window) */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PROJECTS;
} else {
  window.PROJECTS = PROJECTS;
}

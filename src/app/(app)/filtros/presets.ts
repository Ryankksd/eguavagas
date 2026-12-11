import type { PresetOption } from "./option-picker";

/**
 * Opções prontas da tela de filtros. Cada opção vale por várias palavras
 * (a busca compara palavras inteiras, então incluímos variações comuns).
 */

export const AREA_PRESETS: PresetOption[] = [
  { label: "Administrativo", words: ["administrativo", "administrativa", "administração", "secretária", "recepcionista"] },
  { label: "Atendimento", words: ["atendimento", "atendente", "sac", "call center"] },
  { label: "Vendas", words: ["vendas", "vendedor", "vendedora", "comercial", "consultor de vendas"] },
  { label: "Marketing", words: ["marketing", "social media", "publicidade", "conteúdo"] },
  { label: "Financeiro", words: ["financeiro", "financeira", "finanças", "faturamento", "cobrança"] },
  { label: "Contabilidade", words: ["contábil", "contabilidade", "fiscal", "contador", "contadora"] },
  { label: "Recursos Humanos", words: ["rh", "recursos humanos", "recrutamento", "departamento pessoal"] },
  { label: "Logística", words: ["logística", "estoque", "almoxarife", "expedição", "motorista"] },
  { label: "Compras", words: ["compras", "comprador", "compradora", "suprimentos"] },
  { label: "Jurídico", words: ["jurídico", "jurídica", "advogado", "advogada", "direito"] },
  { label: "Saúde", words: ["enfermagem", "enfermeiro", "enfermeira", "técnico de enfermagem", "farmacêutico", "farmacêutica", "saúde"] },
  { label: "Educação", words: ["professor", "professora", "educação", "pedagogia", "monitor"] },
  { label: "Engenharia", words: ["engenharia", "engenheiro", "engenheira"] },
  { label: "Produção e manutenção", words: ["produção", "operador", "operadora", "manutenção", "eletricista", "mecânico"] },
  { label: "Programação", words: ["desenvolvedor", "desenvolvedora", "developer", "programador", "programadora", "software"] },
  { label: "Suporte de TI", words: ["suporte", "help desk", "infraestrutura", "redes"] },
  { label: "Dados", words: ["dados", "data", "bi", "analytics"] },
  { label: "QA / Testes", words: ["qa", "testes", "quality assurance"] },
  { label: "Design", words: ["design", "designer", "ux", "ui"] },
];

export const EXCLUDE_PRESETS: PresetOption[] = [
  { label: "Telemarketing", words: ["telemarketing", "televendas"] },
  { label: "Só comissão", words: ["comissão", "comissionado", "comissionada"] },
  { label: "Porta a porta", words: ["porta a porta"] },
  { label: "PJ", words: ["pj"] },
  { label: "Temporário", words: ["temporário", "temporária", "temporario"] },
  { label: "Noturno", words: ["noturno", "noturna"] },
  { label: "Freelancer", words: ["freelancer", "freela"] },
  { label: "Exige inglês", words: ["inglês fluente", "english"] },
];

export const CITY_GROUPS: { label: string; cities: string[] }[] = [
  {
    label: "Pará",
    cities: ["Belém", "Ananindeua", "Marituba", "Benevides", "Castanhal", "Santarém", "Marabá", "Parauapebas", "Abaetetuba", "Barcarena"],
  },
  {
    label: "Capitais",
    cities: [
      "Aracaju", "Boa Vista", "Brasília", "Campo Grande", "Cuiabá", "Curitiba", "Florianópolis", "Fortaleza",
      "Goiânia", "João Pessoa", "Macapá", "Maceió", "Manaus", "Natal", "Palmas", "Porto Alegre", "Porto Velho",
      "Recife", "Rio Branco", "Rio de Janeiro", "Salvador", "São Luís", "São Paulo", "Teresina", "Vitória", "Belo Horizonte",
    ].sort((a, b) => a.localeCompare(b, "pt-BR")),
  },
  {
    label: "Outras grandes cidades",
    cities: ["Campinas", "Guarulhos", "Santos", "São José dos Campos", "Ribeirão Preto", "Sorocaba", "Joinville", "Blumenau", "Londrina", "Uberlândia", "Niterói", "Osasco", "Barueri"],
  },
];

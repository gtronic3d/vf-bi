window.VF_BI_DEFAULT_DATA = {
  manager: {
    name: "Gerente VF",
    role: "Gerente e Representante Principal",
    phone: "+351 912 345 678",
    email: "geral@vf-exemplo.pt"
  },
  projects: [
    {
      id: "obra-foz-2026",
      name: "Moradia Foz do Douro",
      location: "Porto",
      clientName: "Família Almeida",
      workDate: "2026-09-14",
      status: "Concluída",
      specialties: [
        {
          id: "esp-eletricidade-1",
          name: "Eletricidade",
          specialist: {
            name: "Carlos Mendes",
            company: "Mendes & Luz Lda.",
            phone: "+351 914 220 310",
            email: "carlos.mendes@mendesluz.pt"
          },
          materials: [
            {
              type: "Quadro Elétrico",
              reference: "Schneider Resi9 3F 36M",
              specs: "Trifásico, 36 módulos, proteção diferencial 30mA",
              quantity: "1 un"
            },
            {
              type: "Disjuntor Diferencial",
              reference: "Schneider R9R01440",
              specs: "4P 40A 30mA Tipo AC, corte geral",
              quantity: "2 un"
            },
            {
              type: "Aparelhagem",
              reference: "Efapel Logus 90 Branco Gelo",
              specs: "Tomadas Schuko com obturador + comutadores LED",
              quantity: "48 un"
            }
          ]
        },
        {
          id: "esp-canalizacao-1",
          name: "Canalização",
          specialist: {
            name: "Rui Ferreira",
            company: "HidroNorte",
            phone: "+351 936 510 890",
            email: "rui@hidronorte.pt"
          },
          materials: [
            {
              type: "Tubagem Água Quente/Fria",
              reference: "Uponor Uni Pipe PLUS 20mm",
              specs: "Multicamada PEX-a/Al/PE-RT, isolamento 9mm",
              quantity: "140 m"
            },
            {
              type: "Torneira Misturadora Lavatório",
              reference: "Grohe Eurosmart S-Size",
              specs: "Cartucho cerâmico 28mm, limitador caudal 5,7 l/min",
              quantity: "4 un"
            },
            {
              type: "Autoclismo Encastrar",
              reference: "Geberit Duofix Sigma 12cm",
              specs: "Dupla descarga 3/6L, placa Sigma20 branco",
              quantity: "3 un"
            }
          ]
        },
        {
          id: "esp-avac-1",
          name: "AVAC",
          specialist: {
            name: "Tiago Nogueira",
            company: "ClimaPorto Engenharia",
            phone: "+351 961 774 120",
            email: "tiago@climaporto.pt"
          },
          materials: [
            {
              type: "Bomba de Calor AQS",
              reference: "Daikin Altherma 3 R ECH2O 300L",
              specs: "COP 3,4, gás R-32, integração solar térmica",
              quantity: "1 un"
            },
            {
              type: "Unidade Interior Condutas",
              reference: "Daikin FBA71A",
              specs: "7,1 kW frio / 8,0 kW calor, classe A++, controlo Wi-Fi",
              quantity: "2 un"
            }
          ]
        },
        {
          id: "esp-caixilharia-1",
          name: "Caixilharia",
          specialist: {
            name: "Paulo Ribeiro",
            company: "AluDouro Caixilhos",
            phone: "+351 918 332 450",
            email: "paulo@aludouro.pt"
          },
          materials: [
            {
              type: "Janela Correr Minimalista",
              reference: "Cortizo Cor Vision Plus",
              specs: "Corte térmico, vidro duplo Guardian Sun 6+16+44.1",
              quantity: "6 vãos"
            }
          ]
        }
      ]
    },
    {
      id: "obra-boavista-2026",
      name: "Remodelação Escritório Boavista",
      location: "Porto",
      clientName: "NorteConsultores SA",
      workDate: "2026-11-05",
      status: "Em curso",
      specialties: [
        {
          id: "esp-eletricidade-2",
          name: "Eletricidade",
          specialist: {
            name: "Carlos Mendes",
            company: "Mendes & Luz Lda.",
            phone: "+351 914 220 310",
            email: "carlos.mendes@mendesluz.pt"
          },
          materials: [
            {
              type: "Luminária Linear LED",
              reference: "Philips CoreLine SM134V",
              specs: "4000K neutro, 3700 lm, UGR<19 escritório, DALI",
              quantity: "18 un"
            },
            {
              type: "Cabo Rede Estruturada",
              reference: "Nexans Cat6A U/FTP LSZH",
              specs: "10 Gbps, bainha livre de halogéneos Euroclasse Dca",
              quantity: "320 m"
            }
          ]
        },
        {
          id: "esp-revestimentos-2",
          name: "Revestimentos",
          specialist: {
            name: "João Castro",
            company: "Castro Acabamentos",
            phone: "+351 919 884 021",
            email: "jcastro.obras@gmail.com"
          },
          materials: [
            {
              type: "Pavimento Vinílico",
              reference: "Tarkett iD Inspiration Click 55",
              specs: "Carvalho natural mate, camada desgaste 0,55mm, AC5",
              quantity: "165 m2"
            },
            {
              type: "Tinta Interior Lavável",
              reference: "CIN VinylMatt Branco",
              specs: "Acabamento mate sedoso, baixa emissão VOC",
              quantity: "90 L"
            }
          ]
        }
      ]
    },
    {
      id: "obra-maia-2026",
      name: "Apartamento T3 Jardim da Maia",
      location: "Maia",
      clientName: "Ana & Miguel Silva",
      workDate: "2026-06-22",
      status: "Em garantia",
      specialties: [
        {
          id: "esp-canalizacao-3",
          name: "Canalização",
          specialist: {
            name: "Rui Ferreira",
            company: "HidroNorte",
            phone: "+351 936 510 890",
            email: "rui@hidronorte.pt"
          },
          materials: [
            {
              type: "Caldeira Mural Condensação",
              reference: "Bosch Condens 4300i W 24/25",
              specs: "24 kW, eficiência sazonal 94%, gás natural",
              quantity: "1 un"
            },
            {
              type: "Base de Duche Resina",
              reference: "Sanindusa Stonex 120x80",
              specs: "Textura ardósia branco, antiderrapante Classe 3",
              quantity: "2 un"
            }
          ]
        },
        {
          id: "esp-avac-3",
          name: "AVAC",
          specialist: {
            name: "Tiago Nogueira",
            company: "ClimaPorto Engenharia",
            phone: "+351 961 774 120",
            email: "tiago@climaporto.pt"
          },
          materials: [
            {
              type: "Ar Condicionado Multi-Split",
              reference: "Mitsubishi MSZ-AP25VGK",
              specs: "2,5 kW, silencioso 19 dB(A), Wi-Fi integrado",
              quantity: "3 un"
            }
          ]
        }
      ]
    }
  ]
};

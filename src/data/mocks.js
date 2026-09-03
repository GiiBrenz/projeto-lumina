export const mockPaciente = {
  nome: "Maria dos Santos",
  idade: 82,
  nascimento: "15/04/1944",
  convenio: "Unimed",
  quarto: "102 - Leito A",
  status: "Ativo",
  alergias: ["Penicilina", "Frutos do Mar"],
  restricoes: ["Dieta Pastosa", "Zero Açúcar"],
  cpf: "123.456.789-00",
  sexo: "Feminino",
  peso: "58 kg",
  altura: "1.55m",
  sintomas: ["Hipertensão", "Insônia"],
  medicacoes: [
    "Losartana (50mg) - 2x ao dia",
    "Metformina (500mg) - Após o almoço",
    "Escitalopram (10mg) - Pela manhã"
  ],
  emergencia: { nome: "Roberto da Silva (Filho)", telefone: "(11) 98888-7777" }
};

export const mockCronograma = [
  { id: 1, hora: "08:00", status: "Ministrado", remedio: "Losartana (50mg) - 1 comp (Oral)", nota: "Registrado por: Geovanna às 08:05" },
  { id: 2, hora: "12:00", status: "Pendente", remedio: "Metformina (500mg) - 1 comp (Oral)", nota: "Observação: Dar junto com o almoço." },
  { id: 3, hora: "20:00", status: "Recusado", remedio: "Escitalopram (10mg) - 1 comp (Oral)", nota: "Motivo: Paciente recusou e cuspiu o comprimido." }
];

export const mockOcorrencias = [
  { id: 1, data: "31/08/2026 - 09:15", autor: "Geovanna", texto: "Paciente do leito 102 apresentou pico de pressão (150/90) logo após o café. Ficar em observação." },
  { id: 2, data: "30/08/2026 - 22:30", autor: "Pedro", texto: "Turno noturno sem alterações. Todos os idosos medicados e dormindo." }
];

export const mockAgenda = [
  { id: 1, hora: "07:30", status: "Concluido", tarefa: "Banho e Higiene Matinal", paciente: "Maria dos Santos (Quarto 102 - Leito A)" },
  { id: 2, hora: "09:30", status: "Pendente", tarefa: "Curativo (Membro inferior direito)", paciente: "Joao Pereira (Quarto 105 - Leito B)" }
];
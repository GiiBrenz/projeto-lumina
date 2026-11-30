const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

const STORAGE_KEYS = {
  token: 'lumina_token',
  user: 'lumina_user',
  agenda: 'lumina_agenda_local'
};

const ENDPOINTS = {
  login: '/auth/login/',
  passwordResetRequest: '/auth/password-reset/',
  passwordResetConfirm: '/auth/password-reset/confirm/',
  caregivers: '/caregivers/',
  patients: '/patients/',
  hospitalizations: '/hospitalizations/',
  responsibles: '/responsibles/',
  allergies: '/allergies/',
  insurancePlans: '/insurance-plans/',
  routines: '/routines/',
  illnesses: '/illnesses/',
  patientIllnesses: '/patient-illnesses/',
  medicines: '/medicines/',
  prescriptions: '/prescriptions/',
  doses: '/doses/',
  clinicalRecords: '/clinical-records/'
};

const somenteDigitos = (valor = '') => String(valor).replace(/\D/g, '');

const calcularIdade = (dataNascimento) => {
  if (!dataNascimento) return '';
  const nasc = new Date(`${dataNascimento}T00:00:00`);
  if (Number.isNaN(nasc.getTime())) return '';
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const mes = hoje.getMonth() - nasc.getMonth();
  if (mes < 0 || (mes === 0 && hoje.getDate() < nasc.getDate())) {
    idade -= 1;
  }
  return idade >= 0 ? idade : '';
};

const formatarDataBR = (iso) => {
  if (!iso) return '';
  const data = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString('pt-BR');
};

const formatarDataHoraBR = (iso) => {
  if (!iso) return '';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatarHoraBR = (iso) => {
  if (!iso) return '--:--';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return String(iso).slice(0, 5);
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
};

const extrairMensagemErro = (data, fallback) => {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.message) return data.message;
  const primeiroCampo = Object.entries(data)[0];
  if (primeiroCampo) {
    const [campo, msgs] = primeiroCampo;
    const texto = Array.isArray(msgs) ? msgs[0] : String(msgs);
    return `${campo}: ${texto}`;
  }
  return fallback;
};

const parseJsonSeguro = async (response) => {
  const texto = await response.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const { auth = true, headers = {}, body, ...rest } = options;

  const finalHeaders = {
    Accept: 'application/json',
    ...headers
  };

  if (body && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (auth && token) {
    finalHeaders.Authorization = `Token ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: finalHeaders,
    body: body && !(body instanceof FormData) && typeof body !== 'string'
      ? JSON.stringify(body)
      : body
  });

  const data = await parseJsonSeguro(response);

  if (response.status === 401 && auth) {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    throw new Error('Sessão expirada ou inválida. Faça login novamente.');
  }

  if (!response.ok) {
    throw new Error(extrairMensagemErro(data, `Erro na requisição (${response.status})`));
  }

  return data;
};

const normalizarLista = (data) => (Array.isArray(data) ? data : data?.results || []);

const mapearSexoBack = (sexoFront) => {
  if (sexoFront === 'Masculino' || sexoFront === 'M') return 'M';
  if (sexoFront === 'Feminino' || sexoFront === 'F') return 'F';
  return 'O';
};

const mapearSexoFront = (genreBack) => {
  if (genreBack === 'M') return 'Masculino';
  if (genreBack === 'F') return 'Feminino';
  return 'Outro';
};

const mapearStatusDoseFront = (statusBack) => {
  if (statusBack === 'MINISTRADO') return 'Ministrado';
  if (statusBack === 'RECUSADO') return 'Recusado';
  return 'Pendente';
};

const mapearStatusDoseBack = (statusFront) => {
  if (statusFront === 'Ministrado') return 'MINISTRADO';
  if (statusFront === 'Recusado') return 'RECUSADO';
  return 'PENDENTE';
};

const normalizarPaciente = (p, internacoes = [], registrosClinicos = [], planos = []) => {
  const internacoesPaciente = internacoes.filter((h) => Number(h.patient) === Number(p.id));
  const ultimaInternacao = internacoesPaciente[internacoesPaciente.length - 1] || null;
  const responsaveis = Array.isArray(p.responsibles) ? p.responsibles : [];
  const respPrincipal =
    responsaveis.find((r) => r.emergency_contact) || responsaveis[0] || {};
  const planoObj = planos.find((pl) => Number(pl.id) === Number(p.hip));

  const statusCalculado = p.active === false ? 'Alta' : 'Ativo';
  const dataAlta =
    ultimaInternacao?.discharge_datetime ||
    ultimaInternacao?.discharge_date ||
    ultimaInternacao?.exit_date ||
    '';

  const registrosPaciente = registrosClinicos
    .filter((r) => Number(r.patient) === Number(p.id))
    .map((r) => ({
      id: r.id,
      tipo: 'Registro Clínico',
      data_hora: formatarDataHoraBR(r.recorded_at),
      autor: r.caregiver_name || `Cuidador #${r.caregiver || ''}`,
      observacao: r.description || ''
    }));

  const alergiasNormalizadas = Array.isArray(p.allergies)
    ? p.allergies.map((a) => ({
        id: a.id,
        nome: a.name || a.allergen || a.substance || a.nome || '',
        tipo: a.allergy_type || a.type || a.tipo || 'Alergia'
      }))
    : [];

  const medsContinuos =
    typeof p.continuous_use_medicines === 'string'
      ? p.continuous_use_medicines.split('\n').map((s) => s.trim()).filter(Boolean)
      : Array.isArray(p.continuous_use_medicines)
        ? p.continuous_use_medicines
        : [];

  const problemas =
    typeof p.secondary_health_problems === 'string'
      ? p.secondary_health_problems.split(',').map((s) => s.trim()).filter(Boolean)
      : Array.isArray(p.secondary_health_problems)
        ? p.secondary_health_problems
        : [];

  return {
    ...p,
    id: p.id,
    nome: p.complete_name || p.nome || '',
    cpf: p.cpf || '',
    data_nascimento: p.birth_date || '',
    nascimento: formatarDataBR(p.birth_date),
    idade: calcularIdade(p.birth_date),
    sexo: mapearSexoFront(p.genre),
    quarto: ultimaInternacao?.room || p.room || '',
    diagnostico_principal: p.main_diagnosis || ultimaInternacao?.main_diagnosis || '',
    status: statusCalculado,
    data_admissao: formatarDataBR(ultimaInternacao?.admission_datetime),
    data_alta: formatarDataBR(dataAlta),
    motivo_alta: ultimaInternacao?.discharge_reason || '',
    internacao_id: ultimaInternacao?.id || null,
    convenio: {
      nome: planoObj?.name || planoObj?.plan_name || '',
      plano: planoObj?.type || '',
      numero_carteirinha: planoObj?.card_number || ''
    },
    emergencia: {
      id: respPrincipal.id,
      nome: respPrincipal.complete_name || respPrincipal.name || '',
      cpf: respPrincipal.cpf || '',
      parentesco: respPrincipal.relationship || respPrincipal.kinship || '',
      telefone: respPrincipal.phone || respPrincipal.cellphone || respPrincipal.telephone || '',
      endereco: respPrincipal.address || ''
    },
    alergias: alergiasNormalizadas,
    restricoes: [],
    sintomas: p.main_diagnosis ? [p.main_diagnosis, ...problemas] : problemas,
    medicacoes: medsContinuos,
    rotina: {
      alimentacao: p.temperament || '',
      sono: p.hobbies || '',
      higiene: '',
      mobilidade: ''
    },
    registros_clinicos: registrosPaciente
  };
};

const montarPayloadPacienteBack = (dadosForm) => {
  const cpfPaciente = somenteDigitos(dadosForm.cpf);
  const cpfResponsavel = somenteDigitos(dadosForm.resp_cpf || dadosForm.cpf);

  return {
    complete_name: dadosForm.nome,
    birth_date: dadosForm.data_nascimento,
    main_diagnosis: dadosForm.diagnostico_principal || dadosForm.sintomas?.[0] || 'Acompanhamento geriátrico',
    cpf: cpfPaciente,
    genre: mapearSexoBack(dadosForm.sexo),
    continuous_use_medicines: Array.isArray(dadosForm.medicacoes)
      ? dadosForm.medicacoes.join('\n')
      : dadosForm.medicacoes || '',
    secondary_health_problems: Array.isArray(dadosForm.sintomas)
      ? dadosForm.sintomas.join(', ')
      : dadosForm.sintomas || '',
    temperament: dadosForm.rotina?.alimentacao || '',
    hobbies: dadosForm.rotina?.sono || '',
    responsibles: [
      {
        complete_name: dadosForm.emergencia?.nome || '',
        cpf: cpfResponsavel,
        phone: dadosForm.emergencia?.telefone || '',
        relationship: dadosForm.emergencia?.parentesco || 'Familiar',
        emergency_contact: true
      }
    ],
    allergies: (dadosForm.alergias || []).map((a) => ({
      name: a.nome,
      allergy_type: a.tipo || 'Medicamento'
    })),
    admission: {
      room: dadosForm.quarto || 'Leito 01',
      main_diagnosis: dadosForm.diagnostico_principal || dadosForm.sintomas?.[0] || 'Admissão inicial',
      admission_datetime: dadosForm.data_admissao
        ? `${dadosForm.data_admissao}T08:00:00Z`
        : new Date().toISOString()
    }
  };
};

export const api = {
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async login(credencial, senha) {
    const data = await apiRequest(ENDPOINTS.login, {
      method: 'POST',
      auth: false,
      body: { email: credencial.trim(), password: senha }
    });

    if (!data?.token) {
      throw new Error('Token de autenticação não retornado pelo servidor.');
    }

    localStorage.setItem(STORAGE_KEYS.token, data.token);

    let user = { email: credencial.trim(), nome: credencial.trim() };
    try {
      const caregivers = normalizarLista(await apiRequest(ENDPOINTS.caregivers));
      if (caregivers.length > 0) {
        const cg = caregivers[0];
        user = {
          id: cg.id,
          nome: cg.complete_name || cg.email,
          email: cg.email,
          turno: cg.shift_start_time && cg.shift_end_time
            ? `${cg.shift_start_time.slice(0, 5)} às ${cg.shift_end_time.slice(0, 5)}`
            : ''
        };
      }
    } catch {
      // Mantém dados básicos se o perfil não puder ser consultado
    }

    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    return { user, token: data.token };
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
  },

  requestPasswordReset(email) {
    return apiRequest(ENDPOINTS.passwordResetRequest, {
      method: 'POST',
      auth: false,
      body: { email: email.trim() }
    });
  },

  confirmPasswordReset({ email, novaSenha, token }) {
    return apiRequest(ENDPOINTS.passwordResetConfirm, {
      method: 'POST',
      auth: false,
      body: { email: email.trim(), password: novaSenha, token }
    });
  },

  async getDadosCompletos() {
    const [pacientesRaw, internacoesRaw, registrosRaw, planosRaw, dosesRaw, prescricoesRaw, medicamentosRaw] =
      await Promise.all([
        apiRequest(ENDPOINTS.patients),
        apiRequest(ENDPOINTS.hospitalizations).catch(() => []),
        apiRequest(ENDPOINTS.clinicalRecords).catch(() => []),
        apiRequest(ENDPOINTS.insurancePlans).catch(() => []),
        apiRequest(ENDPOINTS.doses).catch(() => []),
        apiRequest(ENDPOINTS.prescriptions).catch(() => []),
        apiRequest(ENDPOINTS.medicines).catch(() => [])
      ]);

    const pacientesLista = normalizarLista(pacientesRaw);
    const internacoes = normalizarLista(internacoesRaw);
    const registros = normalizarLista(registrosRaw);
    const planos = normalizarLista(planosRaw);
    const doses = normalizarLista(dosesRaw);
    const prescricoes = normalizarLista(prescricoesRaw);
    const medicamentos = normalizarLista(medicamentosRaw);

    const pacientes = pacientesLista.map((p) =>
      normalizarPaciente(p, internacoes, registros, planos)
    );

    const mapaPacientes = new Map(pacientes.map((p) => [Number(p.id), p]));
    const mapaPrescricoes = new Map(prescricoes.map((pr) => [Number(pr.id), pr]));
    const mapaMedicamentos = new Map(medicamentos.map((m) => [Number(m.id), m]));

    const medicacoes = doses.map((d) => {
      const presc = mapaPrescricoes.get(Number(d.prescription)) || {};
      const med = mapaMedicamentos.get(Number(presc.medicine)) || {};
      const pac = mapaPacientes.get(Number(presc.patient)) || {};

      return {
        id: d.id,
        prescription_id: d.prescription,
        paciente_id: presc.patient || null,
        paciente_nome: pac.nome || '',
        hora: formatarHoraBR(d.scheduled_at),
        scheduled_at: d.scheduled_at,
        remedio: `${med.name || 'Medicamento'}${presc.dosage ? ` (${presc.dosage})` : ''}`,
        nota: presc.frequency ? `Frequência: ${presc.frequency}` : '',
        status: mapearStatusDoseFront(d.status)
      };
    });

    const ocorrencias = registros.map((r) => {
      const pac = mapaPacientes.get(Number(r.patient));
      return {
        id: r.id,
        paciente_id: r.patient,
        paciente_nome: pac ? `${pac.nome}${pac.quarto ? ` (${pac.quarto})` : ''}` : '',
        data: formatarDataHoraBR(r.recorded_at),
        data_iso: r.recorded_at ? String(r.recorded_at).slice(0, 10) : '',
        autor: r.caregiver_name || `Cuidador #${r.caregiver || ''}`,
        texto: r.description || ''
      };
    });

    const agendaLocal = JSON.parse(localStorage.getItem(STORAGE_KEYS.agenda) || '[]');

    return { pacientes, medicacoes, ocorrencias, agenda: agendaLocal };
  },

  async createPaciente(dadosForm) {
    const payload = montarPayloadPacienteBack(dadosForm);
    const criado = await apiRequest(ENDPOINTS.patients, {
      method: 'POST',
      body: payload
    });
    return normalizarPaciente(criado);
  },

  async updatePaciente(id, dadosForm) {
    const payload = montarPayloadPacienteBack(dadosForm);
    delete payload.admission;
    const atualizado = await apiRequest(`${ENDPOINTS.patients}${id}/`, {
      method: 'PATCH',
      body: payload
    });
    return normalizarPaciente(atualizado);
  },

  async registrarAlta(paciente, dataAlta, motivoAlta) {
    if (!paciente.internacao_id) {
      throw new Error('Nenhuma internação ativa localizada para este residente.');
    }
    await apiRequest(`${ENDPOINTS.hospitalizations}${paciente.internacao_id}/`, {
      method: 'PATCH',
      body: {
        discharge_datetime: `${dataAlta}T12:00:00Z`,
        discharge_reason: motivoAlta
      }
    });
    return {
      ...paciente,
      status: 'Alta',
      active: false,
      data_alta: formatarDataBR(dataAlta),
      motivo_alta: motivoAlta
    };
  },

  async createRegistroClinico(pacienteId, dadosRegistro) {
    const partes = [];
    if (dadosRegistro.tipo) partes.push(`[${dadosRegistro.tipo}]`);
    if (dadosRegistro.pressao) partes.push(`PA: ${dadosRegistro.pressao}`);
    if (dadosRegistro.temperatura) partes.push(`Temp: ${dadosRegistro.temperatura}`);
    if (dadosRegistro.glicemia) partes.push(`Glicemia: ${dadosRegistro.glicemia}`);
    if (dadosRegistro.observacao) partes.push(dadosRegistro.observacao);

    const criado = await apiRequest(ENDPOINTS.clinicalRecords, {
      method: 'POST',
      body: {
        patient: Number(pacienteId),
        description: partes.join(' | ')
      }
    });

    const user = this.getCurrentUser();
    return {
      id: criado.id,
      tipo: dadosRegistro.tipo || 'Registro Clínico',
      data_hora: formatarDataHoraBR(criado.recorded_at || new Date().toISOString()),
      autor: user?.nome || 'Cuidador',
      observacao: criado.description
    };
  },

  async createMedicacao(dadosPrescricao) {
    const medicamentos = normalizarLista(await apiRequest(ENDPOINTS.medicines));
    let med = medicamentos.find(
      (m) => m.name?.toLowerCase() === dadosPrescricao.remedio.trim().toLowerCase()
    );

    if (!med) {
      med = await apiRequest(ENDPOINTS.medicines, {
        method: 'POST',
        body: { name: dadosPrescricao.remedio.trim() }
      });
    }

    const hoje = new Date().toISOString().slice(0, 10);
    const prescricao = await apiRequest(ENDPOINTS.prescriptions, {
      method: 'POST',
      body: {
        patient: Number(dadosPrescricao.paciente_id),
        medicine: med.id,
        dosage: dadosPrescricao.dosagem || '1 dose',
        frequency: dadosPrescricao.frequencia || '1x ao dia',
        start_date: hoje,
        end_date: hoje
      }
    });

    const dose = await apiRequest(ENDPOINTS.doses, {
      method: 'POST',
      body: {
        prescription: prescricao.id,
        scheduled_at: `${hoje}T${dadosPrescricao.hora || '08:00'}:00Z`
      }
    });

    return {
      id: dose.id,
      prescription_id: prescricao.id,
      paciente_id: Number(dadosPrescricao.paciente_id),
      hora: dadosPrescricao.hora || '08:00',
      remedio: `${med.name}${dadosPrescricao.dosagem ? ` (${dadosPrescricao.dosagem})` : ''}`,
      nota: dadosPrescricao.nota || `Frequência: ${dadosPrescricao.frequencia || '1x ao dia'}`,
      status: 'Pendente'
    };
  },

  async updateMedicacao(doseId, { status }) {
    const statusBack = mapearStatusDoseBack(status);
    const atualizada = await apiRequest(`${ENDPOINTS.doses}${doseId}/mark/`, {
      method: 'POST',
      body: { status: statusBack }
    });
    return {
      id: atualizada.id,
      status: mapearStatusDoseFront(atualizada.status)
    };
  },

  async createOcorrencia({ texto, pacienteId }) {
    if (!pacienteId) {
      throw new Error('Selecione um residente para vincular o registro clínico/ocorrência.');
    }
    const criado = await apiRequest(ENDPOINTS.clinicalRecords, {
      method: 'POST',
      body: {
        patient: Number(pacienteId),
        description: texto.trim()
      }
    });
    const user = this.getCurrentUser();
    return {
      id: criado.id,
      paciente_id: Number(pacienteId),
      data: formatarDataHoraBR(criado.recorded_at || new Date().toISOString()),
      data_iso: (criado.recorded_at || new Date().toISOString()).slice(0, 10),
      autor: user?.nome || 'Cuidador',
      texto: criado.description
    };
  },

  async createTarefaAgenda(dadosTarefa) {
    const atual = JSON.parse(localStorage.getItem(STORAGE_KEYS.agenda) || '[]');
    const nova = { id: Date.now(), ...dadosTarefa, status: 'Pendente' };
    localStorage.setItem(STORAGE_KEYS.agenda, JSON.stringify([...atual, nova]));
    return nova;
  },

  async updateTarefaAgenda(id, dados) {
    const atual = JSON.parse(localStorage.getItem(STORAGE_KEYS.agenda) || '[]');
    const user = this.getCurrentUser();
    const horaAtual = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    let itemAtualizado = null;

    const novaLista = atual.map((t) => {
      if (Number(t.id) === Number(id)) {
        itemAtualizado = {
          ...t,
          ...dados,
          concluido_por: user?.nome || 'Cuidador',
          concluido_em: horaAtual
        };
        return itemAtualizado;
      }
      return t;
    });

    localStorage.setItem(STORAGE_KEYS.agenda, JSON.stringify(novaLista));
    return itemAtualizado;
  }
};
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// conectar com o django
export const ENDPOINTS = {
  login: '/auth/login/',
  passwordReset: '/auth/password-reset/',
  passwordResetConfirm: '/auth/password-reset/confirm/',
  pacientes: '/pacientes/',
  pacienteDetalhe: (id) => `/pacientes/${id}/`,
  pacienteAlta: (id) => `/pacientes/${id}/alta/`,
  registrosClinicos: (pacienteId) => `/pacientes/${pacienteId}/registros/`,
  medicacoes: '/medicacoes/',
  medicacaoDetalhe: (id) => `/medicacoes/${id}/`,
  ocorrencias: '/ocorrencias/',
  agenda: '/agenda/',
  agendaDetalhe: (id) => `/agenda/${id}/`
};

const STORAGE_KEYS = {
  token: 'lumina_token',
  user: 'lumina_user'
};

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || err.message || `Erro na requisição (${response.status}).`);
  }

  return response.status === 204 ? null : response.json();
};

export const api = {
  // ---------------- AUTENTICAÇÃO ----------------
  async login(credencial, senha) {
    const data = await apiRequest(ENDPOINTS.login, {
      method: 'POST',
      body: JSON.stringify({ username: credencial, password: senha })
    });

    const token = data.access || data.token;
    const user = data.user || { nome: credencial, username: credencial };

    if (token) localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));

    return { user, token };
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
  },

  getCurrentUser() {
    const saved = localStorage.getItem(STORAGE_KEYS.user);
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  },

  requestPasswordReset(email) {
    return apiRequest(ENDPOINTS.passwordReset, {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  confirmPasswordReset({ email, novaSenha, token }) {
    return apiRequest(ENDPOINTS.passwordResetConfirm, {
      method: 'POST',
      body: JSON.stringify({ email, password: novaSenha, token })
    });
  },

  // ---------------- PACIENTES ----------------
  getPacientes() {
    return apiRequest(ENDPOINTS.pacientes);
  },

  getPacienteById(id) {
    return apiRequest(ENDPOINTS.pacienteDetalhe(id));
  },

  createPaciente(novoPaciente) {
    return apiRequest(ENDPOINTS.pacientes, {
      method: 'POST',
      body: JSON.stringify(novoPaciente)
    });
  },

  updatePaciente(id, dadosAtualizados) {
    return apiRequest(ENDPOINTS.pacienteDetalhe(id), {
      method: 'PUT',
      body: JSON.stringify(dadosAtualizados)
    });
  },

  registrarAlta(id, payload) {
    return apiRequest(ENDPOINTS.pacienteAlta(id), {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  },

  createRegistroClinico(pacienteId, dadosRegistro) {
    return apiRequest(ENDPOINTS.registrosClinicos(pacienteId), {
      method: 'POST',
      body: JSON.stringify(dadosRegistro)
    });
  },

  // ---------------- MEDICAÇÕES ----------------
  getMedicacoes() {
    return apiRequest(ENDPOINTS.medicacoes);
  },

  createMedicacao(novaPrescricao) {
    return apiRequest(ENDPOINTS.medicacoes, {
      method: 'POST',
      body: JSON.stringify(novaPrescricao)
    });
  },

  updateMedicacao(id, alteracoes) {
    return apiRequest(ENDPOINTS.medicacaoDetalhe(id), {
      method: 'PATCH',
      body: JSON.stringify(alteracoes)
    });
  },

  // ---------------- OCORRÊNCIAS (PLANTÃO) ----------------
  getOcorrencias() {
    return apiRequest(ENDPOINTS.ocorrencias);
  },

  createOcorrencia(novaOcorrencia) {
    return apiRequest(ENDPOINTS.ocorrencias, {
      method: 'POST',
      body: JSON.stringify(novaOcorrencia)
    });
  },

  // ---------------- AGENDA ----------------
  getAgenda() {
    return apiRequest(ENDPOINTS.agenda);
  },

  createTarefaAgenda(novaTarefa) {
    return apiRequest(ENDPOINTS.agenda, {
      method: 'POST',
      body: JSON.stringify(novaTarefa)
    });
  },

  updateTarefaAgenda(id, alteracoes) {
    return apiRequest(ENDPOINTS.agendaDetalhe(id), {
      method: 'PATCH',
      body: JSON.stringify(alteracoes)
    });
  }
};
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const LuminaContext = createContext(null);

const buscarDadosDaApi = async () => {
  const [listaPacientes, listaMedicacoes, listaOcorrencias, listaAgenda] = await Promise.all([
    api.getPacientes(),
    api.getMedicacoes(),
    api.getOcorrencias(),
    api.getAgenda()
  ]);

  return {
    listaPacientes: listaPacientes || [],
    listaMedicacoes: listaMedicacoes || [],
    listaOcorrencias: listaOcorrencias || [],
    listaAgenda: listaAgenda || []
  };
};

export const LuminaProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(() => api.getCurrentUser());
  const [pacientes, setPacientes] = useState([]);
  const [medicacoes, setMedicacoes] = useState([]);
  const [ocorrencias, setOcorrencias] = useState([]);
  const [agenda, setAgenda] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const dados = await buscarDadosDaApi();
      setPacientes(dados.listaPacientes);
      setMedicacoes(dados.listaMedicacoes);
      setOcorrencias(dados.listaOcorrencias);
      setAgenda(dados.listaAgenda);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar os dados do servidor.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (!usuario) return;

    let ativo = true;

    buscarDadosDaApi()
      .then((dados) => {
        if (!ativo) return;
        setPacientes(dados.listaPacientes);
        setMedicacoes(dados.listaMedicacoes);
        setOcorrencias(dados.listaOcorrencias);
        setAgenda(dados.listaAgenda);
        setErro('');
      })
      .catch((err) => {
        if (!ativo) return;
        setErro(err.message || 'Não foi possível carregar os dados do servidor.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [usuario]);

  const login = async (credencial, senha) => {
    const resultado = await api.login(credencial, senha);
    setUsuario(resultado.user);
    return resultado.user;
  };

  const logout = () => {
    api.logout();
    setUsuario(null);
    setPacientes([]);
    setMedicacoes([]);
    setOcorrencias([]);
    setAgenda([]);
    setErro('');
  };

  const cadastrarPaciente = async (dadosForm) => {
    const criado = await api.createPaciente(dadosForm);
    setPacientes((prev) => [criado, ...prev]);
    return criado;
  };

  const editarPaciente = async (id, dadosForm) => {
    const atualizado = await api.updatePaciente(id, dadosForm);
    setPacientes((prev) => prev.map((p) => (Number(p.id) === Number(id) ? atualizado : p)));
    return atualizado;
  };

  const registrarAlta = async (id, dataAlta, motivoAlta) => {
    const atualizado = await api.registrarAlta(id, {
      status: 'Alta',
      data_alta: dataAlta,
      motivo_alta: motivoAlta
    });
    setPacientes((prev) => prev.map((p) => (Number(p.id) === Number(id) ? atualizado : p)));
    return atualizado;
  };

  const adicionarRegistroClinico = async (pacienteId, dadosRegistro) => {
    const novoRegistro = await api.createRegistroClinico(pacienteId, dadosRegistro);
    setPacientes((prev) =>
      prev.map((p) =>
        Number(p.id) === Number(pacienteId)
          ? { ...p, registros_clinicos: [novoRegistro, ...(p.registros_clinicos || [])] }
          : p
      )
    );
    return novoRegistro;
  };

  const adicionarPrescricao = async (dadosPrescricao) => {
    const criada = await api.createMedicacao(dadosPrescricao);
    setMedicacoes((prev) => [...prev, criada]);
    return criada;
  };

  const atualizarDose = async (id, novoStatus, motivoRecusa = '') => {
    const atualizada = await api.updateMedicacao(id, {
      status: novoStatus,
      motivo_recusa: motivoRecusa
    });
    setMedicacoes((prev) => prev.map((m) => (Number(m.id) === Number(id) ? atualizada : m)));
    return atualizada;
  };

  const adicionarOcorrencia = async ({ texto, pacienteId }) => {
    const criada = await api.createOcorrencia({
      texto: texto.trim(),
      paciente_id: pacienteId ? Number(pacienteId) : null
    });
    setOcorrencias((prev) => [criada, ...prev]);
    return criada;
  };

  const adicionarTarefaAgenda = async (dadosTarefa) => {
    const criada = await api.createTarefaAgenda(dadosTarefa);
    setAgenda((prev) => [...prev, criada]);
    return criada;
  };

  const concluirTarefaAgenda = async (id) => {
    const atualizada = await api.updateTarefaAgenda(id, { status: 'Concluido' });
    setAgenda((prev) => prev.map((t) => (Number(t.id) === Number(id) ? atualizada : t)));
    return atualizada;
  };

  return (
    <LuminaContext.Provider
      value={{
        usuario,
        pacientes,
        medicacoes,
        ocorrencias,
        agenda,
        carregando,
        erro,
        recarregarDados: carregarDados,
        login,
        logout,
        cadastrarPaciente,
        editarPaciente,
        registrarAlta,
        adicionarRegistroClinico,
        adicionarPrescricao,
        atualizarDose,
        adicionarOcorrencia,
        adicionarTarefaAgenda,
        concluirTarefaAgenda
      }}
    >
      {children}
    </LuminaContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLumina = () => {
  const ctx = useContext(LuminaContext);
  if (!ctx) {
    throw new Error('useLumina deve ser usado dentro de LuminaProvider');
  }
  return ctx;
};
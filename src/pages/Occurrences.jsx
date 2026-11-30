import { useState } from 'react';
import { useLumina } from '../context/LuminaContext';

const Occurrences = () => {
  const { ocorrencias, pacientes, adicionarOcorrencia } = useLumina();

  const [texto, setTexto] = useState('');
  const [pacienteId, setPacienteId] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const handleAdicionar = async (e) => {
    e.preventDefault();
    if (!texto.trim()) return;

    setErro('');
    setSalvando(true);
    try {
      await adicionarOcorrencia({ texto, pacienteId });
      setTexto('');
      setPacienteId('');
    } catch (err) {
      setErro(err.message || 'Erro ao adicionar anotação.');
    } finally {
      setSalvando(false);
    }
  };

  const ocorrenciasFiltradas = ocorrencias.filter((oc) => {
    const dataRegistro = oc.data_iso || '';
    if (dataInicio && dataRegistro && dataRegistro < dataInicio) return false;
    if (dataFim && dataRegistro && dataRegistro > dataFim) return false;
    return true;
  });

  return (
    <>
      <div className="page-header">
        <h2>Caderno de Ocorrências (Plantão)</h2>
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      <div className="card">
        <form onSubmit={handleAdicionar}>
          <div className="input-group" style={{ maxWidth: '360px' }}>
            <label>Vincular a um Residente (opcional)</label>
            <select
              className="input-control"
              value={pacienteId}
              onChange={(e) => setPacienteId(e.target.value)}
            >
              <option value="">Geral (Plantão)</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({p.quarto})
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Nova Anotação *</label>
            <textarea
              className="input-control"
              rows={3}
              placeholder="Digite as observações do seu turno..."
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? 'Salvando...' : 'Adicionar Anotação'}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="input-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
            <label>Data Inicial</label>
            <input
              type="date"
              className="input-control"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </div>
          <div className="input-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
            <label>Data Final</label>
            <input
              type="date"
              className="input-control"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>
          {(dataInicio || dataFim) && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setDataInicio('');
                setDataFim('');
              }}
            >
              Limpar filtro
            </button>
          )}
        </div>
      </div>

      <div>
        <h3 style={{ color: '#555', marginTop: '6px' }}>Registros do Turno</h3>
        {ocorrenciasFiltradas.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: '#777' }}>
            Nenhuma ocorrência registrada para o período selecionado.
          </div>
        ) : (
          ocorrenciasFiltradas.map((oc) => (
            <div key={oc.id} className="feed-item">
              <div className="feed-header">
                <span>{oc.data} | Autor: {oc.autor}</span>
                {oc.paciente_nome && <span className="badge badge-Pendente">{oc.paciente_nome}</span>}
              </div>
              <p style={{ margin: 0 }}>{oc.texto}</p>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default Occurrences;
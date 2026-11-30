import { useState } from 'react';
import { useLumina } from '../context/LuminaContext';

const Agenda = () => {
  const { usuario, agenda, pacientes, concluirTarefaAgenda, adicionarTarefaAgenda } = useLumina();

  const [modalNova, setModalNova] = useState(false);
  const [hora, setHora] = useState('08:00');
  const [tarefa, setTarefa] = useState('');
  const [pacienteId, setPacienteId] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const handleConcluir = async (id) => {
    setErro('');
    try {
      await concluirTarefaAgenda(id);
    } catch (err) {
      setErro(err.message || 'Erro ao concluir tarefa.');
    }
  };

  const handleCriarTarefa = async (e) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    const pacienteObj = pacientes.find((p) => Number(p.id) === Number(pacienteId));

    try {
      await adicionarTarefaAgenda({
        hora,
        tarefa: tarefa.trim(),
        paciente_id: pacienteId ? Number(pacienteId) : null,
        paciente: pacienteObj ? `${pacienteObj.nome} (${pacienteObj.quarto})` : 'Geral'
      });
      setModalNova(false);
      setTarefa('');
      setPacienteId('');
    } catch (err) {
      setErro(err.message || 'Erro ao adicionar tarefa.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Agenda de Tarefas {usuario?.turno ? `- Turno ${usuario.turno}` : ''}</h2>
          <span style={{ color: '#777', fontSize: '0.92rem' }}>
            Profissional: {usuario?.nome || usuario?.username || 'Logado'}
          </span>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalNova(true)}>
          + Nova Tarefa
        </button>
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {agenda.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: '#777' }}>
            Nenhuma tarefa agendada para este turno.
          </div>
        ) : (
          agenda.map((item) => (
            <div
              key={item.id}
              className="feed-item"
              style={{
                marginBottom: 0,
                borderLeftColor: item.status === 'Concluido' ? '#A8E6CF' : '#ccc'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                <strong>
                  [{item.hora}] - {item.tarefa}
                </strong>
                <span className={`badge badge-${item.status}`}>{item.status}</span>
              </div>

              <p style={{ margin: '0 0 10px 0', color: '#555' }}>
                Local / Residente: {item.paciente}
              </p>

              {item.status === 'Concluido' && item.concluido_por && (
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#2e7d32' }}>
                  Concluído por {item.concluido_por} {item.concluido_em ? `às ${item.concluido_em}` : ''}
                </p>
              )}

              {item.status === 'Pendente' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConcluir(item.id)}>
                  Marcar como Concluído
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {modalNova && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="card-title">Nova Tarefa na Agenda</h3>
            <form onSubmit={handleCriarTarefa}>
              <div className="grid-2">
                <div className="input-group">
                  <label>Horário *</label>
                  <input
                    type="time"
                    className="input-control"
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Residente</label>
                  <select
                    className="input-control"
                    value={pacienteId}
                    onChange={(e) => setPacienteId(e.target.value)}
                  >
                    <option value="">Geral</option>
                    {pacientes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.quarto})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Descrição da Tarefa *</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="Ex.: Banho assistido, Curativo, Fisioterapia"
                  value={tarefa}
                  onChange={(e) => setTarefa(e.target.value)}
                  required
                />
              </div>

              <div className="header-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalNova(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Adicionar Tarefa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Agenda;
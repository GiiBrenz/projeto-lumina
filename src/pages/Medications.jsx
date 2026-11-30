import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLumina } from '../context/LuminaContext';

const Medications = () => {
  const [searchParams] = useSearchParams();
  const { pacientes, medicacoes, atualizarDose, adicionarPrescricao } = useLumina();

  const [pacienteFiltro, setPacienteFiltro] = useState(searchParams.get('paciente') || 'todos');
  const [erro, setErro] = useState('');

  const [modalRecusa, setModalRecusa] = useState(null);
  const [motivoRecusa, setMotivoRecusa] = useState('');

  const [modalPrescricao, setModalPrescricao] = useState(false);
  const [novaPrescricao, setNovaPrescricao] = useState({
    paciente_id: '',
    hora: '08:00',
    remedio: '',
    dosagem: '',
    via: 'Oral',
    frequencia: '1x ao dia',
    nota: ''
  });
  const [salvando, setSalvando] = useState(false);

  const listaFiltrada = medicacoes.filter(
    (item) => pacienteFiltro === 'todos' || Number(item.paciente_id) === Number(pacienteFiltro)
  );

  const handleMinistrado = async (id) => {
    setErro('');
    try {
      await atualizarDose(id, 'Ministrado');
    } catch (err) {
      setErro(err.message || 'Erro ao registrar medicação.');
    }
  };

  const handleConfirmarRecusa = async (e) => {
    e.preventDefault();
    if (!modalRecusa) return;
    setErro('');
    setSalvando(true);
    try {
      await atualizarDose(modalRecusa.id, 'Recusado', motivoRecusa.trim());
      setModalRecusa(null);
      setMotivoRecusa('');
    } catch (err) {
      setErro(err.message || 'Erro ao registrar recusa.');
    } finally {
      setSalvando(false);
    }
  };

  const handleCriarPrescricao = async (e) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await adicionarPrescricao({
        ...novaPrescricao,
        paciente_id: Number(novaPrescricao.paciente_id)
      });
      setModalPrescricao(false);
      setNovaPrescricao({
        paciente_id: '',
        hora: '08:00',
        remedio: '',
        dosagem: '',
        via: 'Oral',
        frequencia: '1x ao dia',
        nota: ''
      });
    } catch (err) {
      setErro(err.message || 'Erro ao cadastrar prescrição.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Cronograma de Medicamentos</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setModalPrescricao(true)}>
            + Nova Prescrição
          </button>
        </div>
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      <div className="card">
        <div className="input-group" style={{ maxWidth: '380px', marginBottom: 0 }}>
          <label>Filtrar por Residente</label>
          <select
            className="input-control"
            value={pacienteFiltro}
            onChange={(e) => setPacienteFiltro(e.target.value)}
          >
            <option value="todos">Todos os residentes</option>
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} ({p.quarto})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {listaFiltrada.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: '#777' }}>
            Nenhuma medicação agendada para este filtro.
          </div>
        ) : (
          listaFiltrada.map((item) => {
            const corBorda =
              item.status === 'Ministrado'
                ? '#A8E6CF'
                : item.status === 'Recusado'
                  ? '#ffcccc'
                  : '#ccc';

            return (
              <div key={item.id} className="card" style={{ borderLeft: `4px solid ${corBorda}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <strong>
                    [{item.hora}] - {item.remedio}
                  </strong>
                  <span className={`badge badge-${item.status}`}>{item.status}</span>
                </div>

                {item.paciente_nome && (
                  <p style={{ margin: '0 0 6px 0', fontSize: '0.9rem', color: '#777' }}>
                    Residente: <strong>{item.paciente_nome}</strong>
                  </p>
                )}

                <p style={{ margin: '0 0 14px 0', color: '#555' }}>
                  {item.nota || 'Sem observações.'}
                </p>

                {item.status === 'Pendente' && (
                  <div className="header-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => handleMinistrado(item.id)}>
                      Marcar Ministrado
                    </button>
                    <button
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setModalRecusa(item)}
                    >
                      Recusado
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {modalRecusa && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="card-title">Registrar Recusa de Medicação</h3>
            <p style={{ color: '#555', marginTop: 0 }}>{modalRecusa.remedio}</p>
            <form onSubmit={handleConfirmarRecusa}>
              <div className="input-group">
                <label>Motivo da Recusa *</label>
                <textarea
                  className="input-control"
                  rows="3"
                  value={motivoRecusa}
                  onChange={(e) => setMotivoRecusa(e.target.value)}
                  placeholder="Informe o motivo pelo qual a dose não foi administrada..."
                  required
                />
              </div>
              <div className="header-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalRecusa(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Confirmar Recusa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalPrescricao && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="card-title">Nova Prescrição de Medicamento</h3>
            <form onSubmit={handleCriarPrescricao}>
              <div className="input-group">
                <label>Residente *</label>
                <select
                  className="input-control"
                  value={novaPrescricao.paciente_id}
                  onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, paciente_id: e.target.value }))}
                  required
                >
                  <option value="">Selecione um residente</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid-2">
                <div className="input-group">
                  <label>Medicamento *</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Ex.: Losartana"
                    value={novaPrescricao.remedio}
                    onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, remedio: e.target.value }))}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Horário *</label>
                  <input
                    type="time"
                    className="input-control"
                    value={novaPrescricao.hora}
                    onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, hora: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid-3">
                <div className="input-group">
                  <label>Dosagem</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="50mg"
                    value={novaPrescricao.dosagem}
                    onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, dosagem: e.target.value }))}
                  />
                </div>
                <div className="input-group">
                  <label>Via</label>
                  <select
                    className="input-control"
                    value={novaPrescricao.via}
                    onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, via: e.target.value }))}
                  >
                    <option value="Oral">Oral</option>
                    <option value="Subcutânea">Subcutânea</option>
                    <option value="Intramuscular">Intramuscular</option>
                    <option value="Tópica">Tópica</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Frequência</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="12/12h"
                    value={novaPrescricao.frequencia}
                    onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, frequencia: e.target.value }))}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Observação</label>
                <textarea
                  className="input-control"
                  rows="2"
                  placeholder="Ex.: Administrar após o café da manhã"
                  value={novaPrescricao.nota}
                  onChange={(e) => setNovaPrescricao((prev) => ({ ...prev, nota: e.target.value }))}
                />
              </div>

              <div className="header-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalPrescricao(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar Prescrição'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Medications;
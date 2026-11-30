import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLumina } from '../context/LuminaContext';

const formatarAlergia = (alergia) => {
  if (typeof alergia === 'string') {
    return alergia;
  }
  return alergia?.tipo ? `${alergia.nome} (${alergia.tipo})` : alergia?.nome || '';
};

const ResidentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pacientes, carregando, registrarAlta, adicionarRegistroClinico } = useLumina();

  const [modalAlta, setModalAlta] = useState(false);
  const [dataAlta, setDataAlta] = useState(() => new Date().toISOString().slice(0, 10));
  const [motivoAlta, setMotivoAlta] = useState('');

  const [modalRegistro, setModalRegistro] = useState(false);
  const [tipoRegistro, setTipoRegistro] = useState('Sinais Vitais');
  const [pressao, setPressao] = useState('');
  const [temperatura, setTemperatura] = useState('');
  const [glicemia, setGlicemia] = useState('');
  const [observacao, setObservacao] = useState('');

  const [erroAcao, setErroAcao] = useState('');
  const [salvando, setSalvando] = useState(false);

  const paciente = pacientes.find((item) => Number(item.id) === Number(id));

  if (carregando && !paciente) {
    return <div className="card">Carregando prontuário...</div>;
  }

  if (!paciente) {
    return (
      <div className="card">
        <p style={{ marginTop: 0 }}>Paciente não encontrado.</p>
        <button type="button" className="btn btn-outline" onClick={() => navigate('/residentes')}>
          Voltar para a lista
        </button>
      </div>
    );
  }

  const alergias = Array.isArray(paciente.alergias) ? paciente.alergias : [];
  const restricoes = Array.isArray(paciente.restricoes) ? paciente.restricoes : [];
  const sintomas = Array.isArray(paciente.sintomas) ? paciente.sintomas : [];
  const medicacoes = Array.isArray(paciente.medicacoes) ? paciente.medicacoes : [];
  const registros = Array.isArray(paciente.registros_clinicos) ? paciente.registros_clinicos : [];
  const statusAtual = paciente.status || 'Ativo';

  const handleConfirmarAlta = async (event) => {
    event.preventDefault();
    setErroAcao('');
    setSalvando(true);

    try {
      await registrarAlta(paciente.id, dataAlta, motivoAlta.trim());
      setModalAlta(false);
      setMotivoAlta('');
    } catch (err) {
      setErroAcao(err.message || 'Erro ao registrar alta.');
    } finally {
      setSalvando(false);
    }
  };

  const handleSalvarRegistro = async (event) => {
    event.preventDefault();
    setErroAcao('');
    setSalvando(true);

    try {
      await adicionarRegistroClinico(paciente.id, {
        tipo: tipoRegistro,
        pressao: pressao.trim(),
        temperatura: temperatura.trim(),
        glicemia: glicemia.trim(),
        observacao: observacao.trim()
      });
      setModalRegistro(false);
      setPressao('');
      setTemperatura('');
      setGlicemia('');
      setObservacao('');
    } catch (err) {
      setErroAcao(err.message || 'Erro ao salvar registro clínico.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div>
        <button type="button" className="btn-link" onClick={() => navigate('/residentes')}>
          {'< Voltar para a lista'}
        </button>
      </div>

      {erroAcao && <div className="alert alert-error">{erroAcao}</div>}

      <div className="page-header">
        <div>
          <h1 style={{ margin: '0 0 6px 0' }}>{paciente.nome}</h1>
          <p style={{ margin: 0, color: '#777' }}>
            {paciente.idade ? `Idade: ${paciente.idade} anos | ` : ''}
            {paciente.nascimento ? `Nasc: ${paciente.nascimento} | ` : ''}
            {`Quarto: ${paciente.quarto || 'Não informado'}`}
          </p>
        </div>

        <div className="header-actions">
          <span className={`badge badge-${statusAtual}`}>
            {`Status: ${statusAtual}`}
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate(`/medicacoes?paciente=${paciente.id}`)}
          >
            Medicações
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate(`/residentes/${paciente.id}/editar`)}
          >
            Editar
          </button>
          {statusAtual !== 'Alta' && (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => setModalAlta(true)}
            >
              Registrar Alta
            </button>
          )}
        </div>
      </div>

      {statusAtual === 'Alta' && (
        <div className="alert alert-success" style={{ marginBottom: 0 }}>
          <strong>Alta registrada em: </strong>
          {paciente.data_alta || 'Não informada'}
          {paciente.motivo_alta ? ` — ${paciente.motivo_alta}` : ''}
        </div>
      )}

      <div className="card" style={{ borderLeft: '5px solid #ff7675', backgroundColor: '#fffafa' }}>
        <h3 className="card-title" style={{ color: '#d63031' }}>
          Alertas Críticos
        </h3>
        {alergias.length === 0 && restricoes.length === 0 ? (
          <p style={{ margin: 0, color: '#777' }}>Nenhuma alergia ou restrição cadastrada.</p>
        ) : (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {alergias.map((alergia, index) => {
              const texto = formatarAlergia(alergia);
              return (
                <span key={`alergia-${texto}-${index}`} className="badge badge-alergia">
                  {`Alergia: ${texto}`}
                </span>
              );
            })}
            {restricoes.map((restricao, index) => (
              <span key={`restricao-${restricao}-${index}`} className="badge badge-restricao">
                {`Restrição: ${restricao}`}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Dados Pessoais e Internação</h3>
          <p>
            <strong>CPF: </strong>
            {paciente.cpf || '—'}
          </p>
          <p>
            <strong>Sexo: </strong>
            {paciente.sexo || '—'}
          </p>
          <p>
            <strong>Peso / Altura: </strong>
            {`${paciente.peso || '—'} / ${paciente.altura || '—'}`}
          </p>
          <p>
            <strong>Data de Admissão: </strong>
            {paciente.data_admissao || '—'}
          </p>
          <p>
            <strong>Convênio: </strong>
            {paciente.convenio?.nome
              ? `${paciente.convenio.nome}${paciente.convenio.plano ? ` (${paciente.convenio.plano})` : ''}`
              : '—'}
          </p>
          {paciente.convenio?.numero_carteirinha && (
            <p>
              <strong>Carteirinha: </strong>
              {paciente.convenio.numero_carteirinha}
            </p>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Responsável e Emergência</h3>
          <p>
            <strong>Nome: </strong>
            {paciente.emergencia?.nome || '—'}
          </p>
          <p>
            <strong>Parentesco: </strong>
            {paciente.emergencia?.parentesco || '—'}
          </p>
          <p>
            <strong>Telefone: </strong>
            {paciente.emergencia?.telefone || '—'}
          </p>
          <p>
            <strong>Endereço: </strong>
            {paciente.emergencia?.endereco || '—'}
          </p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Rotina Diária</h3>
          <p>
            <strong>Alimentação: </strong>
            {paciente.rotina?.alimentacao || '—'}
          </p>
          <p>
            <strong>Sono: </strong>
            {paciente.rotina?.sono || '—'}
          </p>
          <p>
            <strong>Higiene: </strong>
            {paciente.rotina?.higiene || '—'}
          </p>
          <p>
            <strong>Mobilidade: </strong>
            {paciente.rotina?.mobilidade || '—'}
          </p>
        </div>

        <div className="card">
          <h3 className="card-title">Condições, Sintomas e Uso Contínuo</h3>
          <p>
            <strong>Sintomas / Condições: </strong>
            {sintomas.length > 0 ? sintomas.join(', ') : 'Nenhum registrado'}
          </p>
          <p style={{ marginBottom: '6px' }}>
            <strong>Medicamentos Contínuos:</strong>
          </p>
          {medicacoes.length === 0 ? (
            <p style={{ margin: 0, color: '#777' }}>Nenhum medicamento contínuo cadastrado.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              {medicacoes.map((med, index) => (
                <li key={`med-${med}-${index}`} style={{ marginBottom: '5px' }}>
                  {med}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <h3 className="card-title" style={{ margin: 0, border: 'none', padding: 0 }}>
            Registros Clínicos e Aferições
          </h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setModalRegistro(true)}
          >
            + Novo Registro Clínico
          </button>
        </div>

        {registros.length === 0 ? (
          <p style={{ margin: 0, color: '#777' }}>
            Nenhum registro clínico lançado para este residente.
          </p>
        ) : (
          registros.map((reg) => (
            <div key={reg.id} className="feed-item">
              <div className="feed-header">
                <span>{`${reg.tipo} • ${reg.data_hora || ''}`}</span>
                <span>{`Autor: ${reg.autor || 'Profissional'}`}</span>
              </div>
              {(reg.pressao || reg.temperatura || reg.glicemia) && (
                <div
                  style={{
                    display: 'flex',
                    gap: '14px',
                    flexWrap: 'wrap',
                    marginBottom: '6px',
                    fontSize: '0.92rem',
                    color: '#444'
                  }}
                >
                  {reg.pressao && (
                    <span>
                      <strong>PA: </strong>
                      {reg.pressao}
                    </span>
                  )}
                  {reg.temperatura && (
                    <span>
                      <strong>Temp: </strong>
                      {reg.temperatura}
                    </span>
                  )}
                  {reg.glicemia && (
                    <span>
                      <strong>Glicemia: </strong>
                      {reg.glicemia}
                    </span>
                  )}
                </div>
              )}
              <p style={{ margin: 0 }}>{reg.observacao}</p>
            </div>
          ))
        )}
      </div>

      {modalAlta && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="card-title">Registrar Alta do Residente</h3>
            <p style={{ color: '#666', fontSize: '0.92rem' }}>
              O prontuário será preservado no histórico com status <strong>Alta</strong> (sem exclusão).
            </p>
            <form onSubmit={handleConfirmarAlta}>
              <div className="input-group">
                <label htmlFor="alta-data">Data da Alta</label>
                <input
                  id="alta-data"
                  type="date"
                  className="input-control"
                  value={dataAlta}
                  onChange={(e) => setDataAlta(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label htmlFor="alta-motivo">Motivo / Observação</label>
                <textarea
                  id="alta-motivo"
                  className="input-control"
                  rows={3}
                  value={motivoAlta}
                  onChange={(e) => setMotivoAlta(e.target.value)}
                  placeholder="Ex.: Retorno para residência familiar, transferência hospitalar..."
                  required
                />
              </div>
              <div className="header-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalAlta(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Confirmar Alta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalRegistro && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="card-title">Novo Registro Clínico</h3>
            <form onSubmit={handleSalvarRegistro}>
              <div className="input-group">
                <label htmlFor="reg-tipo">Tipo de Registro</label>
                <select
                  id="reg-tipo"
                  className="input-control"
                  value={tipoRegistro}
                  onChange={(e) => setTipoRegistro(e.target.value)}
                >
                  <option value="Sinais Vitais">Sinais Vitais</option>
                  <option value="Evolução de Enfermagem">Evolução de Enfermagem</option>
                  <option value="Curativo">Curativo</option>
                  <option value="Intercorrência">Intercorrência</option>
                </select>
              </div>
              <div className="grid-3">
                <div className="input-group">
                  <label htmlFor="reg-pa">Pressão Arterial</label>
                  <input
                    id="reg-pa"
                    type="text"
                    className="input-control"
                    placeholder="120/80 mmHg"
                    value={pressao}
                    onChange={(e) => setPressao(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="reg-temp">Temperatura</label>
                  <input
                    id="reg-temp"
                    type="text"
                    className="input-control"
                    placeholder="36.5 °C"
                    value={temperatura}
                    onChange={(e) => setTemperatura(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="reg-glicemia">Glicemia</label>
                  <input
                    id="reg-glicemia"
                    type="text"
                    className="input-control"
                    placeholder="110 mg/dL"
                    value={glicemia}
                    onChange={(e) => setGlicemia(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="reg-obs">Observações Clínicas</label>
                <textarea
                  id="reg-obs"
                  className="input-control"
                  rows={3}
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Descreva o estado do paciente..."
                  required
                />
              </div>
              <div className="header-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalRegistro(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar Registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ResidentProfile;
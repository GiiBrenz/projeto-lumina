import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLumina } from '../context/LuminaContext';

const STATUS_OPCOES = ['Todos', 'Ativo', 'Internada', 'Alta'];

const obterIniciais = (nome = '') => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'ID';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
};

const ResidentsList = () => {
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const { pacientes, carregando, erro, recarregarDados } = useLumina();
  const navigate = useNavigate();

  const pacientesFiltrados = pacientes.filter((p) => {
    const termo = busca.toLowerCase();
    const bateBusca =
      (p.nome || '').toLowerCase().includes(termo) ||
      (p.quarto || '').toLowerCase().includes(termo);
    const bateStatus = filtroStatus === 'Todos' || p.status === filtroStatus;
    return bateBusca && bateStatus;
  });

  return (
    <>
      <div className="page-header">
        <h2>Idosos Residentes</h2>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/residentes/novo')}>
            + Cadastrar Idoso
          </button>
        </div>
      </div>

      {erro && (
        <div className="alert alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{erro}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={recarregarDados}>
            Tentar novamente
          </button>
        </div>
      )}

      <div className="card">
        <div className="filter-bar" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <input
            type="text"
            className="input-control"
            placeholder="Buscar paciente por nome ou quarto..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={{ maxWidth: '420px' }}
          />

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {STATUS_OPCOES.map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-chip ${filtroStatus === status ? 'active' : ''}`}
                onClick={() => setFiltroStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {carregando ? (
        <div className="card">Carregando residentes...</div>
      ) : pacientesFiltrados.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#777' }}>
          Nenhum residente encontrado com os filtros atuais.
        </div>
      ) : (
        <div className="residents-grid">
          {pacientesFiltrados.map((paciente) => (
            <div
              key={paciente.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                transition: '0.2s'
              }}
              onClick={() => navigate(`/residentes/${paciente.id}`)}
            >
              <div
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  backgroundColor: paciente.cor || '#A8E6CF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  color: '#555',
                  marginBottom: '14px'
                }}
              >
                {paciente.iniciais || obterIniciais(paciente.nome)}
              </div>

              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.08rem' }}>{paciente.nome}</h3>
              <p style={{ margin: '0 0 10px 0', color: '#777', fontSize: '0.9rem' }}>
                {paciente.idade ? `${paciente.idade} anos` : 'Idade não informada'}
                {paciente.quarto ? ` | ${paciente.quarto}` : ''}
              </p>
              <span className={`badge badge-${paciente.status || 'Ativo'}`}>
                {paciente.status || 'Ativo'}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default ResidentsList;
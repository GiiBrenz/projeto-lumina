import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockPacientesLista } from '../data/mocks';

const ResidentsList = () => {
  const [busca, setBusca] = useState('');
  const navigate = useNavigate();

  // Filtra os pacientes conforme o que for digitado na barra de busca
  const pacientesFiltrados = mockPacientesLista.filter(p =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h2>Idosos Residentes</h2>
        <button className="btn btn-primary" onClick={() => navigate('/residentes/novo')}>
          + Cadastrar Idoso
        </button>
      </div>

      {/* Barra de Busca */}
      <div className="card" style={{ padding: '15px', marginBottom: '20px' }}>
        <input
          type="text"
          className="input-control"
          placeholder="🔍 Buscar paciente por nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{ width: '100%', maxWidth: '500px' }}
        />
      </div>

      {/* Grid de Cards dos Pacientes */}
      <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
        {pacientesFiltrados.map(paciente => (
          <div 
            key={paciente.id} 
            className="card" 
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', cursor: 'pointer', transition: '0.2s' }}
            onClick={() => navigate(`/residentes/${paciente.id}`)}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            {/* Avatar com as Iniciais */}
            <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: paciente.cor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold', color: '#555', marginBottom: '15px' }}>
              {paciente.iniciais}
            </div>
            
            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem' }}>{paciente.nome}</h3>
            <p style={{ margin: '0 0 10px 0', color: '#777', fontSize: '0.9rem' }}>{paciente.idade} anos | {paciente.quarto}</p>
            <span className={`badge badge-ativo`}>{paciente.status}</span>
          </div>
        ))}
      </div>
    </>
  );
};

export default ResidentsList;
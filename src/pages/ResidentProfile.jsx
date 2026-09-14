import React from 'react';
import { useNavigate } from 'react-router-dom';
import { mockPaciente } from '../data/mocks';

const ResidentProfile = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* Botão de Voltar */}
      <div style={{ marginBottom: '15px' }}>
        <button 
          onClick={() => navigate('/residentes')} 
          style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}
        >
          &lt; Voltar para a lista
        </button>
      </div>

      <div className="page-header">
        <div>
          <h1 style={{margin: '0 0 5px 0'}}>{mockPaciente.nome}</h1>
          <p style={{margin: 0, color: '#777'}}>Idade: {mockPaciente.idade} | Nasc: {mockPaciente.nascimento} | Quarto: {mockPaciente.quarto}</p>
        </div>
        <span className={`badge badge-ativo`}>Status: {mockPaciente.status}</span>
      </div>

      <div className="card" style={{borderLeft: '5px solid #ff7675', backgroundColor: '#fffafa'}}>
        <h3 className="card-title" style={{color: '#d63031'}}>Alertas Críticos</h3>
        <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
          {mockPaciente.alergias.map((a, i) => <span key={i} className="badge badge-alergia">Alergia: {a}</span>)}
          {mockPaciente.restricoes.map((r, i) => <span key={i} className="badge badge-restricao">Restrição: {r}</span>)}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Dados Pessoais e Físicos</h3>
          <p><strong>CPF:</strong> {mockPaciente.cpf}</p>
          <p><strong>Sexo:</strong> {mockPaciente.sexo}</p>
          <p><strong>Peso / Altura:</strong> {mockPaciente.peso} / {mockPaciente.altura}</p>
        </div>
        <div className="card">
          <h3 className="card-title">Contato de Emergência</h3>
          <p><strong>Nome:</strong> {mockPaciente.emergencia.nome}</p>
          <p><strong>Telefone:</strong> {mockPaciente.emergencia.telefone}</p>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Sintomas Frequentes e Antecedentes</h3>
        <p>{mockPaciente.sintomas.join(', ')}</p>
      </div>

      <div className="card">
        <h3 className="card-title">Medicamentos de Uso Contínuo</h3>
        <ul style={{margin: 0, paddingLeft: '20px'}}>
          {mockPaciente.medicacoes.map((med, i) => <li key={i} style={{marginBottom: '5px'}}>{med}</li>)}
        </ul>
      </div>
    </>
  );
};

export default ResidentProfile;
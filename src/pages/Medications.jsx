import React from 'react';
import { mockCronograma } from '../data/mocks';

const Medications = () => {
  return (
    <>
      <div className="page-header">
        <h2>Cronograma de Medicamentos</h2>
        <span style={{color: '#777'}}>Paciente: Maria dos Santos | Data: Hoje</span>
      </div>
      
      <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
        {mockCronograma.map((item) => (
          <div key={item.id} className="card" style={{borderLeft: item.status === 'Pendente' ? '4px solid #ccc' : `4px solid ${item.status === 'Ministrado' ? '#A8E6CF' : '#ffcccc'}`}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
              <strong>[{item.hora}] - {item.remedio}</strong>
              <span className={`badge badge-${item.status}`}>{item.status}</span>
            </div>
            <p style={{margin: '0 0 15px 0', color: '#555'}}>{item.nota}</p>
            
            {item.status === 'Pendente' && (
              <div style={{display: 'flex', gap: '10px'}}>
                <button className="btn btn-primary">Marcar Ministrado</button>
                <button className="btn btn-outline" style={{borderColor: '#ffcccc'}}>Recusado</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
};
export default Medications;
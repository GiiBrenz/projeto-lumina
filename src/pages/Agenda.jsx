import React from 'react';
import { mockAgenda } from '../data/mocks';

const Agenda = () => {
  return (
    <>
      <div className="page-header">
        <h2>Agenda de Tarefas - Turno Manhã</h2>
        <span style={{color: '#777'}}>Profissional: Geovanna</span>
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
        {mockAgenda.map((tarefa) => (
          <div key={tarefa.id} className="feed-item" style={{borderLeftColor: tarefa.status === 'Concluido' ? '#A8E6CF' : '#ccc'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
              <strong>[{tarefa.hora}] - {tarefa.tarefa}</strong>
              <span className={`badge badge-${tarefa.status}`}>{tarefa.status}</span>
            </div>
            <p style={{margin: '0 0 10px 0', color: '#555'}}>Local: {tarefa.paciente}</p>
            {tarefa.status === 'Pendente' && (
              <button className="btn btn-primary">Marcar como Concluído</button>
            )}
          </div>
        ))}
      </div>
    </>
  );
};
export default Agenda;
import React from 'react';
import { mockOcorrencias } from '../data/mocks';

const Occurrences = () => {
  return (
    <>
      <div className="page-header">
        <h2>Caderno de Ocorrências (Plantão)</h2>
      </div>

      <div className="card">
        <div className="input-group">
          <label>Nova Anotação:</label>
          <textarea className="input-control" rows="3" placeholder="Digite as observações do seu turno..."></textarea>
        </div>
        <button className="btn btn-primary">Adicionar Anotação</button>
      </div>

      <div>
        <h3 style={{color: '#555', marginTop: '10px'}}>Registros do Turno</h3>
        {mockOcorrencias.map((oc) => (
          <div key={oc.id} className="feed-item">
            <div className="feed-header">{oc.data} | Autor: {oc.autor}</div>
            <p style={{margin: 0}}>{oc.texto}</p>
          </div>
        ))}
      </div>
    </>
  );
};
export default Occurrences;
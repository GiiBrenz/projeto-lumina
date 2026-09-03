import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [imagemAtual, setImagemAtual] = useState(0);
  const navigate = useNavigate();

  const imagensCarrossel = [
    '/images/image_026306.png',
    '/images/image_0262e3.png',
    '/images/image_025fbd.png',
    '/images/image_025f84.png',
    '/images/image_025f61.png',
    '/images/image_02626e.png'
  ];

  useEffect(() => {
    const intervalo = setInterval(() => {
      setImagemAtual((prev) => (prev + 1) % imagensCarrossel.length);
    }, 4000);
    return () => clearInterval(intervalo);
  }, [imagensCarrossel.length]);

  const handleLogin = (e) => {
    e.preventDefault();
    navigate('/residentes');
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-carousel">
          {imagensCarrossel.map((img, index) => (
            <img 
              key={index}
              src={img} 
              alt={`Lumina ILPI ${index + 1}`} 
              className={`carousel-image ${index === imagemAtual ? 'active' : ''}`}
            />
          ))}
          <div className="carousel-overlay">
            <h2>Cuidado e Gestão</h2>
            <p>Otimizando o tempo para quem cuida da vida.</p>
          </div>
        </div>
        <div className="login-form-section">
          <h1 className="sidebar-logo" style={{border: 'none', padding: 0, fontSize: '2.5rem'}}>Lumina</h1>
          <p style={{color: '#777', marginBottom: '30px'}}>Acesse o prontuário digital</p>
          <form onSubmit={handleLogin} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: '300px'}}>
            <div className="input-group">
              <label>Usuário ou E-mail</label>
              <input type="text" className="input-control" value={usuario} onChange={(e) => setUsuario(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Senha</label>
              <input type="password" className="input-control" value={senha} onChange={(e) => setSenha(e.target.value)} required />
            </div>
            <div style={{width: '100%', textAlign: 'right', marginBottom: '15px'}}>
              <a href="#" style={{color: '#666', textDecoration: 'none', fontSize: '0.9rem'}}>Esqueci minha senha</a>
            </div>
            <button type="submit" className="btn btn-primary" style={{width: '100%'}}>Entrar</button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default Login;
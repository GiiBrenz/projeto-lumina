import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setEnviando(true);
    try {
      await api.confirmPasswordReset({ email, novaSenha, token });
      setSucesso('Senha redefinida com sucesso! Redirecionando para o login...');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setErro(err.message || 'Erro ao redefinir a senha.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login-container">
      <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '35px' }}>
        <h2 style={{ margin: '0 0 8px 0', textAlign: 'center' }}>Nova Senha</h2>
        <p style={{ color: '#777', textAlign: 'center', marginBottom: '25px', fontSize: '0.95rem' }}>
          Defina uma nova senha para acessar o Lumina.
        </p>

        {erro && <div className="alert alert-error">{erro}</div>}
        {sucesso && <div className="alert alert-success">{sucesso}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="confirm-email">E-mail</label>
            <input
              id="confirm-email"
              type="email"
              className="input-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {!searchParams.get('token') && (
            <div className="input-group">
              <label htmlFor="confirm-token">Código / Token recebido</label>
              <input
                id="confirm-token"
                type="text"
                className="input-control"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
              />
            </div>
          )}

          <div className="input-group">
            <label htmlFor="nova-senha">Nova Senha</label>
            <input
              id="nova-senha"
              type="password"
              className="input-control"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="confirmar-senha">Confirmar Nova Senha</label>
            <input
              id="confirmar-senha"
              type="password"
              className="input-control"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={enviando}>
            {enviando ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link to="/" style={{ color: '#555', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 'bold' }}>
            &lt; Voltar para o login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
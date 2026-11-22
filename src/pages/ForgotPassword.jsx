import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setMensagem('');
    setEnviando(true);
    try {
      await api.requestPasswordReset(email);
      setMensagem('Se o e-mail estiver cadastrado, você receberá as instruções de redefinição.');
      setEmail('');
    } catch (err) {
      setErro(err.message || 'Não foi possível solicitar a recuperação de senha.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login-container">
      <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '35px' }}>
        <h2 style={{ margin: '0 0 8px 0', textAlign: 'center' }}>Recuperar Senha</h2>
        <p style={{ color: '#777', textAlign: 'center', marginBottom: '25px', fontSize: '0.95rem' }}>
          Informe o e-mail cadastrado na sua conta de cuidador.
        </p>

        {erro && <div className="alert alert-error">{erro}</div>}
        {mensagem && <div className="alert alert-success">{mensagem}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="reset-email">E-mail</label>
            <input
              id="reset-email"
              type="email"
              className="input-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@instituicao.com"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar link de recuperação'}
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

export default ForgotPassword;
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLumina } from '../context/LuminaContext';

const montarEstadoInicial = (paciente) => ({
  nome: paciente?.nome || '',
  cpf: paciente?.cpf || '',
  data_nascimento: paciente?.data_nascimento || '',
  sexo: paciente?.sexo || 'Feminino',
  peso: paciente?.peso || '',
  altura: paciente?.altura || '',
  quarto: paciente?.quarto || '',
  status: paciente?.status || 'Ativo',
  data_admissao: paciente?.data_admissao || new Date().toISOString().slice(0, 10),
  convenio_nome: paciente?.convenio?.nome || '',
  convenio_plano: paciente?.convenio?.plano || '',
  convenio_carteirinha: paciente?.convenio?.numero_carteirinha || '',
  resp_nome: paciente?.emergencia?.nome || '',
  resp_parentesco: paciente?.emergencia?.parentesco || '',
  resp_telefone: paciente?.emergencia?.telefone || '',
  resp_endereco: paciente?.emergencia?.endereco || '',
  restricoes_texto: (paciente?.restricoes || []).join(', '),
  sintomas_texto: (paciente?.sintomas || []).join(', '),
  medicacoes_texto: (paciente?.medicacoes || []).join('\n'),
  rotina_alimentacao: paciente?.rotina?.alimentacao || '',
  rotina_sono: paciente?.rotina?.sono || '',
  rotina_higiene: paciente?.rotina?.higiene || '',
  rotina_mobilidade: paciente?.rotina?.mobilidade || ''
});

const FormularioConteudo = ({ pacienteExistente, isEdicao }) => {
  const navigate = useNavigate();
  const { cadastrarPaciente, editarPaciente } = useLumina();

  const [form, setForm] = useState(() => montarEstadoInicial(pacienteExistente));
  const [alergias, setAlergias] = useState(() =>
    (pacienteExistente?.alergias || []).map((a) =>
      typeof a === 'string' ? { nome: a, tipo: 'Medicamento' } : a
    )
  );
  const [novaAlergiaNome, setNovaAlergiaNome] = useState('');
  const [novaAlergiaTipo, setNovaAlergiaTipo] = useState('Medicamento');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const atualizarCampo = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const adicionarAlergia = () => {
    const nomeLimpo = novaAlergiaNome.trim();
    if (!nomeLimpo) return;
    setAlergias((prev) => [...prev, { nome: nomeLimpo, tipo: novaAlergiaTipo }]);
    setNovaAlergiaNome('');
  };

  const removerAlergia = (indice) => {
    setAlergias((prev) => prev.filter((_, i) => i !== indice));
  };

  const quebrarLista = (texto, separador) =>
    texto
      .split(separador)
      .map((item) => item.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);

    const payload = {
      nome: form.nome.trim(),
      cpf: form.cpf.trim(),
      data_nascimento: form.data_nascimento,
      sexo: form.sexo,
      peso: form.peso.trim(),
      altura: form.altura.trim(),
      quarto: form.quarto.trim(),
      status: form.status,
      data_admissao: form.data_admissao,
      convenio: {
        nome: form.convenio_nome.trim(),
        plano: form.convenio_plano.trim(),
        numero_carteirinha: form.convenio_carteirinha.trim()
      },
      emergencia: {
        nome: form.resp_nome.trim(),
        parentesco: form.resp_parentesco.trim(),
        telefone: form.resp_telefone.trim(),
        endereco: form.resp_endereco.trim()
      },
      alergias,
      restricoes: quebrarLista(form.restricoes_texto, ','),
      sintomas: quebrarLista(form.sintomas_texto, ','),
      medicacoes: quebrarLista(form.medicacoes_texto, '\n'),
      rotina: {
        alimentacao: form.rotina_alimentacao.trim(),
        sono: form.rotina_sono.trim(),
        higiene: form.rotina_higiene.trim(),
        mobilidade: form.rotina_mobilidade.trim()
      }
    };

    try {
      if (isEdicao) {
        await editarPaciente(pacienteExistente.id, payload);
        navigate(`/residentes/${pacienteExistente.id}`);
      } else {
        const criado = await cadastrarPaciente(payload);
        navigate(criado?.id ? `/residentes/${criado.id}` : '/residentes');
      }
    } catch (err) {
      setErro(err.message || 'Erro ao salvar paciente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div>
        <button className="btn-link" onClick={() => navigate(-1)}>
          &lt; Voltar
        </button>
      </div>

      <div className="page-header">
        <h2>{isEdicao ? 'Editar Prontuário do Idoso' : 'Cadastrar Novo Idoso'}</h2>
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="card">
          <h3 className="card-title">1. Dados Pessoais e Internação</h3>
          <div className="grid-2">
            <div className="input-group">
              <label>Nome Completo *</label>
              <input
                type="text"
                className="input-control"
                value={form.nome}
                onChange={(e) => atualizarCampo('nome', e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>CPF *</label>
              <input
                type="text"
                className="input-control"
                placeholder="000.000.000-00"
                value={form.cpf}
                onChange={(e) => atualizarCampo('cpf', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="input-group">
              <label>Data de Nascimento *</label>
              <input
                type="date"
                className="input-control"
                value={form.data_nascimento}
                onChange={(e) => atualizarCampo('data_nascimento', e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Sexo</label>
              <select
                className="input-control"
                value={form.sexo}
                onChange={(e) => atualizarCampo('sexo', e.target.value)}
              >
                <option value="Feminino">Feminino</option>
                <option value="Masculino">Masculino</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            <div className="input-group">
              <label>Status</label>
              <select
                className="input-control"
                value={form.status}
                onChange={(e) => atualizarCampo('status', e.target.value)}
              >
                <option value="Ativo">Ativo</option>
                <option value="Internada">Internada</option>
                <option value="Alta">Alta</option>
              </select>
            </div>
          </div>

          <div className="grid-3">
            <div className="input-group">
              <label>Quarto / Leito *</label>
              <input
                type="text"
                className="input-control"
                placeholder="Ex.: 104 - Leito A"
                value={form.quarto}
                onChange={(e) => atualizarCampo('quarto', e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Peso</label>
              <input
                type="text"
                className="input-control"
                placeholder="Ex.: 62 kg"
                value={form.peso}
                onChange={(e) => atualizarCampo('peso', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Altura</label>
              <input
                type="text"
                className="input-control"
                placeholder="Ex.: 1,60 m"
                value={form.altura}
                onChange={(e) => atualizarCampo('altura', e.target.value)}
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="input-group">
              <label>Data de Admissão</label>
              <input
                type="date"
                className="input-control"
                value={form.data_admissao}
                onChange={(e) => atualizarCampo('data_admissao', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Convênio</label>
              <input
                type="text"
                className="input-control"
                placeholder="Ex.: Unimed / SUS"
                value={form.convenio_nome}
                onChange={(e) => atualizarCampo('convenio_nome', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Nº da Carteirinha</label>
              <input
                type="text"
                className="input-control"
                value={form.convenio_carteirinha}
                onChange={(e) => atualizarCampo('convenio_carteirinha', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">2. Responsável / Contato de Emergência</h3>
          <div className="grid-3">
            <div className="input-group">
              <label>Nome do Responsável *</label>
              <input
                type="text"
                className="input-control"
                value={form.resp_nome}
                onChange={(e) => atualizarCampo('resp_nome', e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Grau de Parentesco *</label>
              <input
                type="text"
                className="input-control"
                placeholder="Ex.: Filho, Filha, Neto"
                value={form.resp_parentesco}
                onChange={(e) => atualizarCampo('resp_parentesco', e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Telefone de Emergência *</label>
              <input
                type="tel"
                className="input-control"
                placeholder="(11) 99999-9999"
                value={form.resp_telefone}
                onChange={(e) => atualizarCampo('resp_telefone', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Endereço do Responsável</label>
            <input
              type="text"
              className="input-control"
              placeholder="Rua, número, bairro e cidade"
              value={form.resp_endereco}
              onChange={(e) => atualizarCampo('resp_endereco', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">3. Alertas Críticos, Condições e Uso Contínuo</h3>

          <div className="filter-bar" style={{ marginBottom: '12px' }}>
            <div className="input-group" style={{ flex: 2, marginBottom: 0 }}>
              <label>Adicionar Alergia</label>
              <input
                type="text"
                className="input-control"
                placeholder="Ex.: Penicilina, Dipirona, Frutos do Mar"
                value={novaAlergiaNome}
                onChange={(e) => setNovaAlergiaNome(e.target.value)}
              />
            </div>
            <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Tipo</label>
              <select
                className="input-control"
                value={novaAlergiaTipo}
                onChange={(e) => setNovaAlergiaTipo(e.target.value)}
              >
                <option value="Medicamento">Medicamento</option>
                <option value="Alimento">Alimento</option>
                <option value="Ambiental">Ambiental</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            <button type="button" className="btn btn-outline" onClick={adicionarAlergia}>
              + Adicionar
            </button>
          </div>

          {alergias.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {alergias.map((alergia, idx) => (
                <span key={idx} className="badge badge-alergia" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {alergia.nome} ({alergia.tipo})
                  <button
                    type="button"
                    onClick={() => removerAlergia(idx)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: 'inherit', padding: 0 }}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="grid-2">
            <div className="input-group">
              <label>Restrições Alimentares (separadas por vírgula)</label>
              <input
                type="text"
                className="input-control"
                placeholder="Dieta Pastosa, Zero Açúcar"
                value={form.restricoes_texto}
                onChange={(e) => atualizarCampo('restricoes_texto', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Condições / Sintomas Frequentes (separados por vírgula)</label>
              <input
                type="text"
                className="input-control"
                placeholder="Hipertensão, Diabetes, Insônia"
                value={form.sintomas_texto}
                onChange={(e) => atualizarCampo('sintomas_texto', e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Medicamentos de Uso Contínuo (um por linha)</label>
            <textarea
              className="input-control"
              rows="3"
              placeholder="Losartana (50mg) - 2x ao dia"
              value={form.medicacoes_texto}
              onChange={(e) => atualizarCampo('medicacoes_texto', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">4. Rotina Diária</h3>
          <div className="grid-2">
            <div className="input-group">
              <label>Alimentação</label>
              <input
                type="text"
                className="input-control"
                value={form.rotina_alimentacao}
                onChange={(e) => atualizarCampo('rotina_alimentacao', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Sono</label>
              <input
                type="text"
                className="input-control"
                value={form.rotina_sono}
                onChange={(e) => atualizarCampo('rotina_sono', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Higiene</label>
              <input
                type="text"
                className="input-control"
                value={form.rotina_higiene}
                onChange={(e) => atualizarCampo('rotina_higiene', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Mobilidade</label>
              <input
                type="text"
                className="input-control"
                value={form.rotina_mobilidade}
                onChange={(e) => atualizarCampo('rotina_mobilidade', e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="header-actions" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/residentes')}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? 'Salvando...' : isEdicao ? 'Salvar Alterações' : 'Cadastrar Paciente'}
          </button>
        </div>
      </form>
    </>
  );
};

const ResidentForm = () => {
  const { id } = useParams();
  const { pacientes } = useLumina();
  const isEdicao = Boolean(id);
  const pacienteExistente = isEdicao
    ? pacientes.find((p) => Number(p.id) === Number(id))
    : null;

  return (
    <FormularioConteudo
      key={id || 'novo'}
      pacienteExistente={pacienteExistente}
      isEdicao={isEdicao}
    />
  );
};

export default ResidentForm;
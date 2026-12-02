import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, Eye, EyeOff, MapPin, Check, Plane } from 'lucide-react';
import { useApp } from '../app-context';
import { ErrorBox } from '../../components/ui';
import { request, json } from '../../lib/api';
export function AuthPage() {
  const { user, login, startDemo, error: connectionError } = useApp();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const register = pathname === '/cadastro',
    forgot = pathname === '/recuperar-senha',
    reset = pathname === '/redefinir-senha';
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [success, setSuccess] = useState(''),
    [visible, setVisible] = useState(false);
  if (user && !reset) return <Navigate to="/" replace />;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      if (forgot) {
        const result = await request<{ message: string }>('/auth/forgot-password', {
          method: 'POST',
          body: json({ email: f.get('email') }),
        });
        setSuccess(result.message);
      } else if (reset) {
        await request('/auth/reset-password', {
          method: 'POST',
          body: json({ token: params.get('token') ?? '', password: f.get('password') }),
        });
        setSuccess('Senha atualizada! Você já pode entrar com sua nova senha.');
      } else {
        await login(
          String(f.get('email')),
          String(f.get('password')),
          register ? String(f.get('name')) : undefined,
        );
        navigate('/');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível continuar.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-image" />
        <Link to="/entrar" className="brand">
          <span className="brand-mark">
            <Compass size={27} />
          </span>
          <span>
            travel<span className="brand-light">planner</span>
          </span>
        </Link>
        <div className="auth-story">
          <span className="eyebrow">SEU PRÓXIMO CAPÍTULO</span>
          <h1>
            Menos abas abertas.
            <br />
            Mais horizontes.
          </h1>
          <p>
            Do primeiro “vamos?” à última lembrança.
            <br />
            Toda a sua viagem, em um só lugar.
          </p>
          <div className="auth-features">
            <span>
              <Check size={16} />
              Roteiros do seu jeito
            </span>
            <span>
              <Check size={16} />
              Orçamento sob controle
            </span>
          </div>
        </div>
        <div className="auth-location">
          <MapPin size={17} />
          <span>Cinque Terre, Itália</span>
          <span>44°07′ N 9°42′ E</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-icon">
            <Plane size={25} />
          </div>
          <p className="eyebrow">A VIAGEM COMEÇA AQUI</p>
          <h2>
            {register
              ? 'Um mundo de possibilidades.'
              : forgot
                ? 'Vamos recuperar seu acesso.'
                : reset
                  ? 'Um novo começo.'
                  : 'Bom ter você por aqui.'}
          </h2>
          <p className="muted">
            {register
              ? 'Crie sua conta e dê o primeiro passo para o próximo destino.'
              : forgot
                ? 'Informe seu e-mail para receber um link de recuperação.'
                : reset
                  ? 'Escolha uma senha com pelo menos 10 caracteres.'
                  : 'Entre para continuar planejando suas próximas histórias.'}
          </p>
          <form className="form" onSubmit={submit}>
            {register && (
              <label>
                Seu nome
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Como podemos chamar você?"
                />
              </label>
            )}
            {!reset && (
              <label>
                E-mail
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="voce@exemplo.com"
                  maxLength={254}
                />
              </label>
            )}
            {!forgot && (
              <label>
                Senha
                <div className="password-input">
                  <input
                    name="password"
                    type={visible ? 'text' : 'password'}
                    required
                    minLength={register || reset ? 10 : 1}
                    maxLength={72}
                    autoComplete={register || reset ? 'new-password' : 'current-password'}
                    placeholder={register || reset ? 'Pelo menos 10 caracteres' : 'Sua senha'}
                  />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>
            )}
            {!register && !forgot && !reset && (
              <Link className="forgot-link" to="/recuperar-senha">
                Esqueci minha senha
              </Link>
            )}
            {(error || connectionError) && <ErrorBox message={error || connectionError} />}{' '}
            {success && (
              <div className="success-box" role="status">
                {success}
              </div>
            )}
            <button className="button primary full" disabled={busy || Boolean(reset && success)}>
              {busy
                ? 'Aguarde…'
                : register
                  ? 'Criar minha conta'
                  : forgot
                    ? 'Enviar link de recuperação'
                    : reset
                      ? 'Salvar nova senha'
                      : 'Entrar na minha conta'}
            </button>
          </form>
          <p className="auth-switch">
            {register
              ? 'Já tem uma conta?'
              : forgot || reset
                ? 'Lembrou da senha?'
                : 'Ainda não tem uma conta?'}{' '}
            <Link to={register || forgot || reset ? '/entrar' : '/cadastro'}>
              {register || forgot || reset ? 'Entrar' : 'Criar conta grátis'}
            </Link>
          </p>
          {!forgot && !reset && (
            <>
              <div className="divider">
                <span>quer conhecer primeiro?</span>
              </div>
              <button className="button secondary full" onClick={startDemo}>
                <Compass size={18} />
                Explorar demonstração
              </button>
              <p className="demo-caption">Sem cadastro. Com uma viagem pronta para explorar.</p>
            </>
          )}
          <p className="auth-footnote">
            Seu tempo é para viver a viagem.
            <br />A gente ajuda com os planos.
          </p>
        </div>
      </section>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { UserRound, ShieldCheck } from 'lucide-react';
import { useApp } from '../app-context';
import { PageHeading, ErrorBox } from '../../components/ui';
import { request, json } from '../../lib/api';
export function ProfilePage() {
  const { user, updateProfile, demo, notify } = useApp();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await updateProfile(String(new FormData(e.currentTarget).get('name')));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível atualizar.');
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    setBusy(true);
    setError('');
    try {
      await request('/auth/forgot-password', {
        method: 'POST',
        body: json({ email: user?.email }),
      });
      notify('Se a conta existir, as instruções serão enviadas por e-mail.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro no envio.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="SEU ESPAÇO"
        title="Meu perfil"
        description="Cuide da sua conta para continuar descobrindo o mundo."
      />
      <div className="profile-grid">
        <section className="panel">
          <div className="profile-title">
            <span className="stat-icon mint">
              <UserRound />
            </span>
            <h2>Informações pessoais</h2>
          </div>
          <form className="form" onSubmit={submit}>
            <label>
              Nome
              <input name="name" required minLength={2} maxLength={100} defaultValue={user?.name} />
            </label>
            <label>
              E-mail
              <input type="email" value={user?.email ?? ''} readOnly />
              <span className="field-hint">
                O e-mail identifica sua conta e não pode ser alterado neste MVP.
              </span>
            </label>
            {error && <ErrorBox message={error} />}
            <button className="button primary" disabled={busy}>
              {busy ? 'Salvando…' : 'Salvar alterações'}
            </button>
          </form>
        </section>
        <section className="panel">
          <div className="profile-title">
            <span className="stat-icon blue">
              <ShieldCheck />
            </span>
            <h2>Segurança</h2>
          </div>
          <p className="muted">
            Para alterar sua senha, enviaremos um link de uso único para o seu e-mail. A alteração
            encerra todas as sessões abertas.
          </p>
          <button className="button secondary" disabled={busy || demo} onClick={() => void reset()}>
            Solicitar alteração de senha
          </button>
          {demo && <p className="field-hint">Indisponível no modo de demonstração.</p>}
        </section>
      </div>
    </>
  );
}

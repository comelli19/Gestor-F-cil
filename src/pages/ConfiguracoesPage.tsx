import {
  AlertCircle,
  Building2,
  CheckCircle2,
  CreditCard,
  KeyRound,
  Plus,
  Power,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { PrivacyNoticeModal } from '../components/PrivacyNoticeModal';
import { StatusBadge } from '../components/StatusBadge';
import { useGestor } from '../context/GestorContext';
import { apiRequest, setAdminPreviewCompanyId } from '../lib/api';
import {
  formatDocument,
  formatPhone,
  onlyDigits,
  validateCpfOrCnpj,
} from '../lib/formatters';
import { PaymentMethod } from '../types/gestor';

export function ConfiguracoesPage() {
  const {
    authUser,
    companySettings,
    updateCompanySettings,
    paymentMethods,
    togglePaymentMethod,
    addPaymentMethod,
    refreshWorkspace,
    navigateToPath,
    notify,
  } = useGestor();

  const isPlatformAdmin = Boolean(authUser?.is_platform_admin);
  const companyStatus = companySettings.status ?? 'ativo';
  const [adminActionBusy, setAdminActionBusy] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  const handleToggleCompanyStatus = async () => {
    if (!companySettings.id) return;
    const nextStatus = companyStatus === 'ativo' ? 'inativo' : 'ativo';
    setAdminActionBusy(true);
    try {
      await apiRequest(`/api/admin/companies/${companySettings.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setStatusModalOpen(false);
      await refreshWorkspace();
      notify(
        nextStatus === 'inativo'
          ? `Empresa "${companySettings.name}" desativada. Sessões de clientes encerradas.`
          : `Empresa "${companySettings.name}" reativada com sucesso.`,
        'info'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao alterar status da empresa.', 'error');
    } finally {
      setAdminActionBusy(false);
    }
  };

  const handleDeleteCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companySettings.id) return;
    setAdminActionBusy(true);
    try {
      await apiRequest(`/api/admin/companies/${companySettings.id}`, {
        method: 'DELETE',
        body: { confirmName: deleteConfirmName.trim() },
      });
      const deletedName = companySettings.name;
      setDeleteModalOpen(false);
      setDeleteConfirmName('');
      setAdminPreviewCompanyId(null);
      await refreshWorkspace();
      navigateToPath('/admin/modulos');
      notify(`Empresa "${deletedName}" excluída permanentemente.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao excluir empresa.', 'error');
    } finally {
      setAdminActionBusy(false);
    }
  };

  const [form, setForm] = useState({
    name: companySettings.name,
    legal_name: companySettings.legal_name,
    document: formatDocument(companySettings.document),
    email: companySettings.email,
    phone: formatPhone(companySettings.phone),
    address: companySettings.address,
    city: companySettings.city,
    state: companySettings.state,
  });
  const [docError, setDocError] = useState('');

  useEffect(() => {
    setForm({
      name: companySettings.name,
      legal_name: companySettings.legal_name,
      document: formatDocument(companySettings.document),
      email: companySettings.email,
      phone: formatPhone(companySettings.phone),
      address: companySettings.address,
      city: companySettings.city,
      state: companySettings.state,
    });
  }, [companySettings]);

  const [newPmName, setNewPmName] = useState('');
  const [newPmType, setNewPmType] = useState<PaymentMethod['type']>('pix');
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdError, setPwdError] = useState('');

  const minPasswordLen = isPlatformAdmin ? 16 : 10;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    if (newPassword.length < minPasswordLen) {
      setPwdError(`A nova senha deve ter pelo menos ${minPasswordLen} caracteres.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('A confirmação da nova senha não confere.');
      return;
    }
    setPwdBusy(true);
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Senha alterada com sucesso. Outras sessões ativas foram encerradas.');
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Não foi possível alterar a senha.');
    } finally {
      setPwdBusy(false);
    }
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    setDocError('');
    const check = validateCpfOrCnpj(form.document);
    if (!check.valid) {
      setDocError(check.message || 'CNPJ/CPF inválido.');
      return;
    }
    updateCompanySettings({
      ...form,
      document: onlyDigits(form.document),
      phone: onlyDigits(form.phone),
    });
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPmName.trim()) return;
    addPaymentMethod(newPmName, newPmType);
    setNewPmName('');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Dados da Empresa */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <Building2 className="h-5 w-5 text-teal-700 dark:text-teal-400" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Dados da empresa
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Informações exibidas nos seus documentos comerciais e cadastros.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveCompany} className="mt-5 space-y-4">
          {docError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{docError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="configuracoespage-fld-1" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nome fantasia *
              </label>
              <input id="configuracoespage-fld-1"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="configuracoespage-fld-2" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Razão social
              </label>
              <input id="configuracoespage-fld-2"
                type="text"
                value={form.legal_name}
                onChange={(e) => setForm({ ...form, legal_name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="configuracoespage-fld-3" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                CNPJ / CPF
              </label>
              <input id="configuracoespage-fld-3"
                type="text"
                value={form.document}
                onChange={(e) =>
                  setForm({ ...form, document: formatDocument(e.target.value) })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="configuracoespage-fld-4" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Telefone / WhatsApp
              </label>
              <input id="configuracoespage-fld-4"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="configuracoespage-fld-5" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                E-mail comercial
              </label>
              <input id="configuracoespage-fld-5"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="configuracoespage-fld-6" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Endereço
              </label>
              <input id="configuracoespage-fld-6"
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="configuracoespage-fld-7" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Cidade
              </label>
              <input id="configuracoespage-fld-7"
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="configuracoespage-fld-8" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                UF
              </label>
              <input id="configuracoespage-fld-8"
                type="text"
                maxLength={2}
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm uppercase dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>Moeda: Real (BRL) · Fuso: America/Sao_Paulo</span>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Salvar dados da empresa</span>
            </button>
          </div>
        </form>
      </div>

      {/* Regras operacionais e Formas de pagamento (sem qualquer controle de módulos na interface do cliente) */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Regras operacionais
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ajustes gerais de comportamento da operação da empresa.
          </p>

          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Permitir estoque negativo (RN-08)
                </p>
                <p className="text-xs text-slate-500">
                  Por padrão o sistema bloqueia saídas sem saldo disponível
                </p>
              </div>
              <input
                type="checkbox"
                checked={companySettings.allow_negative_stock}
                onChange={(e) =>
                  updateCompanySettings({ allow_negative_stock: e.target.checked })
                }
                className="h-4 w-4 accent-teal-700"
              />
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-slate-800">
            <CreditCard className="h-5 w-5 text-teal-700 dark:text-teal-400" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Formas de pagamento
            </h3>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {paymentMethods.map((pm) => (
              <div key={pm.id} className="flex items-center justify-between py-2.5">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {pm.name}
                </span>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={pm.active ? 'ativo' : 'inativo'} />
                  <button
                    type="button"
                    onClick={() => togglePaymentMethod(pm.id)}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {pm.active ? 'Desativar' : 'Ativar'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddPayment} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newPmName}
              onChange={(e) => setNewPmName(e.target.value)}
              placeholder="Nova forma (ex.: Link Pagamento)"
              className="h-9 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              value={newPmType}
              onChange={(e) => setNewPmType(e.target.value as PaymentMethod['type'])}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="pix">Pix</option>
              <option value="cartao_credito">Cartão Crédito</option>
              <option value="cartao_debito">Cartão Débito</option>
              <option value="boleto">Boleto</option>
              <option value="dinheiro">Dinheiro</option>
              <option value="transferencia">Transferência</option>
            </select>
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar</span>
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-slate-800">
            <ShieldCheck className="h-5 w-5 text-teal-700 dark:text-teal-400" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Privacidade e LGPD
            </h3>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Consulte como o Gestor Fácil protege dados pessoais, aplica mascaramento de documentos e
            permite exportar ou anonimizar dados de titulares (Lei nº 13.709/2018).
          </p>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-600 px-3 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950/50"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Ver Política de Privacidade, Termos e LGPD</span>
          </button>
        </div>

        {/* Troca de senha da conta autenticada */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-slate-800">
            <KeyRound className="h-5 w-5 text-teal-700 dark:text-teal-400" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Segurança da conta (alterar senha)
            </h3>
          </div>

          <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
            {pwdError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{pwdError}</span>
              </div>
            )}
            <div>
              <label htmlFor="cfg-curr-pwd" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Senha atual *
              </label>
              <input
                id="cfg-curr-pwd"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="cfg-new-pwd" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nova senha (mín. {minPasswordLen} caracteres) *
              </label>
              <input
                id="cfg-new-pwd"
                type="password"
                autoComplete="new-password"
                required
                minLength={minPasswordLen}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="cfg-confirm-pwd" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Confirmar nova senha *
              </label>
              <input
                id="cfg-confirm-pwd"
                type="password"
                autoComplete="new-password"
                required
                minLength={minPasswordLen}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <button
              type="submit"
              disabled={pwdBusy}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 dark:bg-teal-600"
            >
              {pwdBusy ? 'Atualizando...' : 'Alterar minha senha'}
            </button>
          </form>
        </div>

        {/* Exclusivo do Administrador Principal da Plataforma */}
        {isPlatformAdmin && companySettings.id && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-6 dark:border-rose-900/60 dark:bg-rose-950/20">
            <div className="flex items-center justify-between gap-2 border-b border-rose-200/70 pb-3 dark:border-rose-900/50">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-rose-700 dark:text-rose-400" />
                <h3 className="font-display text-base font-semibold text-rose-900 dark:text-rose-200">
                  Administração da empresa
                </h3>
              </div>
              <StatusBadge status={companyStatus} />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-rose-800/90 dark:text-rose-300">
              Área visível <strong>somente para o administrador principal</strong>. Desativar encerra
              imediatamente o acesso dos usuários desta empresa. Excluir apaga definitivamente a
              empresa, usuários e todos os dados vinculados.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={adminActionBusy}
                onClick={() => setStatusModalOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/40"
              >
                <Power className="h-3.5 w-3.5" />
                <span>{companyStatus === 'ativo' ? 'Desativar empresa' : 'Reativar empresa'}</span>
              </button>

              <button
                type="button"
                disabled={adminActionBusy}
                onClick={() => {
                  setDeleteConfirmName('');
                  setDeleteModalOpen(true);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-700 px-3 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50 dark:bg-rose-600 dark:hover:bg-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Excluir empresa</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal confirmar desativação/reativação */}
      <Modal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title={companyStatus === 'ativo' ? 'Desativar empresa?' : 'Reativar empresa?'}
        subtitle={companySettings.name}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setStatusModalOpen(false)}
              className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={adminActionBusy}
              onClick={handleToggleCompanyStatus}
              className="h-9 rounded-lg bg-amber-600 px-4 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {companyStatus === 'ativo' ? 'Confirmar desativação' : 'Confirmar reativação'}
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {companyStatus === 'ativo'
            ? 'Os usuários desta empresa serão desconectados imediatamente e não conseguirão entrar até que ela seja reativada. Os dados serão mantidos.'
            : 'Os usuários desta empresa poderão voltar a fazer login normalmente nos módulos habilitados.'}
        </p>
      </Modal>

      {/* Modal confirmar exclusão definitiva */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Excluir empresa permanentemente"
        subtitle="Esta ação é irreversível e remove todos os dados da empresa."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleDeleteCompany} className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Para confirmar a exclusão de <strong>{companySettings.name}</strong> (incluindo
            usuários, clientes, produtos, vendas, estoque e financeiro), digite o nome exato da
            empresa abaixo:
          </p>
          <input
            type="text"
            required
            value={deleteConfirmName}
            onChange={(e) => setDeleteConfirmName(e.target.value)}
            placeholder={companySettings.name}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                adminActionBusy ||
                deleteConfirmName.trim().toLowerCase() !== companySettings.name.trim().toLowerCase()
              }
              className="h-9 rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
            >
              Excluir definitivamente
            </button>
          </div>
        </form>
      </Modal>

      <PrivacyNoticeModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}

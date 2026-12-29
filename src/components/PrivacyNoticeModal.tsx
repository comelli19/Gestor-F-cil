import { Lock, ShieldCheck } from 'lucide-react';
import { Modal } from './Modal';

export function PrivacyNoticeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Política de Privacidade e Adequação à LGPD"
      subtitle="Lei nº 13.709/2018 — Transparência, segurança e direitos dos titulares"
      maxWidthClass="max-w-2xl"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-9 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
        >
          Entendi
        </button>
      }
    >
      <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
        <div className="flex items-start gap-3 rounded-lg border border-teal-200 bg-teal-50/70 p-3.5 text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/30 dark:text-teal-200">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400" />
          <p className="text-xs leading-relaxed">
            O <strong>Gestor Fácil</strong> aplica princípios de <strong>minimização</strong>,{' '}
            <strong>isolamento por empresa</strong> e <strong>segurança desde a concepção</strong>{' '}
            para proteger os dados pessoais de clientes, usuários e operações comerciais.
          </p>
        </div>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            1. Dados coletados e finalidade (Art. 6º, I e III)
          </h4>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Coletamos apenas os dados necessários para operação comercial, atendimento, emissão de
            orçamentos, ordens de serviço, vendas e controle financeiro. O CPF/CNPJ do cliente é
            opcional e pode ser deixado em branco quando não exigido pela transação.
          </p>
        </section>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            2. Segurança e proteção de acesso (Art. 46)
          </h4>
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
            <li>Senhas armazenadas exclusivamente com hash forte (<code>scrypt</code> + salt aleatório).</li>
            <li>Sessões em cookie protegido (<code>HttpOnly</code>, <code>SameSite=Strict</code> e proteção CSRF).</li>
            <li>Banco de dados PostgreSQL com Row Level Security (RLS) e acesso restrito ao backend.</li>
            <li>Isolamento estrito entre empresas clientes e mascaramento de CPF/CNPJ nas listagens.</li>
            <li>Registro de auditoria para ações administrativas e solicitações LGPD.</li>
          </ul>
        </section>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            3. Direitos do titular (Art. 18)
          </h4>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Na ficha de cada cliente (módulo <strong>Clientes</strong>), a empresa pode executar:
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
            <li><strong>Exportar dados (portabilidade e acesso):</strong> gera arquivo JSON com os dados cadastrais e histórico vinculado ao titular.</li>
            <li><strong>Anonimizar dados (eliminação segura):</strong> remove nome, documento, contato, endereço e observações pessoais, preservando apenas o vínculo contábil/fiscal exigido por lei (Art. 16, I).</li>
          </ul>
        </section>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
          <Lock className="h-4 w-4 shrink-0 text-slate-500" />
          <span>
            Recomenda-se que cada empresa cliente informe seus próprios canais de contato do
            encarregado (DPO) ou responsável pelo tratamento nos termos enviados aos seus clientes.
          </span>
        </div>
      </div>
    </Modal>
  );
}

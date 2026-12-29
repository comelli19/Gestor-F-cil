import { Lock, Mail, ShieldCheck } from 'lucide-react';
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
      title="Política de Privacidade, Termos de Uso e LGPD"
      subtitle="Lei nº 13.709/2018 (LGPD) · Transparência, segurança e papéis de tratamento"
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
            para proteger dados pessoais e registros operacionais.
          </p>
        </div>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            1. Papéis na LGPD — Controlador × Operador (Art. 5º e Art. 39)
          </h4>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Cada empresa cliente cadastrada atua como <strong>Controladora</strong> dos dados dos
            seus próprios clientes, fornecedores e colaboradores. A plataforma{' '}
            <strong>Gestor Fácil</strong> atua como <strong>Operadora</strong> da infraestrutura
            tecnológica, processando os dados estritamente conforme as instruções e operações
            realizadas pela empresa contratante.
          </p>
        </section>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            2. Dados coletados, finalidade e cookies (Art. 6º, I e III)
          </h4>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Coletamos apenas os dados necessários para autenticação, emissão de propostas, ordens
            de serviço, vendas, estoque e gestão financeira. O CPF/CNPJ do cliente final é opcional.
            Utilizamos exclusivamente <strong>1 cookie estritamente necessário</strong> de sessão
            autenticada (<code>gestor_facil_session</code>, <code>HttpOnly; SameSite=Strict</code>),
            sem cookies publicitários ou rastreadores de terceiros.
          </p>
        </section>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            3. Segurança, retenção e proteção de acesso (Art. 15, 16 e 46)
          </h4>
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
            <li>Senhas armazenadas exclusivamente com hash criptográfico (<code>scrypt</code> + salt aleatório) e bloqueio após 3 tentativas inválidas persistido em banco.</li>
            <li>Cabeçalhos de proteção ativos (<code>CSP</code>, <code>X-Frame-Options</code>, <code>nosniff</code> e <code>HSTS</code> em produção) + proteção CSRF.</li>
            <li>Banco PostgreSQL com TLS verificado, Row Level Security (RLS) e isolamento por <code>company_id</code>.</li>
            <li>Sessões expiradas e registros temporários de tentativas de login são expurgados automaticamente; registros contábeis/fiscais respeitam o prazo legal aplicável (Art. 16, I).</li>
          </ul>
        </section>

        <section className="space-y-1">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            4. Direitos do titular (Art. 18) e Termos de Uso
          </h4>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Na ficha de cada cliente (módulo <strong>Clientes</strong>), a empresa dispõe de{' '}
            <strong>Exportar dados (JSON)</strong> (acesso e portabilidade) e{' '}
            <strong>Anonimizar (LGPD)</strong> (eliminação irreversível de dados identificáveis,
            preservando o histórico fiscal). É vedado utilizar a plataforma para atividades ilícitas,
            compartilhar credenciais de acesso ou inserir dados sensíveis desnecessários nos campos
            livres de observação.
          </p>
        </section>

        <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
            <span>
              <strong>Canal de Privacidade / Encarregado (Art. 41):</strong> solicitações de
              titulares e dúvidas sobre proteção de dados podem ser encaminhadas à administração da
              plataforma ou ao responsável da empresa contratante.
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] font-medium text-teal-700 dark:text-teal-400">
            <Mail className="h-3.5 w-3.5" />
            privacidade@gestorfacil.app
          </span>
        </div>
      </div>
    </Modal>
  );
}

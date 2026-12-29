import { formatCep, formatCurrency, formatDate, formatDocument, formatPhone } from '../lib/formatters';
import { CompanySettings, Customer, Quote } from '../types/gestor';

const QUOTE_STATUS_LABEL: Record<Quote['status'], string> = {
  rascunho: 'Rascunho',
  enviado: 'Enviado',
  aguardando_aprovacao: 'Aguardando aprovação',
  aprovado: 'Aprovado',
  recusado: 'Recusado',
  expirado: 'Expirado',
  cancelado: 'Cancelado',
};

export function QuotePrintDocument({
  quote,
  company,
  customer,
}: {
  quote: Quote;
  company: CompanySettings;
  customer?: Customer;
}) {
  return (
    <article className="print-quote-sheet mx-auto bg-white p-6 text-slate-900 sm:p-8">
      {/* Cabeçalho da empresa e documento */}
      <header className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-5 sm:flex-row sm:items-start">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {company.name || 'Empresa'}
          </h1>
          {company.legal_name && company.legal_name !== company.name && (
            <p className="text-xs font-medium text-slate-600">{company.legal_name}</p>
          )}
          <div className="pt-1 text-xs leading-relaxed text-slate-600">
            {company.document && <p>CNPJ/CPF: {formatDocument(company.document)}</p>}
            {(company.address || company.city) && (
              <p>
                {[company.address, company.city && company.state ? `${company.city}/${company.state}` : company.city]
                  .filter(Boolean)
                  .join(' — ')}
              </p>
            )}
            {(company.phone || company.email) && (
              <p>
                {[company.phone ? formatPhone(company.phone) : '', company.email]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-left sm:min-w-[220px] sm:text-right">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Proposta / Orçamento
          </p>
          <p className="mt-0.5 font-mono-tabular text-xl font-bold text-slate-900">
            {quote.document_number}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Revisão {quote.revision} · {QUOTE_STATUS_LABEL[quote.status]}
          </p>
          <div className="mt-2 border-t border-slate-200 pt-2 text-xs text-slate-600">
            <p>
              <strong>Emissão:</strong> {formatDate(quote.created_at)}
            </p>
            <p>
              <strong>Validade:</strong> {formatDate(quote.valid_until)}
            </p>
          </div>
        </div>
      </header>

      {/* Dados do cliente */}
      <section className="mt-5 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
        <h2 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Dados do Cliente
        </h2>
        {customer ? (
          <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs text-slate-700 sm:grid-cols-2">
            <p className="sm:col-span-2 text-sm font-semibold text-slate-900">{customer.name}</p>
            {customer.document && (
              <p>
                <strong>CPF/CNPJ:</strong>{' '}
                <span className="font-mono-tabular">{formatDocument(customer.document)}</span>
              </p>
            )}
            {(customer.phone || customer.whatsapp) && (
              <p>
                <strong>Telefone / WhatsApp:</strong>{' '}
                <span className="font-mono-tabular">
                  {formatPhone(customer.whatsapp || customer.phone)}
                </span>
              </p>
            )}
            {customer.email && (
              <p>
                <strong>E-mail:</strong> {customer.email}
              </p>
            )}
            {(customer.address || customer.city || customer.cep) && (
              <p className="sm:col-span-2">
                <strong>Endereço:</strong>{' '}
                {[
                  customer.address,
                  customer.city && customer.state ? `${customer.city}/${customer.state}` : customer.city,
                  customer.cep ? `CEP ${formatCep(customer.cep)}` : '',
                ]
                  .filter(Boolean)
                  .join(' — ')}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-1 text-xs text-slate-500">Cliente não informado.</p>
        )}
      </section>

      {/* Tabela de itens */}
      <section className="mt-6">
        <h2 className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Itens da Proposta
        </h2>
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-y border-slate-300 bg-slate-100 text-slate-700">
              <th scope="col" className="px-3 py-2 font-semibold">#</th>
              <th scope="col" className="px-3 py-2 font-semibold">Descrição</th>
              <th scope="col" className="px-3 py-2 font-semibold">Tipo</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">Qtd.</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">Valor unit.</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {quote.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="px-3 py-2.5 font-mono-tabular text-slate-500">{idx + 1}</td>
                <td className="px-3 py-2.5 font-medium text-slate-900">{item.description}</td>
                <td className="px-3 py-2.5 text-slate-600">
                  {item.item_type === 'produto' ? 'Produto' : 'Serviço'}
                </td>
                <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                  {item.quantity}
                </td>
                <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                  {formatCurrency(item.unit_price)}
                </td>
                <td className="px-3 py-2.5 text-right font-mono-tabular font-semibold text-slate-900">
                  {formatCurrency(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Totais */}
      <section className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-end">
        <div className="max-w-md space-y-2 text-xs text-slate-700">
          <div>
            <p className="font-semibold text-slate-900">Condições de pagamento</p>
            <p className="mt-0.5 text-slate-600">{quote.payment_terms || 'A combinar'}</p>
          </div>
          {quote.notes && (
            <div>
              <p className="font-semibold text-slate-900">Observações</p>
              <p className="mt-0.5 whitespace-pre-line text-slate-600">{quote.notes}</p>
            </div>
          )}
        </div>

        <div className="min-w-[230px] space-y-1.5 rounded-lg border border-slate-300 bg-slate-50 p-3.5 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-mono-tabular">{formatCurrency(quote.subtotal)}</span>
          </div>
          {quote.discount > 0 && (
            <div className="flex justify-between text-rose-700">
              <span>Desconto</span>
              <span className="font-mono-tabular">-{formatCurrency(quote.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-bold text-slate-900">
            <span>Total geral</span>
            <span className="font-mono-tabular">{formatCurrency(quote.total)}</span>
          </div>
        </div>
      </section>

      {/* Assinaturas e nota de validade */}
      <footer className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500">
        <div className="grid grid-cols-1 gap-8 pt-4 sm:grid-cols-2">
          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-medium text-slate-700">{company.name || 'Empresa'}</p>
            <p className="text-[11px] text-slate-500">Responsável comercial</p>
          </div>
          <div className="border-t border-slate-400 pt-2 text-center">
            <p className="font-medium text-slate-700">{customer?.name || 'Cliente'}</p>
            <p className="text-[11px] text-slate-500">De acordo / Aprovação</p>
          </div>
        </div>
        <p className="mt-6 text-center text-[11px] text-slate-500">
          Este orçamento é válido até <strong>{formatDate(quote.valid_until)}</strong> e não
          constitui reserva de estoque nem lançamento financeiro até sua aprovação/conversão.
        </p>
      </footer>
    </article>
  );
}

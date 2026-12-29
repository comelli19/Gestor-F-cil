import {
  Ban,
  CheckCircle2,
  Package,
  Pencil,
  Plus,
  Search,
  Settings2,
  Trash2,
  Wrench,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useGestor } from '../context/GestorContext';
import { calculateMargin, formatCurrency } from '../lib/formatters';
import { Product, RecordStatus, Service } from '../types/gestor';

const EMPTY_PRODUCT = {
  sku: '',
  barcode: '',
  name: '',
  description: '',
  category: 'Hardware',
  brand: '',
  unit: 'UN',
  cost_price: 0,
  sale_price: 0,
  min_stock: 5,
  tracks_stock: true,
  status: 'ativo' as RecordStatus,
};

const EMPTY_SERVICE = {
  code: '',
  name: '',
  description: '',
  category: 'Manutenção',
  default_price: 0,
  estimated_cost: 0,
  estimated_time: '2 horas',
  status: 'ativo' as RecordStatus,
};

export function ProdutosServicosPage() {
  const {
    authUser,
    products,
    productUnits,
    saveProductUnit,
    deleteProductUnit,
    services,
    saveProduct,
    toggleProductStatus,
    saveService,
    toggleServiceStatus,
    canAccessModule,
  } = useGestor();

  const isPlatformAdmin = Boolean(authUser?.is_platform_admin);
  const [unitsModalOpen, setUnitsModalOpen] = useState(false);
  const [editingUnitCode, setEditingUnitCode] = useState<string | null>(null);
  const [unitCode, setUnitCode] = useState('');
  const [unitLabel, setUnitLabel] = useState('');

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitCode.trim() || !unitLabel.trim()) return;
    const ok = await saveProductUnit(
      unitCode.trim().toUpperCase(),
      unitLabel.trim(),
      editingUnitCode ?? undefined
    );
    if (ok) {
      setEditingUnitCode(null);
      setUnitCode('');
      setUnitLabel('');
    }
  };

  const [activeTab, setActiveTab] = useState<'produtos' | 'servicos'>('produtos');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | RecordStatus>('todos');

  // Modais de Produto
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);

  // Modais de Serviço
  const [servModalOpen, setServModalOpen] = useState(false);
  const [editingServ, setEditingServ] = useState<Service | null>(null);
  const [servForm, setServForm] = useState(EMPTY_SERVICE);

  const hasServicesSegment = canAccessModule('ordens_servico') || canAccessModule('orcamentos');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'todos' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (statusFilter !== 'todos' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [services, search, statusFilter]);

  const liveMargin = useMemo(
    () => calculateMargin(prodForm.cost_price, prodForm.sale_price),
    [prodForm.cost_price, prodForm.sale_price]
  );

  const openNewProduct = () => {
    setEditingProd(null);
    setProdForm({
      ...EMPTY_PRODUCT,
      sku: `PRD-${String(products.length + 1).padStart(3, '0')}`,
    });
    setProdModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProd(prod);
    setProdForm({
      sku: prod.sku,
      barcode: prod.barcode,
      name: prod.name,
      description: prod.description,
      category: prod.category,
      brand: prod.brand,
      unit: prod.unit,
      cost_price: prod.cost_price,
      sale_price: prod.sale_price,
      min_stock: prod.min_stock,
      tracks_stock: prod.tracks_stock,
      status: prod.status,
    });
    setProdModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim() || !prodForm.sku.trim()) return;
    saveProduct(
      {
        ...prodForm,
        name: prodForm.name.trim(),
        sku: prodForm.sku.trim().toUpperCase(),
      },
      editingProd?.id
    );
    setProdModalOpen(false);
  };

  const openNewService = () => {
    setEditingServ(null);
    setServForm({
      ...EMPTY_SERVICE,
      code: `SRV-${String(services.length + 1).padStart(3, '0')}`,
    });
    setServModalOpen(true);
  };

  const openEditService = (serv: Service) => {
    setEditingServ(serv);
    setServForm({
      code: serv.code,
      name: serv.name,
      description: serv.description,
      category: serv.category,
      default_price: serv.default_price,
      estimated_cost: serv.estimated_cost,
      estimated_time: serv.estimated_time,
      status: serv.status,
    });
    setServModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!servForm.name.trim() || !servForm.code.trim()) return;
    saveService(
      {
        ...servForm,
        name: servForm.name.trim(),
        code: servForm.code.trim().toUpperCase(),
      },
      editingServ?.id
    );
    setServModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Barra superior com separação Produtos / Serviços */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('produtos')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'produtos'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Produtos ({products.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('servicos')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'servicos'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Serviços ({services.length})</span>
            </button>
          </div>

          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'produtos'
                  ? 'Buscar por código, barras ou nome...'
                  : 'Buscar serviço por código ou nome...'
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'ativo', label: 'Ativos' },
              { id: 'inativo', label: 'Inativos' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id as 'todos' | RecordStatus)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === item.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPlatformAdmin && activeTab === 'produtos' && (
            <button
              type="button"
              onClick={() => {
                setEditingUnitCode(null);
                setUnitCode('');
                setUnitLabel('');
                setUnitsModalOpen(true);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Settings2 className="h-4 w-4" />
              <span>Unidades ({productUnits.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={activeTab === 'produtos' ? openNewProduct : openNewService}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Plus className="h-4 w-4" />
            <span>{activeTab === 'produtos' ? 'Novo produto' : 'Novo serviço'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'servicos' && !hasServicesSegment && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
          O segmento de Serviços está desativado nas Configurações da empresa. Serviços cadastrados aqui nunca movimentam estoque.
        </div>
      )}

      {/* Tabela de Produtos */}
      {activeTab === 'produtos' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3">Código / Produto</th>
                  <th scope="col" className="px-5 py-3">Categoria · Marca</th>
                  <th scope="col" className="px-5 py-3 text-right">Custo</th>
                  <th scope="col" className="px-5 py-3 text-right">Preço de venda</th>
                  <th scope="col" className="px-5 py-3 text-right">Margem est.</th>
                  <th scope="col" className="px-5 py-3 text-right">Est. mínimo</th>
                  <th scope="col" className="px-5 py-3">Situação</th>
                  <th scope="col" className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProducts.map((prod) => {
                  const margin = calculateMargin(prod.cost_price, prod.sale_price);
                  return (
                    <tr
                      key={prod.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {prod.name}
                        </p>
                        <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          {prod.sku} · {prod.barcode || 'Sem código de barras'} · {prod.unit}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {prod.category} {prod.brand ? `· ${prod.brand}` : ''}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular text-slate-600 dark:text-slate-300">
                        {formatCurrency(prod.cost_price)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(prod.sale_price)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular">
                        <span
                          className={
                            margin >= 25
                              ? 'font-medium text-emerald-700 dark:text-emerald-400'
                              : margin > 0
                                ? 'font-medium text-amber-700 dark:text-amber-400'
                                : 'font-medium text-rose-600 dark:text-rose-400'
                          }
                        >
                          {margin.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                        {prod.tracks_stock ? `${prod.min_stock} ${prod.unit}` : 'Não controla'}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={prod.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(prod)}
                            title="Editar produto"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleProductStatus(prod.id)}
                            title={prod.status === 'ativo' ? 'Inativar' : 'Ativar'}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {prod.status === 'ativo' ? (
                              <Ban className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Tabela de Serviços */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            Tabela independente de serviços (M03) · Serviços nunca movimentam estoque.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3">Código / Serviço</th>
                  <th scope="col" className="px-5 py-3">Categoria</th>
                  <th scope="col" className="px-5 py-3">Tempo estimado</th>
                  <th scope="col" className="px-5 py-3 text-right">Custo estimado</th>
                  <th scope="col" className="px-5 py-3 text-right">Preço padrão</th>
                  <th scope="col" className="px-5 py-3">Situação</th>
                  <th scope="col" className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredServices.map((serv) => (
                  <tr
                    key={serv.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {serv.name}
                      </p>
                      <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                        {serv.code} · {serv.description}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {serv.category}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {serv.estimated_time}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular text-slate-600 dark:text-slate-300">
                      {formatCurrency(serv.estimated_cost)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(serv.default_price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={serv.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditService(serv)}
                          title="Editar serviço"
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleServiceStatus(serv.id)}
                          title={serv.status === 'ativo' ? 'Inativar' : 'Ativar'}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {serv.status === 'ativo' ? (
                            <Ban className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Produto */}
      <Modal
        open={prodModalOpen}
        onClose={() => setProdModalOpen(false)}
        title={editingProd ? 'Editar produto' : 'Novo produto'}
        subtitle="A margem estimada é calculada automaticamente a partir do custo e preço de venda."
        maxWidthClass="max-w-3xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setProdModalOpen(false)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="product-form"
              className="h-10 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {editingProd ? 'Salvar produto' : 'Cadastrar produto'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="produtosservicospage-fld-1" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Código interno (SKU) *
              </label>
              <input id="produtosservicospage-fld-1"
                type="text"
                required
                value={prodForm.sku}
                onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm uppercase dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-2" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Código de barras (EAN)
              </label>
              <input id="produtosservicospage-fld-2"
                type="text"
                value={prodForm.barcode}
                onChange={(e) => setProdForm({ ...prodForm, barcode: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="prod-unit-select" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Unidade
                </label>
                {isPlatformAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUnitCode(null);
                      setUnitCode('');
                      setUnitLabel('');
                      setUnitsModalOpen(true);
                    }}
                    className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                  >
                    Editar unidades
                  </button>
                )}
              </div>
              <select
                id="prod-unit-select"
                value={prodForm.unit}
                onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {productUnits.map((u) => (
                  <option key={u.code} value={u.code}>
                    {u.code} ({u.label})
                  </option>
                ))}
                {!productUnits.some((u) => u.code === prodForm.unit) && prodForm.unit && (
                  <option value={prodForm.unit}>{prodForm.unit}</option>
                )}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="produtosservicospage-fld-3" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nome do produto *
              </label>
              <input id="produtosservicospage-fld-3"
                type="text"
                required
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-4" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Categoria
              </label>
              <input id="produtosservicospage-fld-4"
                type="text"
                value={prodForm.category}
                onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-5" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Marca
              </label>
              <input id="produtosservicospage-fld-5"
                type="text"
                value={prodForm.brand}
                onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-6" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Situação
              </label>
              <select id="produtosservicospage-fld-6"
                value={prodForm.status}
                onChange={(e) =>
                  setProdForm({ ...prodForm, status: e.target.value as RecordStatus })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-7" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Custo de aquisição (R$)
              </label>
              <input id="produtosservicospage-fld-7"
                type="number"
                step="0.01"
                min="0"
                value={prodForm.cost_price}
                onChange={(e) =>
                  setProdForm({ ...prodForm, cost_price: Number(e.target.value) || 0 })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-8" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Preço de venda (R$) *
              </label>
              <input id="produtosservicospage-fld-8"
                type="number"
                step="0.01"
                min="0"
                required
                value={prodForm.sale_price}
                onChange={(e) =>
                  setProdForm({ ...prodForm, sale_price: Number(e.target.value) || 0 })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Margem estimada (calculada)
              </p>
              <p
                className={`mt-0.5 font-mono-tabular text-lg font-bold ${
                  liveMargin >= 25
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : liveMargin > 0
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {liveMargin.toFixed(1)}%
              </p>
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-9" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Controle de estoque
              </label>
              <select id="produtosservicospage-fld-9"
                value={prodForm.tracks_stock ? 'sim' : 'nao'}
                onChange={(e) =>
                  setProdForm({ ...prodForm, tracks_stock: e.target.value === 'sim' })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="sim">Sim (controlar saldo)</option>
                <option value="nao">Não</option>
              </select>
            </div>

            <div>
              <label htmlFor="produtosservicospage-fld-10" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Estoque mínimo
              </label>
              <input id="produtosservicospage-fld-10"
                type="number"
                min="0"
                disabled={!prodForm.tracks_stock}
                value={prodForm.min_stock}
                onChange={(e) =>
                  setProdForm({ ...prodForm, min_stock: Number(e.target.value) || 0 })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="produtosservicospage-fld-11" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Descrição
              </label>
              <textarea id="produtosservicospage-fld-11"
                rows={2}
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal Serviço */}
      <Modal
        open={servModalOpen}
        onClose={() => setServModalOpen(false)}
        title={editingServ ? 'Editar serviço' : 'Novo serviço'}
        subtitle="Serviços são cadastrados separadamente e não movimentam estoque."
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setServModalOpen(false)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="service-form"
              className="h-10 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {editingServ ? 'Salvar serviço' : 'Cadastrar serviço'}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSaveService} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="produtosservicospage-fld-12" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Código *
              </label>
              <input id="produtosservicospage-fld-12"
                type="text"
                required
                value={servForm.code}
                onChange={(e) => setServForm({ ...servForm, code: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm uppercase dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="produtosservicospage-fld-13" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Categoria
              </label>
              <input id="produtosservicospage-fld-13"
                type="text"
                value={servForm.category}
                onChange={(e) => setServForm({ ...servForm, category: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="produtosservicospage-fld-14" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nome do serviço *
              </label>
              <input id="produtosservicospage-fld-14"
                type="text"
                required
                value={servForm.name}
                onChange={(e) => setServForm({ ...servForm, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="produtosservicospage-fld-15" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Preço padrão (R$)
              </label>
              <input id="produtosservicospage-fld-15"
                type="number"
                step="0.01"
                min="0"
                value={servForm.default_price}
                onChange={(e) =>
                  setServForm({ ...servForm, default_price: Number(e.target.value) || 0 })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="produtosservicospage-fld-16" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Custo estimado (R$)
              </label>
              <input id="produtosservicospage-fld-16"
                type="number"
                step="0.01"
                min="0"
                value={servForm.estimated_cost}
                onChange={(e) =>
                  setServForm({ ...servForm, estimated_cost: Number(e.target.value) || 0 })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="produtosservicospage-fld-17" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tempo estimado
              </label>
              <input id="produtosservicospage-fld-17"
                type="text"
                value={servForm.estimated_time}
                onChange={(e) => setServForm({ ...servForm, estimated_time: e.target.value })}
                placeholder="Ex.: 2 horas"
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="produtosservicospage-fld-18" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Situação
              </label>
              <select id="produtosservicospage-fld-18"
                value={servForm.status}
                onChange={(e) =>
                  setServForm({ ...servForm, status: e.target.value as RecordStatus })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="produtosservicospage-fld-19" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Descrição
              </label>
              <textarea id="produtosservicospage-fld-19"
                rows={2}
                value={servForm.description}
                onChange={(e) => setServForm({ ...servForm, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal de Personalização de Unidades de Medida */}
      <Modal
        open={unitsModalOpen}
        onClose={() => setUnitsModalOpen(false)}
        title="Personalizar unidades de medida"
        subtitle="Adicione, edite ou remova unidades (ex.: KG, LT, FATIA, CENTO) conforme seus produtos."
        maxWidthClass="max-w-lg"
        footer={
          <button
            type="button"
            onClick={() => setUnitsModalOpen(false)}
            className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Concluir
          </button>
        }
      >
        <div className="space-y-4">
          <form
            onSubmit={handleSaveUnit}
            className="grid grid-cols-1 gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/50"
          >
            <div className="sm:col-span-3">
              <label htmlFor="unit-code-input" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Sigla *
              </label>
              <input
                id="unit-code-input"
                type="text"
                required
                maxLength={8}
                value={unitCode}
                onChange={(e) => setUnitCode(e.target.value.toUpperCase())}
                placeholder="FATIA"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono-tabular text-xs uppercase dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="sm:col-span-6">
              <label htmlFor="unit-label-input" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Descrição *
              </label>
              <input
                id="unit-label-input"
                type="text"
                required
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder="Ex.: Fatia, Litro, Cento..."
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="flex items-end gap-1.5 sm:col-span-3">
              <button
                type="submit"
                className="h-9 flex-1 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
              >
                {editingUnitCode ? 'Salvar' : 'Adicionar'}
              </button>
              {editingUnitCode && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingUnitCode(null);
                    setUnitCode('');
                    setUnitLabel('');
                  }}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  ×
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {productUnits.map((u) => (
              <div key={u.code} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div>
                  <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-100">
                    {u.code}
                  </span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                    {u.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUnitCode(u.code);
                      setUnitCode(u.code);
                      setUnitLabel(u.label);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Editar</span>
                  </button>
                  {productUnits.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteProductUnit(u.code)}
                      aria-label={`Remover unidade ${u.code}`}
                      className="inline-flex h-8 items-center justify-center rounded-md border border-rose-200 px-2 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

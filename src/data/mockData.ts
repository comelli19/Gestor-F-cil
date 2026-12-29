import type {
  CompanySettings,
  PaymentMethod,
  ProductUnitOption,
  StockMovementTypeOption,
  Warehouse,
} from '../types/gestor';

// Valores de inicialização da interface. Nenhum cliente, produto, venda ou dado fictício é criado.
export const COMPANY_ID = '';

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  id: '',
  name: '',
  legal_name: '',
  document: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  currency: 'BRL',
  timezone: 'America/Sao_Paulo',
  allow_negative_stock: false,
  segment_features: [],
  enabled_modules: [],
  plan: 'Gratuito',
};

export const INITIAL_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'pm-pix', name: 'Pix', type: 'pix', active: true },
  { id: 'pm-dinheiro', name: 'Dinheiro', type: 'dinheiro', active: true },
  { id: 'pm-credito', name: 'Cartão de Crédito', type: 'cartao_credito', active: true },
];

export const INITIAL_WAREHOUSES: Warehouse[] = [];

export const DEFAULT_STOCK_MOVEMENT_TYPES: StockMovementTypeOption[] = [
  { id: 'entrada_compra', label: 'Entrada por compra', direction: 'entrada', requires_reason: false },
  { id: 'saida_manual', label: 'Saída manual', direction: 'saida', requires_reason: false },
  { id: 'ajuste_inventario', label: 'Ajuste de inventário (+/-)', direction: 'ajuste', requires_reason: true },
  { id: 'devolucao_cliente', label: 'Devolução de cliente', direction: 'entrada', requires_reason: false },
  { id: 'transferencia', label: 'Transferência entre locais', direction: 'transferencia', requires_reason: false },
];

export const DEFAULT_PRODUCT_UNITS: ProductUnitOption[] = [
  { code: 'UN', label: 'Unidade' },
  { code: 'CX', label: 'Caixa' },
  { code: 'PCT', label: 'Pacote' },
  { code: 'MT', label: 'Metro' },
  { code: 'KG', label: 'Quilo' },
];

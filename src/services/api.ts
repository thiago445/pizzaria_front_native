import axios from 'axios';
import { Double } from 'react-native/Libraries/Types/CodegenTypes';

// Configuração da API
const API_BASE_URL = 'https://pizzaria-f5amd0fwdhd3g2fq.canadacentral-01.azurewebsites.net';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Variável para armazenar o token JWT
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (authToken) {
    api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// =================================================================
// INTERFACES
// =================================================================

// 1. Autenticação
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

// 2. Produtos
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  type:string
}

// 3. Pedidos
export interface ItemRequest {
  productId: string;
  quantity: number;
}

export interface OrderRequest {
  street: string;
  numberHouse: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  paymentMethod: string; // OK
  items: ItemRequest[];
}


export interface OrderResponse {
  id: string;
  total: number;
}

export interface OrderListItem {
  id: string;
  buyerName: string;
  totalValue: number;
}

export interface ItemDetail {
  productId: string;
  name: string;
  unitPrice:Double;
  quantity: number;
  subTotal:number;

}

export interface OrderDetail {
  id: string;
  buyerName: string;
  buyerEmail: string;
  paymentMethod: string;
  total: number;
  items: ItemDetail[];
}

// =================================================================
// FUNÇÕES DA API (BACKEND REAL)
// =================================================================

// 1. Autenticação
export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  try {
    const response = await api.post<LoginResponse>('/login', data);
    setAuthToken(response.data.accessToken);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao fazer login');
  }
};

export const register = async (data: RegisterRequest): Promise<void> => {
  try {
    await api.post('/user', data);
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao registrar usuário');
  }
};

// 2. Produtos
export const getProducts = async (): Promise<Product[]> => {
  try {
    const response = await api.get<Product[]>('/api/products');
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar produtos');
  }
};

// 3. Pedidos
export const createOrder = async (data: OrderRequest): Promise<OrderResponse> => {
  try {
    const response = await api.post<OrderResponse>('/orders', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao criar pedido');
  }
};

export const getOrders = async (): Promise<OrderListItem[]> => {
  try {
    const response = await api.get<OrderListItem[]>('/orders');
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar pedidos');
  }
};

export const getOrderDetails = async (orderId: string): Promise<OrderDetail> => {
  try {
    const response = await api.get<OrderDetail>(`/orders/${orderId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erro ao buscar detalhes do pedido');
  }
};

// Interceptor para tratamento global de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      setAuthToken(null);
      // Para React Native, você pode redirecionar de outra forma
      // window.location.href não funciona no RN
    }
    return Promise.reject(error);
  }
);

export default api;
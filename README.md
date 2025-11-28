# 🍕 Pizzaria Mobile - Frontend (React Native + Expo)

Este projeto é o frontend móvel para a API de gerenciamento de pedidos de pizzaria, desenvolvido em React Native com Expo e TypeScript.

## 🚀 Estrutura do Projeto

O projeto segue uma estrutura modular, focada na separação de responsabilidades:

```
pizzaria-mobile-frontend/
├── App.tsx               # Ponto de entrada que carrega o AppNavigator
├── app.json              # Configurações do Expo
├── package.json          # Dependências e scripts
└── src/
    ├── components/       # Componentes reutilizáveis (vazio, mas pronto para uso)
    ├── navigation/
    │   └── AppNavigator.tsx  # Configuração da navegação por Stack
    ├── screens/          # Telas principais da aplicação
    │   ├── LoginScreen.tsx
    │   ├── RegisterScreen.tsx
    │   ├── ProductsScreen.tsx
    │   ├── OrdersScreen.tsx
    │   ├── OrderDetailsScreen.tsx
    │   └── CreateOrderScreen.tsx
    └── services/
        └── api.ts        # Camada de serviço para comunicação com o Backend
```

## ✨ Funcionalidades e Design

O frontend foi refatorado para um design moderno e atraente, com as seguintes funcionalidades:

*   **Autenticação:** Login e Cadastro de novo usuário.
*   **Menu:** Listagem de produtos (pizzas, bebidas, etc.).
*   **Pedidos:** Visualização da lista de pedidos e detalhes de um pedido específico.
*   **Criação de Pedido:** Fluxo simplificado para informar endereço e finalizar a compra.

## ⚙️ Configuração e Execução

### Pré-requisitos

*   Node.js (versão LTS)
*   npm (ou yarn)
*   Expo Go App (para testes em dispositivo físico) ou Emulador/Simulador (Android/iOS)

### Passos

1.  **Instalar Dependências:**
    ```bash
    npm install
    ```

2.  **Configurar a URL da API (Crucial):**
    Abra o arquivo `src/services/api.ts` e altere a variável `API_BASE_URL` para o endereço real do seu backend.

    ```typescript
    // src/services/api.ts
    const API_BASE_URL = 'http://SEU_IP_AQUI:8080/api'; 
    ```
    *Se você estiver rodando o backend localmente, use o IP da sua máquina na rede local (ex: `192.168.x.x`).*

3.  **Iniciar o Projeto:**
    ```bash
    npx expo start
    ```
    Escaneie o código QR com o aplicativo Expo Go ou escolha a opção para rodar no emulador/navegador.

## 🔗 Integração com o Backend (API)

A comunicação com o backend é centralizada no arquivo `src/services/api.ts`, que utiliza a biblioteca **Axios**.

### ⚠️ Modo Mockado (Atual)

Devido à expiração do serviço Azure, o arquivo `api.ts` está configurado para usar **dados mockados** para todas as requisições, permitindo que você teste o fluxo de navegação e o design.

*   **Login de Teste:** `user@email.com` / `123`
*   **Cadastro de Teste:** Qualquer dado preenchido resultará em sucesso (simulado).

### Endpoints Mapeados

O frontend interage com o backend através dos seguintes endpoints (prefixo `/api` omitido, exceto onde necessário):

| Funcionalidade | Método | Endpoint | Descrição |
| :--- | :--- | :--- | :--- |
| **Login** | `POST` | `/auth/login` | Autentica o usuário e retorna o JWT. |
| **Cadastro** | `POST` | `/auth/register` | Cria um novo usuário (Assumido). |
| **Listar Produtos** | `GET` | `/products` | Retorna o menu de produtos. |
| **Listar Pedidos** | `GET` | `/orders` | Retorna a lista de pedidos do usuário logado. |
| **Detalhes do Pedido** | `GET` | `/orders/{orderId}` | Retorna os detalhes de um pedido específico. |
| **Criar Pedido** | `POST` | `/orders` | Envia um novo pedido. |

## 📐 Modelo de Dados Lógico (MDL)

Baseado nas requisições e respostas do seu backend, o frontend espera os seguintes modelos de dados:

### 1. Autenticação

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `email` | `string` | E-mail do usuário. |
| `password` | `string` | Senha do usuário. |
| **Resposta:** `accessToken` | `string` | Token JWT para autenticação. |
| **Resposta:** `expiresIn` | `number` | Tempo de expiração do token em segundos. |

### 2. Produto (`Product`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `string` (UUID) | Identificador único do produto. |
| `name` | `string` | Nome do produto (ex: "Pizza Calabresa"). |
| `unitPrice` | `number` | Preço unitário. |
| `description` | `string` | Descrição do produto. |
| `imageUrl` | `string` | URL da imagem do produto (para o frontend). |

### 3. Criação de Pedido (`OrderRequest`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `street` | `string` | Rua de entrega. |
| `numberHouse` | `string` | Número da casa. |
| `complement` | `string` | Complemento (opcional). |
| `neighborhood` | `string` | Bairro. |
| `city` | `string` | Cidade. |
| `state` | `string` | Estado (ex: MG). |
| `paymentMethod` | `string` | Método de pagamento (ex: PIX). |
| `items` | `ItemRequest[]` | Lista de itens do pedido. |
| **ItemRequest:** `productId` | `string` (UUID) | ID do produto. |
| **ItemRequest:** `quantity` | `number` | Quantidade. |

### 4. Detalhes do Pedido (`OrderDetail`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `string` (UUID) | ID do pedido. |
| `buyerName` | `string` | Nome do comprador. |
| `buyerEmail` | `string` | E-mail do comprador. |
| `paymentMethod` | `string` | Método de pagamento. |
| `total` | `number` | Valor total do pedido. |
| `items` | `ItemDetail[]` | Lista detalhada de itens. |
| **ItemDetail:** `name` | `string` | Nome do produto. |
| **ItemDetail:** `unitPrice` | `number` | Preço unitário. |
| **ItemDetail:** `subTotal` | `number` | Subtotal do item. |

## 📝 Como o Frontend Lida com a API

O arquivo `src/services/api.ts` usa o **Axios** para criar uma instância HTTP.

1.  **Autenticação (JWT):**
    *   A função `login` recebe o token JWT na resposta.
    *   A função `setAuthToken` armazena esse token e o adiciona automaticamente ao cabeçalho `Authorization: Bearer <token>` de **todas** as requisições subsequentes através do `api.defaults.headers.common`.

2.  **Estrutura de Chamada:**
    *   Cada funcionalidade (ex: `getProducts`, `createOrder`) tem sua própria função assíncrona que encapsula a chamada `api.get` ou `api.post`, tornando o código das telas mais limpo e focado na interface.

## 🌐 Como o Repositório foi Analisado

A análise do seu backend foi feita navegando no seu repositório do GitHub (`https://github.com/thiago445/pizzaria-mobile/`) para extrair informações do:

*   **`README.md`:** Para os endpoints de `/auth/login`, `/orders` (GET, POST, GET/{id}).
*   **Estrutura de Pastas:** Para identificar a existência de um `ProductController.java` e `userController.java`.
*   **`ProductController.java`:** Para confirmar o endpoint de listagem de produtos (`GET /products`).

O **DER/MER** do banco de dados não pôde ser gerado, pois exigiria acesso aos arquivos de entidade (JPA/Hibernate) do seu backend, que não foram lidos. O **MDL** acima serve como o contrato de dados entre o frontend e o backend.

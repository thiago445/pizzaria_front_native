# Modelo de Dados Lógico (MDL) e Diagrama Conceitual

Este modelo é uma representação lógica do domínio da aplicação, inferido a partir dos endpoints da API e dos dados de requisição/resposta utilizados pelo frontend. Ele serve como o **Modelo Entidade-Relacionamento (MER) Conceitual** para a aplicação.

## 1. Diagrama de Entidade-Relacionamento (DER) Conceitual

```mermaid
erDiagram
    USER ||--o{ ORDER : has
    ORDER ||--o{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : references

    USER {
        UUID id PK
        string name
        string email UK
        string phone
        string password
    }

    PRODUCT {
        UUID id PK
        string name
        decimal unitPrice
        string description
        string imageUrl
    }

    ORDER {
        UUID id PK
        UUID userId FK
        string street
        string numberHouse
        string complement
        string neighborhood
        string city
        string state
        string paymentMethod
        decimal total
    }

    ORDER_ITEM {
        UUID id PK
        UUID orderId FK
        UUID productId FK
        string name
        decimal unitPrice
        integer quantity
        decimal subTotal
    }
```

## 2. Descrição das Entidades

### USER (Usuário)
Representa o cliente da pizzaria.
| Atributo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `UUID` | Chave primária. |
| `name` | `string` | Nome completo. |
| `email` | `string` | E-mail (Chave única para login). |
| `phone` | `string` | Telefone. |
| `password` | `string` | Senha (armazenada de forma segura/hash). |

### PRODUCT (Produto)
Representa os itens do menu (pizzas, bebidas, etc.).
| Atributo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `UUID` | Chave primária. |
| `name` | `string` | Nome do produto. |
| `unitPrice` | `decimal` | Preço unitário. |
| `description` | `string` | Descrição detalhada. |
| `imageUrl` | `string` | URL da imagem (para o frontend). |

### ORDER (Pedido)
Representa um pedido feito por um usuário.
| Atributo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `UUID` | Chave primária. |
| `userId` | `UUID` | Chave estrangeira para o `USER` que fez o pedido. |
| `street`, `numberHouse`, etc. | `string` | Dados de endereço para entrega. |
| `paymentMethod` | `string` | Método de pagamento escolhido. |
| `total` | `decimal` | Valor total do pedido. |

### ORDER_ITEM (Item do Pedido)
Representa um item específico dentro de um pedido.
| Atributo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `UUID` | Chave primária. |
| `orderId` | `UUID` | Chave estrangeira para o `ORDER` ao qual pertence. |
| `productId` | `UUID` | Chave estrangeira para o `PRODUCT` referenciado. |
| `name`, `unitPrice` | `string`, `decimal` | Cópia dos dados do produto no momento do pedido (para histórico). |
| `quantity` | `integer` | Quantidade pedida. |
| `subTotal` | `decimal` | Subtotal do item (`unitPrice * quantity`). |

## 3. Relacionamentos

*   **USER** (1) para **ORDER** (N): Um usuário pode fazer vários pedidos.
*   **ORDER** (1) para **ORDER_ITEM** (N): Um pedido é composto por um ou mais itens.
*   **PRODUCT** (1) para **ORDER_ITEM** (N): Um produto pode ser referenciado em vários itens de pedidos diferentes.

Este modelo é o que o frontend utiliza para estruturar os dados e interagir com a API. Para o DER/MER exato do seu banco de dados, você precisará consultar os arquivos de entidade (JPA) ou o script SQL do seu backend.

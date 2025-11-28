import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ScrollView, 
  FlatList,
  Animated,
  ImageBackground,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { getOrderDetails, OrderDetail, ItemDetail } from '../services/api';
import { FontAwesome } from '@expo/vector-icons';

type OrderDetailsScreenProps = StackScreenProps<RootStackParamList, 'OrderDetails'>;

const { width } = Dimensions.get('window');

const OrderDetailsScreen: React.FC<OrderDetailsScreenProps> = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const data = await getOrderDetails(orderId);
        setOrderDetail(data);
        
        // Iniciar animações após carregar os dados
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          })
        ]).start();
      } catch (error) {
        console.error(`Erro ao buscar detalhes do pedido ${orderId}:`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const getOrderStatus = () => {
    const statuses = ['Preparando', 'Em entrega', 'Entregue', 'Concluído'];
    return statuses[parseInt(orderId.charAt(orderId.length - 1)) % statuses.length];
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'Preparando': '#FF9500',
      'Em entrega': '#007AFF',
      'Entregue': '#4CD964',
      'Concluído': '#8E8E93'
    };
    return colors[status as keyof typeof colors] || '#8E8E93';
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      'Preparando': 'clock-o',
      'Em entrega': 'motorcycle',
      'Entregue': 'check-circle',
      'Concluído': 'flag-checkered'
    };
    return icons[status as keyof typeof icons] || 'question-circle';
  };

  const formatOrderDate = () => {
    const dates = [
      'Hoje, 14:30',
      'Hoje, 12:15',
      'Ontem, 19:45',
      '22/12, 20:30',
      '21/12, 18:15'
    ];
    return dates[parseInt(orderId.charAt(orderId.length - 1)) % dates.length];
  };

  const getPaymentIcon = (method: string) => {
    const icons: { [key: string]: string } = {
      'PIX': 'qrcode',
      'CREDIT_CARD': 'credit-card',
      'DEBIT_CARD': 'credit-card-alt',
      'CASH': 'money',
      'DINHEIRO': 'money'
    };
    return icons[method.toUpperCase()] || 'credit-card';
  };

  const renderItemDetail = ({ item, index }: { item: ItemDetail; index: number }) => (
    <Animated.View 
      style={[
        styles.itemRow,
        {
          opacity: fadeAnim,
          transform: [
            { translateX: slideAnim },
            { scale: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.9, 1]
            })}
          ]
        }
      ]}
    >
      <View style={styles.itemLeft}>
        <View style={styles.quantityBadge}>
          <Text style={styles.quantityText}>{item.quantity}x</Text>
        </View>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemUnitPrice}>R$ {item.unitPrice.toFixed(2)} cada</Text>
        </View>
      </View>
      <Text style={styles.itemSubTotal}>R$ {item.subTotal.toFixed(2)}</Text>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Animated.View style={[styles.loadingContent, { opacity: fadeAnim }]}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Carregando detalhes do pedido...</Text>
        </Animated.View>
      </View>
    );
  }

  if (!orderDetail) {
    return (
      <View style={styles.errorContainer}>
        <FontAwesome name="exclamation-triangle" size={60} color="#FF6B35" />
        <Text style={styles.errorTitle}>Pedido não encontrado</Text>
        <Text style={styles.errorText}>
          O pedido solicitado não foi encontrado.{'\n'}
          Verifique o número do pedido e tente novamente.
        </Text>
        <TouchableOpacity 
          style={styles.errorButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.errorButtonText}>Voltar aos Pedidos</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const status = getOrderStatus();
  const statusColor = getStatusColor(status);
  const statusIcon = getStatusIcon(status);

  return (
    <View style={styles.mainContainer}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1555244162-803834f70033?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' }}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay} />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <FontAwesome name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Detalhes do Pedido</Text>
            <Text style={styles.headerSubtitle}>Acompanhe seu pedido</Text>
          </View>
          
          <View style={styles.headerPlaceholder} />
        </View>

        <ScrollView 
          style={styles.container}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Card do Pedido */}
          <Animated.View 
            style={[
              styles.orderCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.orderHeader}>
              <View style={styles.orderNumberContainer}>
                <FontAwesome name="hashtag" size={16} color="#FF6B35" />
                <Text style={styles.orderNumber}>
                  #{orderDetail.id.substring(0, 8).toUpperCase()}
                </Text>
              </View>
              <View style={[styles.statusContainer, { backgroundColor: `${statusColor}15` }]}>
                <FontAwesome name={statusIcon} size={14} color={statusColor} />
                <Text style={[styles.statusText, { color: statusColor }]}>
                  {status}
                </Text>
              </View>
            </View>

            <View style={styles.orderMeta}>
              <View style={styles.metaItem}>
                <FontAwesome name="calendar" size={12} color="#666" />
                <Text style={styles.metaText}>{formatOrderDate()}</Text>
              </View>
              <View style={styles.metaItem}>
                <FontAwesome name="clock-o" size={12} color="#666" />
                <Text style={styles.metaText}>~30-40 min</Text>
              </View>
            </View>
          </Animated.View>

          {/* Informações do Cliente */}
          <Animated.View 
            style={[
              styles.card,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.cardHeader}>
              <FontAwesome name="user" size={18} color="#FF6B35" />
              <Text style={styles.cardTitle}>Informações do Cliente</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nome:</Text>
                <Text style={styles.infoValue}>{orderDetail.buyerName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>{orderDetail.buyerEmail}</Text>
              </View>
            </View>
          </Animated.View>

          {/* Método de Pagamento */}
          <Animated.View 
            style={[
              styles.card,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.cardHeader}>
              <FontAwesome name={getPaymentIcon(orderDetail.paymentMethod)} size={18} color="#FF6B35" />
              <Text style={styles.cardTitle}>Pagamento</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Método:</Text>
                <Text style={styles.infoValue}>{orderDetail.paymentMethod}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Status:</Text>
                <Text style={[styles.infoValue, { color: '#4CD964' }]}>Confirmado</Text>
              </View>
            </View>
          </Animated.View>

          {/* Itens do Pedido */}
          <Animated.View 
            style={[
              styles.card,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.cardHeader}>
              <FontAwesome name="list-alt" size={18} color="#FF6B35" />
              <Text style={styles.cardTitle}>Itens do Pedido</Text>
            </View>
            <FlatList
              data={orderDetail.items}
              keyExtractor={(item) => item.productId}
              renderItem={renderItemDetail}
              scrollEnabled={false}
              contentContainerStyle={styles.itemsList}
            />
          </Animated.View>

          {/* Total */}
          <Animated.View 
            style={[
              styles.totalContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalValue}>
                R$ {(orderDetail.total * 0.9).toFixed(2)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Taxa de entrega:</Text>
              <Text style={styles.totalValue}>R$ {(orderDetail.total * 0.1).toFixed(2)}</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelMain}>Total:</Text>
              <Text style={styles.totalValueMain}>R$ {orderDetail.total.toFixed(2)}</Text>
            </View>
          </Animated.View>

          {/* Ações */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.supportButton}>
              <FontAwesome name="whatsapp" size={18} color="#FFFFFF" />
              <Text style={styles.supportButtonText}>Falar com Suporte</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#F8F9FA',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  errorButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 15,
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  errorButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFD700',
    textAlign: 'center',
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  headerPlaceholder: {
    width: 40,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 6,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  orderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  cardContent: {
    // Estilo para conteúdo do card
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  itemsList: {
    padding: 0,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  quantityBadge: {
    backgroundColor: '#FF6B35',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quantityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  itemUnitPrice: {
    fontSize: 12,
    color: '#666',
  },
  itemSubTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  totalContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
  },
  totalValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  totalDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 12,
  },
  totalLabelMain: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValueMain: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  actionsContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#25D366',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  supportButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default OrderDetailsScreen;
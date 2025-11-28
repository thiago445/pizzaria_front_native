import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity,
  Animated,
  RefreshControl,
  ImageBackground,
  Dimensions
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { getOrders, OrderListItem } from '../services/api';
import { FontAwesome } from '@expo/vector-icons';

type OrdersScreenProps = StackScreenProps<RootStackParamList, 'Orders'>;

const { width } = Dimensions.get('window');

const OrdersScreen: React.FC<OrdersScreenProps> = ({ navigation }) => {
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  const fetchOrders = async () => {
    try {
      const data = await getOrders();
      setOrders(data);
      
      // Iniciar animações após carregar os pedidos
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
      console.error('Erro ao buscar pedidos:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const handleOrderPress = (orderId: string) => {
    navigation.navigate('OrderDetails', { orderId });
  };

  const getOrderStatus = (index: number) => {
    const statuses = ['Preparando', 'Em entrega', 'Entregue', 'Concluído'];
    return statuses[index % statuses.length];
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

  const formatOrderDate = (orderId: string) => {
    // Simulando uma data baseada no ID do pedido
    const dates = [
      'Hoje, 14:30',
      'Hoje, 12:15',
      'Ontem, 19:45',
      '22/12, 20:30',
      '21/12, 18:15'
    ];
    return dates[parseInt(orderId.charAt(orderId.length - 1)) % dates.length];
  };

  const renderOrderItem = ({ item, index }: { item: OrderListItem; index: number }) => {
    const status = getOrderStatus(index);
    const statusColor = getStatusColor(status);
    const statusIcon = getStatusIcon(status);
    const orderDate = formatOrderDate(item.id);

    return (
      <Animated.View 
        style={[
          styles.orderCard,
          {
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { scale: fadeAnim }
            ]
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.orderTouchable}
          onPress={() => handleOrderPress(item.id)}
          activeOpacity={0.7}
        >
          {/* Header do Card */}
          <View style={styles.cardHeader}>
            <View style={styles.orderInfo}>
              <FontAwesome name="hashtag" size={14} color="#FF6B35" />
              <Text style={styles.orderId}>Pedido #{item.id.substring(0, 8).toUpperCase()}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15` }]}>
              <FontAwesome name={statusIcon} size={12} color={statusColor} />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {status}
              </Text>
            </View>
          </View>

          {/* Corpo do Card */}
          <View style={styles.cardBody}>
            <View style={styles.customerInfo}>
              <FontAwesome name="user" size={14} color="#666" style={styles.bodyIcon} />
              <Text style={styles.buyerName}>{item.buyerName}</Text>
            </View>
            
            <View style={styles.dateInfo}>
              <FontAwesome name="calendar" size={12} color="#666" style={styles.bodyIcon} />
              <Text style={styles.orderDate}>{orderDate}</Text>
            </View>
          </View>

          {/* Footer do Card */}
          <View style={styles.cardFooter}>
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>R$ {item.totalValue.toFixed(2)}</Text>
            </View>
            
            <View style={styles.arrowContainer}>
              <FontAwesome name="chevron-right" size={14} color="#CCCCCC" />
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    width: `${(index % 4 + 1) * 25}%`,
                    backgroundColor: statusColor
                  }
                ]} 
              />
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Animated.View style={[styles.loadingContent, { opacity: fadeAnim }]}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Carregando seus pedidos...</Text>
        </Animated.View>
      </View>
    );
  }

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
            <Text style={styles.headerTitle}>Meus Pedidos</Text>
            <Text style={styles.headerSubtitle}>
              {orders.length} pedido{orders.length !== 1 ? 's' : ''} encontrado{orders.length !== 1 ? 's' : ''}
            </Text>
          </View>
          
          <TouchableOpacity style={styles.filterButton}>
            <FontAwesome name="filter" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Lista de Pedidos */}
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#FF6B35']}
              tintColor="#FF6B35"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <FontAwesome name="clipboard" size={60} color="#CCCCCC" />
              <Text style={styles.emptyTitle}>Nenhum pedido encontrado</Text>
              <Text style={styles.emptyText}>
                Você ainda não fez nenhum pedido.{'\n'}
                Que tal experimentar nosso cardápio?
              </Text>
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => navigation.navigate('Products')}
              >
                <Text style={styles.emptyButtonText}>Ver Cardápio</Text>
              </TouchableOpacity>
            </View>
          }
        />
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
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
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
  orderTouchable: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  cardBody: {
    marginBottom: 15,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bodyIcon: {
    marginRight: 8,
  },
  buyerName: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  orderDate: {
    fontSize: 13,
    color: '#666',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 6,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  arrowContainer: {
    padding: 4,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#F0F0F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  emptyButton: {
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
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default OrdersScreen;
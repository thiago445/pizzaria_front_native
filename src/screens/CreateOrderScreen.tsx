import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  ScrollView, 
  Alert, 
  TouchableOpacity, 
  FlatList,
  Animated,
  ImageBackground,
  Dimensions,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { createOrder, ItemRequest } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { FontAwesome } from '@expo/vector-icons';

type CreateOrderScreenProps = StackScreenProps<RootStackParamList, 'CreateOrder'>;

const { width } = Dimensions.get('window');

const CreateOrderScreen: React.FC<CreateOrderScreenProps> = ({ navigation }) => {
  const { cartItems, clearCart, getTotalPrice } = useCart();

  const [street, setStreet] = useState('');
  const [numberHouse, setNumberHouse] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [loading, setLoading] = useState(false);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  React.useEffect(() => {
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
  }, []);

  const handleCreateOrder = async () => {
    if (!street || !numberHouse || !neighborhood || !city || !state) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios de endereço.');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Carrinho Vazio', 'Adicione produtos ao carrinho antes de finalizar o pedido.');
      return;
    }

    // Converter itens do carrinho para o formato da API
    const items: ItemRequest[] = cartItems.map(item => ({
      productId: item.product.id,
      quantity: item.quantity
    }));

    const orderData = {
      street,
      numberHouse,
      complement,
      neighborhood,
      city,
      state,
      paymentMethod,
      items,
    };

    setLoading(true);
    try {
      const response = await createOrder(orderData);
      Alert.alert(
        '🎉 Pedido Confirmado!',
        `Seu pedido #${response.id.substring(0, 8).toUpperCase()} foi criado com sucesso!\n\nTotal: R$ ${response.total.toFixed(2)}\n\nAcompanhe seu pedido em "Meus Pedidos".`,
        [
          {
            text: 'Acompanhar Pedido',
            onPress: () => {
              clearCart();
              navigation.navigate('Orders');
            }
          }
        ]
      );
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Falha ao criar o pedido. Tente novamente.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'PIX', name: 'PIX', icon: 'qrcode', color: '#32BCAD' },
    { id: 'CREDIT_CARD', name: 'Cartão de Crédito', icon: 'credit-card', color: '#007AFF' },
    { id: 'DEBIT_CARD', name: 'Cartão de Débito', icon: 'credit-card-alt', color: '#5856D6' },
    { id: 'CASH', name: 'Dinheiro', icon: 'money', color: '#4CD964' },
  ];

  const renderCartItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View 
      style={[
        styles.cartItem,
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
          <Text style={styles.cartItemName}>{item.product.name}</Text>
          <Text style={styles.itemDescription}>{item.product.description}</Text>
        </View>
      </View>
      <Text style={styles.cartItemPrice}>R$ {(item.product.price * item.quantity).toFixed(2)}</Text>
    </Animated.View>
  );

  const renderPaymentMethod = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.paymentMethod,
        paymentMethod === item.id && styles.paymentMethodSelected
      ]}
      onPress={() => setPaymentMethod(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.paymentIcon, { backgroundColor: item.color }]}>
        <FontAwesome name={item.icon} size={18} color="#FFFFFF" />
      </View>
      <Text style={[
        styles.paymentText,
        paymentMethod === item.id && styles.paymentTextSelected
      ]}>
        {item.name}
      </Text>
      {paymentMethod === item.id && (
        <FontAwesome name="check-circle" size={16} color="#FF6B35" style={styles.checkIcon} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.mainContainer}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' }}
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
            <Text style={styles.headerTitle}>Finalizar Pedido</Text>
            <Text style={styles.headerSubtitle}>Última etapa</Text>
          </View>
          
          <View style={styles.headerPlaceholder} />
        </View>

        <KeyboardAvoidingView 
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView 
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Resumo do Pedido */}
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
                <FontAwesome name="shopping-cart" size={20} color="#FF6B35" />
                <Text style={styles.cardTitle}>Resumo do Pedido</Text>
                <Text style={styles.itemsCount}>({cartItems.length} itens)</Text>
              </View>
              
              {cartItems.length === 0 ? (
                <View style={styles.emptyCart}>
                  <FontAwesome name="shopping-basket" size={40} color="#CCCCCC" />
                  <Text style={styles.emptyCartText}>Carrinho vazio</Text>
                  <Text style={styles.emptyCartSubtext}>
                    Adicione produtos deliciosos ao seu carrinho!
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={cartItems}
                  keyExtractor={(item) => item.product.id}
                  renderItem={renderCartItem}
                  scrollEnabled={false}
                  contentContainerStyle={styles.cartItemsList}
                />
              )}
            </Animated.View>

            {/* Endereço de Entrega */}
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
                <FontAwesome name="map-marker" size={20} color="#FF6B35" />
                <Text style={styles.cardTitle}>Endereço de Entrega</Text>
              </View>
              
              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Rua *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Digite o nome da rua"
                    placeholderTextColor="#A0A0A0"
                    value={street}
                    onChangeText={setStreet}
                  />
                </View>
                <View style={[styles.inputGroup, styles.smallInput]}>
                  <Text style={styles.inputLabel}>Número *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nº"
                    placeholderTextColor="#A0A0A0"
                    value={numberHouse}
                    onChangeText={setNumberHouse}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Complemento</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Apartamento, bloco, referência..."
                  placeholderTextColor="#A0A0A0"
                  value={complement}
                  onChangeText={setComplement}
                />
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Bairro *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Digite seu bairro"
                    placeholderTextColor="#A0A0A0"
                    value={neighborhood}
                    onChangeText={setNeighborhood}
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, styles.mediumInput]}>
                  <Text style={styles.inputLabel}>Cidade *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Cidade"
                    placeholderTextColor="#A0A0A0"
                    value={city}
                    onChangeText={setCity}
                  />
                </View>
                <View style={[styles.inputGroup, styles.smallInput]}>
                  <Text style={styles.inputLabel}>UF *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="UF"
                    placeholderTextColor="#A0A0A0"
                    value={state}
                    onChangeText={setState}
                    autoCapitalize="characters"
                    maxLength={2}
                  />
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
                <FontAwesome name="credit-card" size={18} color="#FF6B35" />
                <Text style={styles.cardTitle}>Método de Pagamento</Text>
              </View>
              
              <FlatList
                data={paymentMethods}
                keyExtractor={(item) => item.id}
                renderItem={renderPaymentMethod}
                scrollEnabled={false}
                contentContainerStyle={styles.paymentMethodsList}
              />
            </Animated.View>

            {/* Resumo Financeiro */}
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
                <Text style={styles.totalValue}>R$ {(getTotalPrice() * 0.9).toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Taxa de entrega:</Text>
                <Text style={styles.totalValue}>R$ {(getTotalPrice() * 0.1).toFixed(2)}</Text>
              </View>
              <View style={styles.totalDivider} />
              <View style={styles.totalRow}>
                <Text style={styles.totalLabelMain}>Total:</Text>
                <Text style={styles.totalValueMain}>R$ {getTotalPrice().toFixed(2)}</Text>
              </View>
            </Animated.View>

            {/* Botão de Confirmação */}
            <Animated.View 
              style={[
                styles.buttonContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.button,
                  (loading || cartItems.length === 0) && styles.buttonDisabled
                ]}
                onPress={handleCreateOrder}
                disabled={loading || cartItems.length === 0}
                activeOpacity={0.8}
              >
                <View style={styles.buttonContent}>
                  {loading ? (
                    <FontAwesome name="spinner" size={20} color="#FFFFFF" />
                  ) : (
                    <FontAwesome name="check-circle" size={20} color="#FFFFFF" />
                  )}
                  <Text style={styles.buttonText}>
                    {loading ? 'Processando...' : 'Confirmar Pedido'}
                  </Text>
                </View>
                <Text style={styles.buttonSubtext}>
                  Total: R$ {getTotalPrice().toFixed(2)}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <View style={{ height: 30 }} />
          </ScrollView>
        </KeyboardAvoidingView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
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
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
    flex: 1,
  },
  itemsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  emptyCart: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyCartText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    fontWeight: '600',
  },
  emptyCartSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 5,
  },
  cartItemsList: {
    padding: 0,
  },
  cartItem: {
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
  cartItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  itemDescription: {
    fontSize: 12,
    color: '#666',
  },
  cartItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  inputGroup: {
    flex: 1,
  },
  smallInput: {
    flex: 0.3,
    marginLeft: 10,
  },
  mediumInput: {
    flex: 0.7,
    marginRight: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    height: 50,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    fontSize: 15,
    color: '#333',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  paymentMethodsList: {
    padding: 0,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
  },
  paymentMethodSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F2',
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  paymentText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  paymentTextSelected: {
    color: '#FF6B35',
  },
  checkIcon: {
    marginLeft: 8,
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
    fontSize: 15,
    color: '#666',
  },
  totalValue: {
    fontSize: 15,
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
  buttonContainer: {
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#FF6B35',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowColor: '#999',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  buttonSubtext: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default CreateOrderScreen;
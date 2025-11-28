import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity, 
  Image, 
  Alert,
  ScrollView,
  Animated,
  Dimensions
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { getProducts, Product } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { FontAwesome } from '@expo/vector-icons';

type ProductsScreenProps = StackScreenProps<RootStackParamList, 'Products'>;

// Tipo para as categorias
type ProductType = 'SAVORY' | 'SWEET' | 'DRINK';

const { width } = Dimensions.get('window');

const ProductsScreen: React.FC<ProductsScreenProps> = ({ navigation }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ProductType>('SAVORY');
  const { addToCart, getTotalItems } = useCart();

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
        
        // Iniciar animações após carregar os produtos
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
        console.error('Erro ao buscar produtos:', error);
        Alert.alert('Erro', 'Não foi possível carregar os produtos');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filtrar produtos por categoria
  const getProductsByCategory = (category: ProductType): Product[] => {
    return products.filter(product => product.type === category);
  };

  // Traduzir o tipo para português
  const translateCategory = (category: ProductType): string => {
    const translations = {
      'SAVORY': '🍕 Salgados',
      'SWEET': '🍰 Doces',
      'DRINK': '🥤 Bebidas'
    };
    return translations[category];
  };

  const getCategoryIcon = (category: ProductType): string => {
    const icons = {
      'SAVORY': 'cutlery',
      'SWEET': 'birthday-cake',
      'DRINK': 'glass'
    };
    return icons[category];
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
    
    // Feedback visual suave
    Alert.alert('✅ Adicionado!', `${product.name} foi adicionado ao carrinho!`);
  };

  const renderProductItem = ({ item, index }: { item: Product; index: number }) => (
    <Animated.View 
      style={[
        styles.productCard,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: fadeAnim }
          ]
        }
      ]}
    >
      <View style={styles.productImageContainer}>
        <Image 
          source={{ uri: item.imageUrl || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' }} 
          style={styles.productImage}
          defaultSource={{ uri: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' }}
        />
        <View style={styles.imageOverlay} />
      </View>
      
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productDescription}>{item.description}</Text>
        
        <View style={styles.priceContainer}>
          <View>
            <Text style={styles.productPrice}>R$ {item.price.toFixed(2)}</Text>
            <Text style={styles.productType}>
              {item.type === 'SAVORY' ? '🍕' : item.type === 'SWEET' ? '🍰' : '🥤'}
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => handleAddToCart(item)}
            activeOpacity={0.7}
          >
            <FontAwesome name="plus" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

  // Versão com abas
  const renderWithTabs = () => {
    const categoryProducts = getProductsByCategory(activeCategory);

    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Cardápio</Text>
          <Text style={styles.headerSubtitle}>Escolha seus favoritos</Text>
        </View>

        {/* Abas de Categorias */}
        <View style={styles.tabContainer}>
          {(['SAVORY', 'SWEET', 'DRINK'] as ProductType[]).map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.tab,
                activeCategory === category && styles.activeTab
              ]}
              onPress={() => setActiveCategory(category)}
              activeOpacity={0.7}
            >
              <FontAwesome 
                name={getCategoryIcon(category)} 
                size={16} 
                color={activeCategory === category ? '#FFFFFF' : '#FF6B35'} 
                style={styles.tabIcon}
              />
              <Text style={[
                styles.tabText,
                activeCategory === category && styles.activeTabText
              ]}>
                {translateCategory(category).split(' ')[1]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Lista de Produtos da Categoria Ativa */}
        <Animated.FlatList
          data={categoryProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderProductItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <FontAwesome name="search" size={50} color="#CCCCCC" />
              <Text style={styles.emptyText}>
                Nenhum produto encontrado nesta categoria.
              </Text>
            </View>
          }
        />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Animated.View style={[styles.loadingContent, { opacity: fadeAnim }]}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Carregando cardápio...</Text>
        </Animated.View>
      </View>
    );
  }

  const totalItems = getTotalItems();

  return (
    <View style={styles.mainContainer}>
      {renderWithTabs()}
      
      {/* Footer Navigation */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.footerButton} 
          onPress={() => navigation.navigate('Orders')}
          activeOpacity={0.7}
        >
          <FontAwesome name="list-alt" size={22} color="#FFFFFF" />
          <Text style={styles.footerButtonText}>Meus Pedidos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.footerButton} 
          onPress={() => navigation.navigate('CreateOrder')}
          activeOpacity={0.7}
        >
          <View style={styles.cartBadge}>
            <FontAwesome name="shopping-cart" size={22} color="#FFFFFF" />
            {totalItems > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{totalItems}</Text>
              </View>
            )}
          </View>
          <Text style={styles.footerButtonText}>
            Carrinho
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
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
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 25,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FF6B35',
    textAlign: 'center',
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 15,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: '#FF6B35',
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tabIcon: {
    marginRight: 6,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  productInfo: {
    padding: 20,
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  productDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  productType: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
    marginTop: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  productPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  addButton: {
    backgroundColor: '#FF6B35',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 15,
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  footerButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  cartBadge: {
    position: 'relative',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF6B35',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  footerButtonText: {
    color: '#333',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '600',
  },
});

export default ProductsScreen;
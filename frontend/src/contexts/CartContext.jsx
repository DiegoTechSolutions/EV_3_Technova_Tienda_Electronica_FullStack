import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const getCartKey = (userId) => {
  return userId ? `cart_${userId}` : 'cart_guest';
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'LOAD_CART':
      return {
        ...state,
        items: action.payload || [],
        loading: false,
        userId: action.userId
      };
    
    case 'ADD_TO_CART':
      const existingItem = state.items.find(item => item.id === action.payload.id);
      let updatedItems;
      
      if (existingItem) {
        updatedItems = state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedItems = [...state.items, { ...action.payload, quantity: 1 }];
      }
      
      const cartKey = getCartKey(state.userId);
      localStorage.setItem(cartKey, JSON.stringify(updatedItems));
      return {
        ...state,
        items: updatedItems
      };
    
    case 'REMOVE_FROM_CART':
      const filteredItems = state.items.filter(item => item.id !== action.payload);
      const cartKey2 = getCartKey(state.userId);
      localStorage.setItem(cartKey2, JSON.stringify(filteredItems));
      return {
        ...state,
        items: filteredItems
      };
    
    case 'UPDATE_QUANTITY':
      const itemsWithUpdatedQuantity = state.items.map(item =>
        item.id === action.payload.productId
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter(item => item.quantity > 0);
      
      const cartKey3 = getCartKey(state.userId);
      localStorage.setItem(cartKey3, JSON.stringify(itemsWithUpdatedQuantity));
      return {
        ...state,
        items: itemsWithUpdatedQuantity
      };
    
    case 'CLEAR_CART':
      const cartKey4 = getCartKey(state.userId);
      localStorage.removeItem(cartKey4);
      return {
        ...state,
        items: []
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    
    case 'SWITCH_USER':
      return {
        ...state,
        userId: action.userId,
        items: action.payload || [],
        loading: false
      };
    
    default:
      return state;
  }
};

const initialState = {
  items: [],
  loading: true,
  userId: null
};

export const CartProvider = ({ children, userId }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  useEffect(() => {
    const currentUserId = userId || null;
    const cartKey = getCartKey(currentUserId);
    const savedCart = localStorage.getItem(cartKey);
    dispatch({ 
      type: 'LOAD_CART', 
      payload: savedCart ? JSON.parse(savedCart) : [],
      userId: currentUserId
    });
  }, [userId]);

  const addToCart = (product) => {
    dispatch({ type: 'ADD_TO_CART', payload: product });
  };

  const removeFromCart = (productId) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: productId });
  };

  const updateQuantity = (productId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const getCartTotal = () => {
    return state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cart: state.items,
    loading: state.loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe ser usado dentro de un CartProvider');
  }
  return context;
};
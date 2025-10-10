import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Cart utility functions
export const cartUtils = {
  // Helper function to check if user is authenticated
  _isAuthenticated: () => {
    try {
      const authUser = localStorage.getItem('auth_user');
      return authUser && JSON.parse(authUser)?.token;
    } catch (error) {
      return false;
    }
  },

  // Get current user ID
  _getCurrentUserId: () => {
    try {
      const authUser = localStorage.getItem('auth_user');
      if (authUser) {
        const user = JSON.parse(authUser);
        return user.id || user.email; // Use ID or email as unique identifier
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  // Get user-specific cart key
  _getCartKey: () => {
    const userId = cartUtils._getCurrentUserId();
    return userId ? `cart_${userId}` : null;
  },

  // Get cart from localStorage for current user
  getCart: () => {
    // Only return cart if user is authenticated
    if (!cartUtils._isAuthenticated()) {
      return [];
    }

    const cartKey = cartUtils._getCartKey();
    if (!cartKey) return [];

    try {
      return JSON.parse(localStorage.getItem(cartKey) || '[]');
    } catch (error) {
      return [];
    }
  },

  // Save cart to localStorage for current user
  saveCart: (cart) => {
    if (!cartUtils._isAuthenticated()) {
      console.warn('Cannot save cart: user not authenticated');
      return false;
    }

    const cartKey = cartUtils._getCartKey();
    if (!cartKey) return false;

    try {
      localStorage.setItem(cartKey, JSON.stringify(cart));
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('cartUpdated'));
      return true;
    } catch (error) {
      return false;
    }
  },

  // Add item to cart
  addToCart: (product, quantity = 1) => {
    // Warn if user is not authenticated (components should handle this before calling)
    if (!cartUtils._isAuthenticated()) {
      console.warn('Cart operation attempted without authentication. This should be handled by the component.');
      return false;
    }

    const cart = cartUtils.getCart();
    const existingProductIndex = cart.findIndex(
      item => item.product_id === product.id
    );

    if (existingProductIndex !== -1) {
      // Product already exists, replace quantity (not add)
      cart[existingProductIndex].quantity = quantity;
    } else {
      // Add new product to cart
      const cartItem = {
        product_id: product.id,
        product_name: product.product_name,
        product_image: product.product_image,
        regular_price: product.regular_price,
        discount_price: product.discount_price,
        quantity: quantity,
        added_at: new Date().toISOString()
      };
      cart.push(cartItem);
    }

    return cartUtils.saveCart(cart);
  },

  // Add to existing quantity (for multiple "Add to Cart" clicks)
  addToExistingQuantity: (product, quantity = 1) => {
    // Warn if user is not authenticated (components should handle this before calling)
    if (!cartUtils._isAuthenticated()) {
      console.warn('Cart operation attempted without authentication. This should be handled by the component.');
      return false;
    }

    const cart = cartUtils.getCart();
    const existingProductIndex = cart.findIndex(
      item => item.product_id === product.id
    );

    if (existingProductIndex !== -1) {
      // Product already exists, add to existing quantity
      cart[existingProductIndex].quantity += quantity;
    } else {
      // Add new product to cart
      const cartItem = {
        product_id: product.id,
        product_name: product.product_name,
        product_image: product.product_image,
        regular_price: product.regular_price,
        discount_price: product.discount_price,
        quantity: quantity,
        added_at: new Date().toISOString()
      };
      cart.push(cartItem);
    }

    return cartUtils.saveCart(cart);
  },

  // Remove item from cart
  removeFromCart: (productId) => {
    const cart = cartUtils.getCart();
    const updatedCart = cart.filter(item => item.product_id !== productId);
    return cartUtils.saveCart(updatedCart);
  },

  // Update item quantity
  updateQuantity: (productId, quantity) => {
    const cart = cartUtils.getCart();
    const productIndex = cart.findIndex(item => item.product_id === productId);

    if (productIndex !== -1) {
      if (quantity <= 0) {
        cart.splice(productIndex, 1); // Remove item if quantity is 0 or less
      } else {
        cart[productIndex].quantity = quantity;
      }
      return cartUtils.saveCart(cart);
    }
    return false;
  },

  // Get cart total
  getCartTotal: () => {
    // Only return cart total if user is authenticated
    if (!cartUtils._isAuthenticated()) {
      return 0;
    }

    const cart = cartUtils.getCart();
    return cart.reduce((total, item) => {
      const price = item.discount_price || item.regular_price;
      return total + (price * item.quantity);
    }, 0);
  },

  // Get cart count (number of unique products)
  getCartCount: () => {
    // Only return cart count if user is authenticated
    if (!cartUtils._isAuthenticated()) {
      return 0;
    }

    const cart = cartUtils.getCart();
    return cart.length; // Return number of unique products, not total quantity
  },

  // Clear cart for current user
  clearCart: () => {
    const cartKey = cartUtils._getCartKey();
    if (cartKey) {
      localStorage.removeItem(cartKey);
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    }
  },

  // Clear all cart data (for complete cleanup)
  clearAllCarts: () => {
    // Remove all cart keys from localStorage
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('cart_')) {
        localStorage.removeItem(key);
      }
    });
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  }
};

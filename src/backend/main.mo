import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import List "mo:core/List";
import Float "mo:core/Float";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type RestaurantId = Nat;
  type MenuItemId = Nat;
  type OrderId = Nat;

  // Cuisine Types
  type CuisineType = {
    #italian;
    #chinese;
    #indian;
    #mexican;
    #american;
    #japanese;
    #thai;
    #mediterranean;
    #french;
    #greek;
    #spanish;
    #other;
  };

  module CuisineType {
    public func compare(a : CuisineType, b : CuisineType) : Order.Order {
      switch (a, b) {
        case (#italian, #italian) { #equal };
        case (#chinese, #chinese) { #equal };
        case (#indian, #indian) { #equal };
        case (#mexican, #mexican) { #equal };
        case (#american, #american) { #equal };
        case (#japanese, #japanese) { #equal };
        case (#thai, #thai) { #equal };
        case (#mediterranean, #mediterranean) { #equal };
        case (#french, #french) { #equal };
        case (#greek, #greek) { #equal };
        case (#spanish, #spanish) { #equal };
        case (#other, #other) { #equal };
        case (_, _) {
          let orderText = Text.compare(cuisineTypeToText(a), cuisineTypeToText(b));
          switch (orderText) {
            case (#equal) { #less };
            case (order) { order };
          };
        };
      };
    };

    func cuisineTypeToText(cuisine : CuisineType) : Text {
      switch (cuisine) {
        case (#italian) { "italian" };
        case (#chinese) { "chinese" };
        case (#indian) { "indian" };
        case (#mexican) { "mexican" };
        case (#american) { "american" };
        case (#japanese) { "japanese" };
        case (#thai) { "thai" };
        case (#mediterranean) { "mediterranean" };
        case (#french) { "french" };
        case (#greek) { "greek" };
        case (#spanish) { "spanish" };
        case (#other) { "other" };
      };
    };
  };

  // Restaurant
  type Restaurant = {
    id : RestaurantId;
    name : Text;
    description : Text;
    cuisineTypes : [CuisineType];
    rating : Float;
    deliveryTimeMinutes : Nat;
    menuItems : [MenuItem];
  };

  module Restaurant {
    public func compare(a : Restaurant, b : Restaurant) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  // Menu Item
  type MenuItem = {
    id : MenuItemId;
    name : Text;
    description : Text;
    price : Float;
    category : Text;
    image : ?Storage.ExternalBlob;
    customizationOptions : [Text];
  };

  module MenuItem {
    public func compare(a : MenuItem, b : MenuItem) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  // Delivery Address
  type DeliveryAddress = {
    street : Text;
    city : Text;
    state : Text;
    zipCode : Text;
    country : Text;
  };

  // Payment Method
  type PaymentMethod = {
    #creditCard : {
      cardNumber : Text;
      expiration : Text;
      cvv : Text;
    };
    #paypal : { email : Text };
    #cashOnDelivery;
  };

  module PaymentMethod {
    public func compare(a : PaymentMethod, b : PaymentMethod) : Order.Order {
      switch (a, b) {
        case (#creditCard _, #creditCard _) { #equal };
        case (#paypal _, #paypal _) { #equal };
        case (#cashOnDelivery, #cashOnDelivery) { #equal };
        case (_, _) { #less };
      };
    };
  };

  // Order Status
  type OrderStatus = {
    #placed;
    #preparing;
    #outForDelivery;
    #delivered;
  };

  module OrderStatus {
    public func compare(a : OrderStatus, b : OrderStatus) : Order.Order {
      switch (a, b) {
        case (#placed, #placed) { #equal };
        case (#preparing, #preparing) { #equal };
        case (#outForDelivery, #outForDelivery) { #equal };
        case (#delivered, #delivered) { #equal };
        case (_, _) { #less };
      };
    };
  };

  // Order
  type Order = {
    id : OrderId;
    userId : Principal;
    items : [OrderedItem];
    deliveryAddress : DeliveryAddress;
    paymentMethod : PaymentMethod;
    status : OrderStatus;
    totalAmount : Float;
    timestamp : Time.Time;
  };

  module OrderItem {
    public func compare(a : Order, b : Order) : Order.Order {
      Text.compare(a.userId.toText(), b.userId.toText());
    };
  };

  // Ordered Item
  type OrderedItem = {
    menuItem : MenuItem;
    quantity : Nat;
    customization : ?Text;
    price : Float;
  };

  module OrderedItem {
    public func compare(a : OrderedItem, b : OrderedItem) : Order.Order {
      Text.compare(a.menuItem.name, b.menuItem.name);
    };
  };

  // User Profile
  public type UserProfile = {
    name : Text;
    email : ?Text;
    phone : ?Text;
  };

  // Persistent Data Structures
  var restaurantIdCounter : RestaurantId = 0;
  var menuItemIdCounter : MenuItemId = 0;
  var orderIdCounter : OrderId = 0;

  let restaurants = Map.empty<RestaurantId, Restaurant>();
  let menuItems = Map.empty<MenuItemId, MenuItem>();
  let orders = Map.empty<OrderId, Order>();
  let userAddresses = Map.empty<Principal, List.List<DeliveryAddress>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Restaurant Functions

  public shared ({ caller }) func addRestaurant(name : Text, description : Text, cuisineTypes : [CuisineType], deliveryTimeMinutes : Nat) : async RestaurantId {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add restaurants");
    };

    restaurantIdCounter += 1;
    let restaurant : Restaurant = {
      id = restaurantIdCounter;
      name;
      description;
      cuisineTypes;
      rating = 0.0;
      deliveryTimeMinutes;
      menuItems = [];
    };

    restaurants.add(restaurant.id, restaurant);
    restaurant.id;
  };

  public query ({ caller }) func getAllRestaurants() : async [Restaurant] {
    // No authorization check - accessible to all including guests
    restaurants.values().toArray().sort();
  };

  public query ({ caller }) func getRestaurantById(id : RestaurantId) : async Restaurant {
    // No authorization check - accessible to all including guests
    switch (restaurants.get(id)) {
      case (null) { Runtime.trap("Restaurant not found") };
      case (?restaurant) { restaurant };
    };
  };

  // Menu Item Functions

  public shared ({ caller }) func addMenuItem(restaurantId : RestaurantId, name : Text, description : Text, price : Float, category : Text, customizationOptions : [Text]) : async MenuItemId {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add menu items");
    };

    switch (restaurants.get(restaurantId)) {
      case (null) {
        Runtime.trap("Restaurant not found");
      };
      case (?restaurant) {
        menuItemIdCounter += 1;
        let menuItem : MenuItem = {
          id = menuItemIdCounter;
          name;
          description;
          price;
          category;
          image = null;
          customizationOptions;
        };

        menuItems.add(menuItem.id, menuItem);
        let updatedMenuItems = restaurant.menuItems.concat([menuItem]);
        let updatedRestaurant = {
          restaurant with menuItems = updatedMenuItems;
        };
        restaurants.add(restaurantId, updatedRestaurant);

        menuItem.id;
      };
    };
  };

  // Order Functions

  public shared ({ caller }) func placeOrder(items : [OrderedItem], deliveryAddress : DeliveryAddress, paymentMethod : PaymentMethod) : async OrderId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    orderIdCounter += 1;
    let totalAmount = items.foldLeft(0.0, func(acc, item) { acc + item.price * item.quantity.toFloat() });

    let order : Order = {
      id = orderIdCounter;
      userId = caller;
      items;
      deliveryAddress;
      paymentMethod;
      status = #placed;
      totalAmount;
      timestamp = Time.now();
    };

    orders.add(order.id, order);
    order.id;
  };

  public query ({ caller }) func getOrderStatus(orderId : OrderId) : async OrderStatus {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Users can only view their own orders, admins can view any order
        if (order.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order.status;
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };

    orders.values().toArray();
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let userOrders = orders.values().toArray().filter(
      func(order) { order.userId == caller }
    );
    userOrders;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : OrderId, newStatus : OrderStatus) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = { order with status = newStatus };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getOrderSummary(orderId : OrderId) : async {
    items : [OrderedItem];
    totalAmount : Float;
    status : OrderStatus;
    estimatedDeliveryTime : Nat;
  } {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Users can only view their own order summaries, admins can view any
        if (order.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own order summary");
        };

        {
          items = order.items;
          totalAmount = order.totalAmount;
          status = order.status;
          estimatedDeliveryTime = switch (order.status) {
            case (#placed) { 60 };
            case (#preparing) { 45 };
            case (#outForDelivery) { 20 };
            case (#delivered) { 0 };
          };
        };
      };
    };
  };

  // Address Functions

  public shared ({ caller }) func saveDeliveryAddress(address : DeliveryAddress) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save delivery addresses");
    };

    let addresses = switch (userAddresses.get(caller)) {
      case (null) {
        let newList = List.empty<DeliveryAddress>();
        newList;
      };
      case (?existingAddresses) {
        existingAddresses;
      };
    };

    addresses.add(address);
    userAddresses.add(caller, addresses);
  };

  public query ({ caller }) func getUserAddresses() : async [DeliveryAddress] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view delivery addresses");
    };

    switch (userAddresses.get(caller)) {
      case (null) { [] };
      case (?addresses) { addresses.toArray() };
    };
  };

  // Rating Functions

  public shared ({ caller }) func updateRestaurantRating(restaurantId : RestaurantId, rating : Float) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update restaurant ratings");
    };

    switch (restaurants.get(restaurantId)) {
      case (null) { Runtime.trap("Restaurant not found") };
      case (?restaurant) {
        // Clamp rating to range 1.0 to 5.0
        let clampedRating = Float.max(1.0, Float.min(rating, 5.0));
        let updatedRestaurant = { restaurant with rating = clampedRating };
        restaurants.add(restaurantId, updatedRestaurant);
      };
    };
  };
};

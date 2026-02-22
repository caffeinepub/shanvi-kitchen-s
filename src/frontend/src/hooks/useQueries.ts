import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  Restaurant,
  OrderedItem,
  DeliveryAddress,
  PaymentMethod,
  UserProfile,
  Order,
} from '../backend';

export function useGetAllRestaurants() {
  const { actor, isFetching } = useActor();

  return useQuery<Restaurant[]>({
    queryKey: ['restaurants'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRestaurants();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetRestaurantById(id: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Restaurant>({
    queryKey: ['restaurant', id.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getRestaurantById(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetUserAddresses() {
  const { actor, isFetching } = useActor();

  return useQuery<DeliveryAddress[]>({
    queryKey: ['userAddresses'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserAddresses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveDeliveryAddress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (address: DeliveryAddress) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveDeliveryAddress(address);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userAddresses'] });
    },
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({
      items,
      deliveryAddress,
      paymentMethod,
    }: {
      items: OrderedItem[];
      deliveryAddress: DeliveryAddress;
      paymentMethod: PaymentMethod;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.placeOrder(items, deliveryAddress, paymentMethod);
    },
  });
}

export function useGetOrderSummary(orderId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['orderSummary', orderId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getOrderSummary(orderId);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000, // Poll every 30 seconds
  });
}

export function useGetUserOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['userOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

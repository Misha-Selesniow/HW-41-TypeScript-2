import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNetInfo } from '@react-native-community/netinfo';
import { deleteItem, fetchItems, ShoppingItem, toggleItem } from './api';

export function ShoppingList() {
  const queryClient = useQueryClient();
  const netInfo = useNetInfo();

  const { data, isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: fetchItems,
  });

  const toggleMutation = useMutation({
    mutationFn: toggleItem,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['items'] });
      const old = queryClient.getQueryData<ShoppingItem[]>(['items']);

      queryClient.setQueryData<ShoppingItem[]>(['items'], (items) =>
        items?.map((item) =>
          item.id === id ? { ...item, bought: !item.bought } : item,
        ),
      );

      return { old };
    },
    onError: (_error, _id, context) => {
      if (context?.old) {
        queryClient.setQueryData(['items'], context.old);
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteItem,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['items'] });
      const old = queryClient.getQueryData<ShoppingItem[]>(['items']);

      queryClient.setQueryData<ShoppingItem[]>(['items'], (items) =>
        items?.filter((item) => item.id !== id),
      );

      return { old };
    },
    onError: (_error, _id, context) => {
      if (context?.old) {
        queryClient.setQueryData(['items'], context.old);
      }
    },
  });

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {netInfo.isConnected === false && (
        <Text style={styles.offline}>Режим офлайн</Text>
      )}

      <Text style={styles.title}>Список покупок</Text>

      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.item}
              onPress={() => toggleMutation.mutate(item.id)}
            >
              <Text style={item.bought ? styles.bought : styles.name}>
                {item.name}
              </Text>
              <Text>
                {item.quantity} шт. — {item.price} грн
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.delete}
              onPress={() => deleteMutation.mutate(item.id)}
            >
              <Text style={styles.deleteText}>X</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 50,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offline: {
    backgroundColor: '#ffcc00',
    textAlign: 'center',
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 15,
  },
  list: {
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  item: {
    flex: 1,
    paddingVertical: 12,
  },
  name: {
    fontSize: 18,
  },
  bought: {
    fontSize: 18,
    textDecorationLine: 'line-through',
  },
  delete: {
    backgroundColor: '#e44',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
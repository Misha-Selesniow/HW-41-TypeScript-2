export interface ShoppingItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  bought: boolean;
}

let items: ShoppingItem[] = [
  {
    id: '1',
    name: 'Хліб',
    price: 28,
    quantity: 1,
    bought: true,
  },
  {
    id: '2',
    name: 'Молоко',
    price: 42.5,
    quantity: 2,
    bought: false,
  },
  {
    id: '3',
    name: 'Яблука',
    price: 35,
    quantity: 1.5,
    bought: false,
  },
];

const delay = () => new Promise<void>((resolve) => setTimeout(resolve, 1500));

const maybeFail = () => {
  if (Math.random() < 0.2) {
    throw new Error('Server error');
  }
};

export const fetchItems = async (): Promise<ShoppingItem[]> => {
  await delay();
  maybeFail();
  return items;
};

export const toggleItem = async (id: string): Promise<ShoppingItem> => {
  await delay();
  maybeFail();

  const item = items.find((entry) => entry.id === id);
  if (!item) {
    throw new Error('Item not found');
  }

  item.bought = !item.bought;
  return { ...item };
};

export const deleteItem = async (id: string): Promise<string> => {
  await delay();
  maybeFail();
  items = items.filter((item) => item.id !== id);
  return id;
};


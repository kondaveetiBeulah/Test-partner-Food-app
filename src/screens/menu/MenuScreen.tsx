import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Switch,
  Modal,
  Alert,
  FlatList,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  UtensilsCrossed,
  Clock,
  Flame,
  Check,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  addFoodMenuItem,
  deleteFoodMenuItem,
  subscribeToMenuItems,
  toggleItemAvailability,
  updateFoodMenuItem,
  DEFAULT_MENU_CATEGORIES,
} from '../../services/menuService';
import { FoodMenuItem, ItemDietary } from '../../types';
import { formatCurrencyINR } from '../../utils/validators';

export const MenuScreen: React.FC = () => {
  const { restaurantId } = useRestaurant();

  const [menuItems, setMenuItems] = useState<FoodMenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'non_veg'>('all');

  // Modal State
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<FoodMenuItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Main Course');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [dietary, setDietary] = useState<ItemDietary>('veg');
  const [description, setDescription] = useState('');
  const [prepTimeMins, setPrepTimeMins] = useState('15');
  const [spicyLevel, setSpicyLevel] = useState<0 | 1 | 2 | 3>(1);
  const [isSaving, setIsSaving] = useState(false);

  // Subscribe to real-time menu items
  useEffect(() => {
    if (!restaurantId) return;
    const unsub = subscribeToMenuItems(restaurantId, (items) => {
      setMenuItems(items);
    });
    return () => unsub();
  }, [restaurantId]);

  // Open modal for Create
  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setCategory('Main Course');
    setPrice('');
    setDiscountPrice('');
    setDietary('veg');
    setDescription('');
    setPrepTimeMins('15');
    setSpicyLevel(1);
    setModalVisible(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (item: FoodMenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setPrice(String(item.price));
    setDiscountPrice(item.discountPrice ? String(item.discountPrice) : '');
    setDietary(item.dietary);
    setDescription(item.description);
    setPrepTimeMins(String(item.prepTimeMins || 15));
    setSpicyLevel(item.spicyLevel || 1);
    setModalVisible(true);
  };

  // Save Item (Add or Update)
  const handleSaveItem = async () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter a food item name');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid price in rupees');
      return;
    }
    const numDisc = discountPrice.trim() ? parseFloat(discountPrice) : null;
    const numPrep = parseInt(prepTimeMins, 10) || 15;

    setIsSaving(true);
    try {
      if (editingItem) {
        await updateFoodMenuItem(editingItem.id, {
          name: name.trim(),
          category,
          price: numPrice,
          discountPrice: numDisc,
          dietary,
          description: description.trim(),
          prepTimeMins: numPrep,
          spicyLevel,
        });
      } else {
        if (!restaurantId) throw new Error('Restaurant ID missing');
        await addFoodMenuItem({
          restaurantId,
          name: name.trim(),
          category,
          price: numPrice,
          discountPrice: numDisc,
          dietary,
          description: description.trim(),
          prepTimeMins: numPrep,
          spicyLevel,
          isAvailable: true,
          sortOrder: menuItems.length + 1,
        });
      }

      setModalVisible(false);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to save menu item');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Item
  const handleDeleteItem = (itemId: string, itemName: string) => {
    Alert.alert(
      'Delete Food Item',
      `Are you sure you want to delete "${itemName}" from your menu?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteFoodMenuItem(itemId);
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'Could not delete item');
            }
          },
        },
      ]
    );
  };

  // Filtered Menu Items
  const filteredItems = menuItems.filter((it) => {
    const matchesCat = selectedCategory === 'All' || it.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesQuery = !searchQuery.trim() || it.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesDiet =
      dietaryFilter === 'all'
        ? true
        : dietaryFilter === 'veg'
        ? it.dietary === 'veg'
        : it.dietary === 'non_veg' || it.dietary === 'egg';

    return matchesCat && matchesQuery && matchesDiet;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Menu Management</Text>
          <Text style={styles.headerSub}>
            {menuItems.length} items cataloged • Live stock status
          </Text>
        </View>
        <Button
          title="+ Add Item"
          size="sm"
          onPress={handleOpenAdd}
          style={styles.addBtn}
        />
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Search size={16} color={Colors.textMuted} />
        <TextInput
          placeholder="Search items by name..."
          placeholderTextColor={Colors.textMuted}
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Text style={{ color: Colors.textMuted, fontSize: 13 }}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Category Horizontal Filter Pills */}
      <View style={styles.catScrollWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {DEFAULT_MENU_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, isSelected && styles.catPillSelected]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.catPillText, isSelected && styles.catPillTextSelected]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Dietary Toggle Pills */}
      <View style={styles.dietaryFilterRow}>
        <TouchableOpacity
          style={[styles.dietFilterChip, dietaryFilter === 'all' && styles.dietFilterChipActive]}
          onPress={() => setDietaryFilter('all')}
        >
          <Text style={[styles.dietFilterText, dietaryFilter === 'all' && styles.dietFilterTextActive]}>
            All Items
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.dietFilterChip, dietaryFilter === 'veg' && styles.dietFilterChipActive]}
          onPress={() => setDietaryFilter('veg')}
        >
          <View style={[styles.miniDot, { backgroundColor: Colors.vegGreen }]} />
          <Text style={[styles.dietFilterText, dietaryFilter === 'veg' && styles.dietFilterTextActive]}>
            Veg Only
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.dietFilterChip, dietaryFilter === 'non_veg' && styles.dietFilterChipActive]}
          onPress={() => setDietaryFilter('non_veg')}
        >
          <View style={[styles.miniDot, { backgroundColor: Colors.nonVegRed }]} />
          <Text style={[styles.dietFilterText, dietaryFilter === 'non_veg' && styles.dietFilterTextActive]}>
            Non-Veg
          </Text>
        </TouchableOpacity>
      </View>

      {/* Food Items List */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon={<UtensilsCrossed size={36} color={Colors.primary} />}
            title="No Items Found"
            description="No food items match your filter criteria. Tap '+ Add Item' to create a new delicacy."
            actionTitle="+ Add New Item"
            onActionPress={handleOpenAdd}
          />
        }
        renderItem={({ item }) => {
          return (
            <Card variant="elevated" style={styles.menuCard}>
              <View style={styles.menuCardRow}>
                {/* Food Image */}
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.foodImg} />
                ) : (
                  <View style={styles.foodImgPlaceholder}>
                    <UtensilsCrossed size={24} color={Colors.textMuted} />
                  </View>
                )}

                {/* Details */}
                <View style={styles.foodDetails}>
                  <View style={styles.nameRow}>
                    <StatusBadge type="dietary" status={item.dietary} />
                    <Text style={styles.foodTitle} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>

                  <Text style={styles.foodCategory}>{item.category}</Text>

                  <Text style={styles.foodDesc} numberOfLines={2}>
                    {item.description}
                  </Text>

                  <View style={styles.priceRow}>
                    <Text style={styles.currentPrice}>₹{item.price}</Text>
                    {item.discountPrice && (
                      <Text style={styles.originalPrice}>₹{item.discountPrice}</Text>
                    )}
                    <View style={styles.prepBadge}>
                      <Clock size={11} color={Colors.textMuted} />
                      <Text style={styles.prepText}>{item.prepTimeMins || 15}m</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Bottom Actions Row */}
              <View style={styles.menuCardFooter}>
                <View style={styles.stockToggleRow}>
                  <Switch
                    value={item.isAvailable}
                    onValueChange={(val) => toggleItemAvailability(item.id, val)}
                    trackColor={{ false: '#CBD5E1', true: Colors.primaryLight }}
                    thumbColor={item.isAvailable ? Colors.primary : '#FFFFFF'}
                  />
                  <Text
                    style={[
                      styles.stockStatusText,
                      { color: item.isAvailable ? Colors.success : Colors.error },
                    ]}
                  >
                    {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                  </Text>
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.actionIconBtn}
                    onPress={() => handleOpenEdit(item)}
                  >
                    <Edit2 size={16} color={Colors.primary} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionIconBtn, { backgroundColor: '#FEE2E2' }]}
                    onPress={() => handleDeleteItem(item.id, item.name)}
                  >
                    <Trash2 size={16} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          );
        }}
      />

      {/* ADD / EDIT ITEM MODAL */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Food Item' : 'Add New Food Item'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalFormScroll}>
              {/* Item Name */}
              <Input
                label="Item Name"
                required
                placeholder="e.g. Chicken Dum Biryani"
                value={name}
                onChangeText={setName}
              />

              {/* Category Selector */}
              <Text style={styles.formLabel}>Food Category *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.formCatsRow}
              >
                {DEFAULT_MENU_CATEGORIES.filter((c) => c !== 'All').map((cat) => {
                  const isCatSelected = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.formCatPill, isCatSelected && styles.formCatPillSelected]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.formCatText,
                          isCatSelected && styles.formCatTextSelected,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Dietary Selection */}
              <Text style={styles.formLabel}>Dietary Type *</Text>
              <View style={styles.formDietaryRow}>
                {[
                  { id: 'veg', label: 'Veg', color: Colors.vegGreen },
                  { id: 'non_veg', label: 'Non-Veg', color: Colors.nonVegRed },
                  { id: 'egg', label: 'Egg', color: Colors.eggYellow },
                ].map((d) => {
                  const isDietSelected = dietary === d.id;
                  return (
                    <TouchableOpacity
                      key={d.id}
                      style={[
                        styles.formDietChip,
                        isDietSelected && { borderColor: d.color, backgroundColor: '#F0FDF4' },
                      ]}
                      onPress={() => setDietary(d.id as ItemDietary)}
                    >
                      <View style={[styles.miniDot, { backgroundColor: d.color }]} />
                      <Text
                        style={[
                          styles.formDietText,
                          isDietSelected && { color: d.color, fontWeight: '700' },
                        ]}
                      >
                        {d.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Price and Discount */}
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: Spacing.sm }}>
                  <Input
                    label="Price (₹)"
                    required
                    placeholder="e.g. 299"
                    keyboardType="number-pad"
                    value={price}
                    onChangeText={setPrice}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                  <Input
                    label="Discounted Price (₹)"
                    placeholder="Optional"
                    keyboardType="number-pad"
                    value={discountPrice}
                    onChangeText={setDiscountPrice}
                  />
                </View>
              </View>

              {/* Prep Time & Spicy Level */}
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: Spacing.sm }}>
                  <Input
                    label="Prep Time (Mins)"
                    placeholder="15"
                    keyboardType="number-pad"
                    value={prepTimeMins}
                    onChangeText={setPrepTimeMins}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                  <Text style={styles.formLabel}>Spiciness</Text>
                  <View style={styles.spicyPicker}>
                    {([0, 1, 2, 3] as const).map((lvl) => (
                      <TouchableOpacity
                        key={lvl}
                        style={[
                          styles.spicyDot,
                          spicyLevel === lvl && styles.spicyDotActive,
                        ]}
                        onPress={() => setSpicyLevel(lvl)}
                      >
                        <Text style={[styles.spicyText, spicyLevel === lvl && styles.spicyTextActive]}>
                          {lvl === 0 ? 'Mild' : `${lvl}🌶`}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Description */}
              <Input
                label="Description"
                placeholder="Delicious slow-cooked chicken with aromatic basmati rice..."
                multiline
                numberOfLines={3}
                style={{ height: 70 }}
                value={description}
                onChangeText={setDescription}
              />

              <Button
                title={editingItem ? 'Save Item Changes' : 'Add Item to Menu'}
                size="lg"
                loading={isSaving}
                onPress={handleSaveItem}
                style={{ marginTop: Spacing.md, marginBottom: Spacing.xl }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    paddingHorizontal: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  catScrollWrap: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: Spacing.sm,
  },
  catScroll: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: '#F1F5F9',
  },
  catPillSelected: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  catPillText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  catPillTextSelected: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  dietaryFilterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    gap: 8,
  },
  dietFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dietFilterChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  miniDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dietFilterText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  dietFilterTextActive: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  menuCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  menuCardRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  foodImg: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    backgroundColor: '#F1F5F9',
  },
  foodImgPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  foodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  foodCategory: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 3,
  },
  foodDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 15,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currentPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  originalPrice: {
    fontSize: 12,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  prepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  prepText: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  menuCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  stockToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stockStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalCloseText: {
    fontSize: 18,
    color: Colors.textMuted,
  },
  modalFormScroll: {
    paddingVertical: Spacing.sm,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  formCatsRow: {
    gap: 6,
    marginBottom: Spacing.md,
  },
  formCatPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: '#F1F5F9',
  },
  formCatPillSelected: {
    backgroundColor: Colors.primary,
  },
  formCatText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  formCatTextSelected: {
    color: '#FFFFFF',
  },
  formDietaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  formDietChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: 8,
  },
  formDietText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  formRow: {
    flexDirection: 'row',
  },
  spicyPicker: {
    flexDirection: 'row',
    gap: 4,
    height: 46,
    alignItems: 'center',
  },
  spicyDot: {
    flex: 1,
    height: 38,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spicyDotActive: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  spicyText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  spicyTextActive: {
    color: Colors.error,
    fontWeight: '700',
  },
});


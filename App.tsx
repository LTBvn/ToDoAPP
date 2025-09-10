import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  StatusBar,
  Modal,
  ScrollView,
} from 'react-native';

// Interface đơn giản cho Todo
interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: string;
  createdAt: Date;
}

// Type cho filter
type FilterType = 'all' | 'active' | 'completed';

// --- TÁCH COMPONENT CON RA NGOÀI ---
interface TodoItemProps {
  item: Todo;
  toggleTodo: (id: string) => void;
  setSelectedTodo: (todo: Todo) => void;
  setShowDetailModal: (show: boolean) => void;
  deleteTodo: (id: string) => void;
  getPriorityColor: (priority: string) => string;
}
const TodoItem = React.memo(({
  item,
  toggleTodo,
  setSelectedTodo,
  setShowDetailModal,
  deleteTodo,
  getPriorityColor,
}: TodoItemProps) => (
  <View style={styles.todoItem}>
    {/* Header */}
    <View style={styles.todoHeader}>
      <TouchableOpacity
        style={[
          styles.checkbox,
          item.completed && styles.checkboxCompleted
        ]}
        onPress={() => toggleTodo(item.id)}
      >
        {item.completed && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      <View style={styles.todoContent}>
        <Text style={[
          styles.todoTitle,
          item.completed && styles.todoTitleCompleted
        ]}>
          {item.title}
        </Text>
        
        {item.description ? (
          <Text style={[
            styles.todoDescription,
            item.completed && styles.todoDescriptionCompleted
          ]} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}
      </View>

      <View style={[
        styles.priorityBadge,
        { backgroundColor: getPriorityColor(item.priority) }
      ]}>
        <Text style={styles.priorityText}>
          {item.priority === 'high' ? '!!!' : item.priority === 'medium' ? '!!' : '!'}
        </Text>
      </View>
    </View>

    {/* Footer */}
    <View style={styles.todoFooter}>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText}>{item.category}</Text>
      </View>

      <Text style={styles.dateText}>
        {item.createdAt.toLocaleDateString('vi-VN')}
      </Text>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => {
            setSelectedTodo(item);
            setShowDetailModal(true);
          }}
        >
          <Text style={styles.actionButtonText}>👁</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteTodo(item.id)}
        >
          <Text style={styles.actionButtonText}>🗑</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
));

interface AddModalProps {
  showAddModal: boolean;
  setShowAddModal: (show: boolean) => void;
  inputTitle: string;
  setInputTitle: (text: string) => void;
  inputDescription: string;
  setInputDescription: (text: string) => void;
  selectedPriority: 'low' | 'medium' | 'high';
  setSelectedPriority: (priority: 'low' | 'medium' | 'high') => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  categories: string[];
  addTodo: () => void;
  getPriorityColor: (priority: string) => string;
}
const AddModal: React.FC<AddModalProps> = ({
  showAddModal,
  setShowAddModal,
  inputTitle,
  setInputTitle,
  inputDescription,
  setInputDescription,
  selectedPriority,
  setSelectedPriority,
  selectedCategory,
  setSelectedCategory,
  categories,
  addTodo,
  getPriorityColor,
}) => (
  <Modal
    visible={showAddModal}
    animationType="slide"
    onRequestClose={() => setShowAddModal(false)}
  >
    <View style={styles.modalContainer}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Thêm Công Việc</Text>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => setShowAddModal(false)}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.modalContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Tiêu đề *</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập tiêu đề..."
          value={inputTitle}
          onChangeText={setInputTitle}
          maxLength={100}
          autoFocus={false}
        />

        <Text style={styles.label}>Mô tả</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Nhập mô tả..."
          value={inputDescription}
          onChangeText={setInputDescription}
          multiline
          numberOfLines={4}
          maxLength={300}
          textAlignVertical="top"
        />

        <Text style={styles.label}>Độ ưu tiên</Text>
        <View style={styles.priorityContainer}>
          {(['low', 'medium', 'high'] as const).map((priority) => (
            <TouchableOpacity
              key={priority}
              style={[
                styles.priorityButton,
                selectedPriority === priority && styles.priorityButtonSelected,
                { borderColor: getPriorityColor(priority) }
              ]}
              onPress={() => setSelectedPriority(priority)}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.priorityButtonText,
                selectedPriority === priority && {
                  color: getPriorityColor(priority),
                  fontWeight: '800',
                  fontSize: 15,
                }
              ]}>
                {priority === 'high' ? 'Cao' : priority === 'medium' ? 'Trung' : 'Thấp'}
                {selectedPriority === priority ? ' ✓' : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Danh mục</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category && styles.categoryButtonSelected
                ]}
                onPress={() => setSelectedCategory(category)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.categoryButtonText,
                  selectedCategory === category && {
                    ...styles.categoryButtonTextSelected,
                    fontWeight: '700',
                  }
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </ScrollView>

      <View style={styles.modalFooter}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => setShowAddModal(false)}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelButtonText}>Hủy</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.saveButton,
            inputTitle.trim() === '' && styles.saveButtonDisabled
          ]}
          onPress={addTodo}
          disabled={inputTitle.trim() === ''}
          activeOpacity={0.7}
        >
          <Text style={styles.saveButtonText}>Thêm</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

interface DetailModalProps {
  showDetailModal: boolean;
  setShowDetailModal: (show: boolean) => void;
  selectedTodo: Todo | null;
  getPriorityColor: (priority: string) => string;
}
const DetailModal: React.FC<DetailModalProps> = ({
  showDetailModal,
  setShowDetailModal,
  selectedTodo,
  getPriorityColor,
}) => (
  <Modal
    visible={showDetailModal}
    animationType="slide"
    onRequestClose={() => setShowDetailModal(false)}
  >
    <View style={styles.modalContainer}>
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Chi Tiết</Text>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => setShowDetailModal(false)}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      {selectedTodo && (
        <ScrollView style={styles.modalContent}>
          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>{selectedTodo.title}</Text>
            
            <View style={styles.detailBadges}>
              <View style={[
                styles.detailPriorityBadge,
                { backgroundColor: getPriorityColor(selectedTodo.priority) }
              ]}>
                <Text style={styles.detailBadgeText}>
                  {selectedTodo.priority === 'high' ? 'Cao' : 
                    selectedTodo.priority === 'medium' ? 'Trung' : 'Thấp'}
                </Text>
              </View>

              <View style={styles.detailCategoryBadge}>
                <Text style={styles.detailCategoryText}>{selectedTodo.category}</Text>
              </View>

              <View style={[
                styles.detailStatusBadge,
                selectedTodo.completed ? styles.completedBadge : styles.pendingBadge
              ]}>
                <Text style={styles.detailBadgeText}>
                  {selectedTodo.completed ? '✅ Hoàn thành' : '⏳ Đang làm'}
                </Text>
              </View>
            </View>

            {selectedTodo.description ? (
              <View style={styles.descriptionSection}>
                <Text style={styles.sectionTitle}>Mô tả:</Text>
                <Text style={styles.descriptionText}>{selectedTodo.description}</Text>
              </View>
            ) : null}

            <View style={styles.timeSection}>
              <Text style={styles.sectionTitle}>Thời gian:</Text>
              <Text style={styles.timeText}>
                📅 Tạo: {selectedTodo.createdAt.toLocaleString('vi-VN')}
              </Text>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  </Modal>
);

// --- COMPONENT CHÍNH ---
const App: React.FC = () => {
  // ...existing code...

  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputTitle, setInputTitle] = useState<string>('');
  const [inputDescription, setInputDescription] = useState<string>('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedPriority, setSelectedPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [selectedCategory, setSelectedCategory] = useState<string>('Công việc');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  const categories = ['Công việc', 'Cá nhân', 'Mua sắm', 'Học tập', 'Khác'];

  const addTodo = useCallback((): void => {
    if (inputTitle.trim() === '') {
      Alert.alert('Lỗi', 'Vui lòng nhập tiêu đề!');
      return;
    }
    const newTodo: Todo = {
      id: Date.now().toString(),
      title: inputTitle.trim(),
      description: inputDescription.trim(),
      completed: false,
      priority: selectedPriority,
      category: selectedCategory,
      createdAt: new Date(),
    };
    setTodos(prevTodos => [newTodo, ...prevTodos]);
    setInputTitle('');
    setInputDescription('');
    setSelectedPriority('medium');
    setShowAddModal(false);
  }, [inputTitle, inputDescription, selectedPriority, selectedCategory]);

  const deleteTodo = useCallback((id: string): void => {
    Alert.alert(
      'Xác nhận',
      'Bạn muốn xóa công việc này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          onPress: () => {
            setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
          },
        },
      ]
    );
  }, []);

  const toggleTodo = useCallback((id: string): void => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const filteredTodos = useMemo((): Todo[] => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const { activeTodosCount, completedTodosCount } = useMemo(() => ({
    activeTodosCount: todos.filter(todo => !todo.completed).length,
    completedTodosCount: todos.filter(todo => todo.completed).length,
  }), [todos]);

  const getPriorityColor = useCallback((priority: string): string => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  }, []);

  // renderItem truyền props
  const renderItem = useCallback(({ item }: { item: Todo }) => (
    <TodoItem
      item={item}
      toggleTodo={toggleTodo}
      setSelectedTodo={setSelectedTodo}
      setShowDetailModal={setShowDetailModal}
      deleteTodo={deleteTodo}
      getPriorityColor={getPriorityColor}
    />
  ), [toggleTodo, setSelectedTodo, setShowDetailModal, deleteTodo, getPriorityColor]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#6366f1" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📝 Todo App</Text>
        <Text style={styles.headerSubtitle}>
          {activeTodosCount} đang làm • {completedTodosCount} hoàn thành
        </Text>
      </View>

      {/* Quick Add Button */}
      <View style={styles.quickAddContainer}>
        <TouchableOpacity
          style={styles.quickAddButton}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.quickAddText}>+ Thêm công việc mới</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        {[
          { key: 'all' as FilterType, label: 'Tất cả', count: todos.length },
          { key: 'active' as FilterType, label: 'Đang làm', count: activeTodosCount },
          { key: 'completed' as FilterType, label: 'Hoàn thành', count: completedTodosCount }
        ].map(filterOption => (
          <TouchableOpacity
            key={filterOption.key}
            style={[
              styles.filterButton,
              filter === filterOption.key && styles.filterButtonActive
            ]}
            onPress={() => setFilter(filterOption.key)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.filterButtonText,
              filter === filterOption.key && {
                ...styles.filterButtonTextActive,
                fontWeight: '700', // In đậm hơn khi được chọn
              }
            ]}>
              {filterOption.label} ({filterOption.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Todo List */}
      {filteredTodos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {todos.length === 0 
              ? '🎯 Chưa có công việc nào!\n\nNhấn nút "Thêm" để bắt đầu.' 
              : filter === 'active' 
                ? '🎉 Tuyệt vời! Đã hoàn thành hết!'
                : '📋 Không có công việc nào.'
            }
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTodos}
          keyExtractor={(item: Todo) => item.id}
          renderItem={renderItem}
          style={styles.todoList}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          getItemLayout={(data, index) => ({
            length: 120, // Approximate height
            offset: 132 * index, // 120 + 12 separator
            index,
          })}
        />
      )}

      {/* Modals */}
      <AddModal
        showAddModal={showAddModal}
        setShowAddModal={setShowAddModal}
        inputTitle={inputTitle}
        setInputTitle={setInputTitle}
        inputDescription={inputDescription}
        setInputDescription={setInputDescription}
        selectedPriority={selectedPriority}
        setSelectedPriority={setSelectedPriority}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={categories}
        addTodo={addTodo}
        getPriorityColor={getPriorityColor}
      />
      <DetailModal
        showDetailModal={showDetailModal}
        setShowDetailModal={setShowDetailModal}
        selectedTodo={selectedTodo}
        getPriorityColor={getPriorityColor}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  
  header: {
    backgroundColor: '#6366f1',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  
  headerSubtitle: {
    fontSize: 16,
    color: '#e0e7ff',
    textAlign: 'center',
    marginTop: 5,
  },

  quickAddContainer: {
    padding: 20,
  },

  quickAddButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  quickAddText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 10,
  },

  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },

  filterButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },

  filterButtonText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },

  filterButtonTextActive: {
    color: 'white',
    fontWeight: '700', // Tăng độ đậm
  },

  todoList: {
    flex: 1,
    paddingHorizontal: 20,
  },

  todoItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  todoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  checkboxCompleted: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },

  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  todoContent: {
    flex: 1,
    marginRight: 12,
  },

  todoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },

  todoTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },

  todoDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },

  todoDescriptionCompleted: {
    color: '#94a3b8',
  },

  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 30,
    alignItems: 'center',
  },

  priorityText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },

  todoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  categoryBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  categoryText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },

  dateText: {
    fontSize: 11,
    color: '#94a3b8',
  },

  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },

  viewButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f9ff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButtonText: {
    fontSize: 14,
  },

  separator: {
    height: 12,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },

  emptyText: {
    fontSize: 18,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 28,
  },

  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  modalHeader: {
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },

  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  closeButtonText: {
    fontSize: 18,
    color: '#64748b',
  },

  modalContent: {
    flex: 1,
    padding: 20,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },

  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    color: '#1e293b',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },

  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },

  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  priorityButtonSelected: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    transform: [{ scale: 1.02 }], // Nhẹ nhàng tăng kích thước
  },

  priorityButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },

  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  categoryButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  categoryButtonSelected: {
    backgroundColor: '#8b5cf6',
    borderColor: '#8b5cf6',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    transform: [{ scale: 1.05 }], // Tăng kích thước khi được chọn
  },

  categoryButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },

  categoryButtonTextSelected: {
    color: 'white',
    fontWeight: '700', // Tăng độ đậm
  },

  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },

  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },

  cancelButtonText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '600',
  },

  saveButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },

  saveButtonDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0.1,
  },

  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },

  // Detail modal
  detailSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },

  detailTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },

  detailBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },

  detailPriorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },

  detailCategoryBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },

  detailCategoryText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },

  detailStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },

  completedBadge: {
    backgroundColor: '#dcfce7',
  },

  pendingBadge: {
    backgroundColor: '#fef3c7',
  },

  detailBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  descriptionSection: {
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },

  descriptionText: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },

  timeSection: {
    marginBottom: 16,
  },

  timeText: {
    fontSize: 14,
    color: '#6b7280',
  },
});

export default App;
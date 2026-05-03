import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
  Switch,
  SafeAreaView,
  StatusBar,
} from 'react-native';

// ⚠️ Cambia esta IP por la IP local de tu computadora donde corre Spring Boot
// Ejemplo: 'http://192.168.1.100:8080/api/tareas'
const API_URL = 'http://172.20.10.5:8080/api/tareas';

export default function App() {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(null); // null = crear, objeto = editar

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [completada, setCompletada] = useState(false);

  useEffect(() => {
    cargarTareas();
  }, []);

  // GET - Listar todas
  const cargarTareas = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setTareas(data);
    } catch (e) {
      Alert.alert('Error', 'No se pudo conectar al servidor.\nVerifica que el backend esté corriendo y la IP sea correcta.');
    } finally {
      setLoading(false);
    }
  };

  // POST - Crear
  const crearTarea = async () => {
    if (!titulo.trim()) { Alert.alert('Requerido', 'El título es obligatorio'); return; }
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo, descripcion, completada }),
      });
      if (res.status === 201) {
        await cargarTareas();
        cerrarForm();
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo crear la tarea.');
    }
  };

  // PUT - Actualizar
  const actualizarTarea = async () => {
    if (!titulo.trim()) { Alert.alert('Requerido', 'El título es obligatorio'); return; }
    try {
      const res = await fetch(`${API_URL}/${editando.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo, descripcion, completada }),
      });
      if (res.ok) {
        await cargarTareas();
        cerrarForm();
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo actualizar la tarea.');
    }
  };

  // DELETE - Eliminar
  const eliminarTarea = (id) => {
    Alert.alert('Confirmar', '¿Eliminar esta tarea?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            await cargarTareas();
          } catch (e) {
            Alert.alert('Error', 'No se pudo eliminar.');
          }
        },
      },
    ]);
  };

  const abrirCrear = () => {
    setEditando(null);
    setTitulo(''); setDescripcion(''); setCompletada(false);
    setModalVisible(true);
  };

  const abrirEditar = (tarea) => {
    setEditando(tarea);
    setTitulo(tarea.titulo);
    setDescripcion(tarea.descripcion || '');
    setCompletada(tarea.completada);
    setModalVisible(true);
  };

  const cerrarForm = () => {
    setModalVisible(false);
    setEditando(null);
    setTitulo(''); setDescripcion(''); setCompletada(false);
  };

  const renderTarea = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={[styles.cardTitulo, item.completada && styles.completadaText]}>
          {item.titulo}
        </Text>
        {item.descripcion ? (
          <Text style={styles.cardDesc}>{item.descripcion}</Text>
        ) : null}
        <View style={styles.badge}>
          <Text style={[styles.badgeText, item.completada ? styles.badgeDone : styles.badgePending]}>
            {item.completada ? '✓ Completada' : '⏳ Pendiente'}
          </Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.btnEdit} onPress={() => abrirEditar(item)}>
          <Text style={styles.btnEditText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnDelete} onPress={() => eliminarTarea(item.id)}>
          <Text style={styles.btnDeleteText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (modalVisible) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {editando ? 'Editar Tarea' : 'Nueva Tarea'}
          </Text>
        </View>
        <View style={styles.form}>
          <Text style={styles.label}>Título *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Estudiar para el examen"
            value={titulo}
            onChangeText={setTitulo}
          />

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.inputMulti]}
            placeholder="Descripción opcional..."
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
            numberOfLines={3}
          />

          <View style={styles.switchRow}>
            <Text style={styles.label}>Completada</Text>
            <Switch
              value={completada}
              onValueChange={setCompletada}
              trackColor={{ false: '#ccc', true: '#4F46E5' }}
            />
          </View>

          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={editando ? actualizarTarea : crearTarea}
          >
            <Text style={styles.btnPrimaryText}>
              {editando ? 'Actualizar' : 'Guardar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnSecondary} onPress={cerrarForm}>
            <Text style={styles.btnSecondaryText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📋 Mis Tareas</Text>
        <TouchableOpacity style={styles.btnAdd} onPress={abrirCrear}>
          <Text style={styles.btnAddText}>+ Nueva</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={tareas}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTarea}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No hay tareas aún.{'\n'}Toca "+ Nueva" para crear una.</Text>
          }
          refreshing={loading}
          onRefresh={cargarTareas}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3F4F6' },
  header: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  btnAdd: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  btnAddText: { color: '#4F46E5', fontWeight: 'bold', fontSize: 14 },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 12,
  },
  cardInfo: { flex: 1 },
  cardTitulo: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  completadaText: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  cardDesc: { fontSize: 13, color: '#6B7280', marginBottom: 6 },
  badge: { alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeDone: { backgroundColor: '#D1FAE5', color: '#065F46' },
  badgePending: { backgroundColor: '#FEF3C7', color: '#92400E' },
  cardActions: { flexDirection: 'column', gap: 8, marginLeft: 8 },
  btnEdit: { padding: 8, backgroundColor: '#EEF2FF', borderRadius: 8 },
  btnEditText: { fontSize: 16 },
  btnDelete: { padding: 8, backgroundColor: '#FEF2F2', borderRadius: 8 },
  btnDeleteText: { fontSize: 16 },
  form: { padding: 20, gap: 4 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 12, marginBottom: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: '#111827',
  },
  inputMulti: { height: 90, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  btnPrimary: {
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  btnPrimaryText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnSecondary: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  btnSecondaryText: { color: '#6B7280', fontWeight: '600', fontSize: 16 },
  empty: { textAlign: 'center', color: '#9CA3AF', marginTop: 60, fontSize: 15, lineHeight: 26 },
});

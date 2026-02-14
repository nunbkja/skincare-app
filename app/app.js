import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const data = await AsyncStorage.getItem("skincare");
    if (data) setProducts(JSON.parse(data));
  };

  const saveProducts = async (data) => {
    await AsyncStorage.setItem("skincare", JSON.stringify(data));
    setProducts(data);
  };

  const clearForm = () => {
    setName("");
    setBrand("");
    setType("");
    setEditingId(null);
  };

  const handleSave = () => {
    if (!name || !brand || !type) {
      Alert.alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    if (editingId) {
      const updated = products.map((item) =>
        item.id === editingId ? { ...item, name, brand, type } : item
      );
      saveProducts(updated);
    } else {
      const newItem = {
        id: Date.now().toString(),
        name,
        brand,
        type,
      };
      saveProducts([...products, newItem]);
    }

    clearForm();
    setModalVisible(false);
  };

  const handleDelete = (id) => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบรายการนี้หรือไม่?", [
      { text: "ยกเลิก" },
      {
        text: "ลบ",
        onPress: () => {
          const filtered = products.filter((item) => item.id !== id);
          saveProducts(filtered);
        },
      },
    ]);
  };

  const handleEdit = (item) => {
    setName(item.name);
    setBrand(item.brand);
    setType(item.type);
    setEditingId(item.id);
    setModalVisible(true);
  };

  const filteredProducts = products.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Skincare Manager 🧴</Text>

      <TextInput
        style={styles.search}
        placeholder="ค้นหาสินค้า..."
        value={search}
        onChangeText={setSearch}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          clearForm();
          setModalVisible(true);
        }}
      >
        <Text style={styles.addText}>+ เพิ่มสินค้า</Text>
      </TouchableOpacity>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.name}</Text>
            <Text>แบรนด์: {item.brand}</Text>
            <Text>ประเภท: {item.type}</Text>

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => handleEdit(item)}
              >
                <Text style={styles.btnText}>แก้ไข</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={styles.btnText}>ลบ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Modal เพิ่ม/แก้ไข */}
      <Modal visible={modalVisible} animationType="slide">
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>
            {editingId ? "แก้ไขสินค้า" : "เพิ่มสินค้า"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="ชื่อสินค้า"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="แบรนด์"
            value={brand}
            onChangeText={setBrand}
          />
          <TextInput
            style={styles.input}
            placeholder="ประเภท (เช่น เซรั่ม)"
            value={type}
            onChangeText={setType}
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.btnText}>บันทึก</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.btnText}>ยกเลิก</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f4f4f4" },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  search: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  addButton: {
    backgroundColor: "#ff8fab",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  addText: { color: "#fff", fontWeight: "bold" },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  title: { fontSize: 16, fontWeight: "bold" },
  row: { flexDirection: "row", marginTop: 10 },
  editBtn: {
    flex: 1,
    backgroundColor: "#6c63ff",
    padding: 8,
    borderRadius: 6,
    marginRight: 5,
    alignItems: "center",
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#ff4d6d",
    padding: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "bold" },
  modalContainer: { flex: 1, padding: 20 },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  cancelBtn: {
    backgroundColor: "gray",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
});

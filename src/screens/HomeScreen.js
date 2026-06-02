import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { serverSelector, setIp, setPort } from "../store/serverSlice";
import { testConnection } from "../api/server";

// vue Home -> configuration et test de la connexion au serveur.
export default function HomeScreen() {
    const server = useSelector(serverSelector);
    const dispatch = useDispatch();

    // test la connexion et prévient l'utilisateur du résultat.
    async function handleTest() {
        if (server.ip === "" || server.port === "") {
            Alert.alert("Champs manquants", "Renseigne l'IP et le port.");
            return;
        }
        try {
            const ok = await testConnection(server.ip, server.port);
            if (ok) {
                Alert.alert("Connexion réussie", "Le serveur répond !");
            } else {
                Alert.alert("Échec", "le serveur a répondu avec une erreur");
            }
        } catch (error) {
            // on arrive ici si le serveur est injoignable 
            Alert.alert("Échec", "impossible de joindre le serveur");
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Connexion au serveur</Text>

            <Text style={styles.label}>Adresse IP</Text>
            <TextInput
                style={styles.input}
                placeholder="192.168.x.x"
                value={server.ip}
                onChangeText={(text) => dispatch(setIp(text))}
                autoCapitalize="none"
            />

            <Text style={styles.label}>Port</Text>
            <TextInput
                style={styles.input}
                placeholder="8000"
                value={server.port}
                onChangeText={(text) => dispatch(setPort(text))}
                keyboardType="numeric"
            />

            <TouchableOpacity style={styles.button} onPress={handleTest}>
                <Ionicons name="wifi" size={20} color="#fff" />
                <Text style={styles.buttonText}>Tester la connexion</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    title: { fontSize: 20, fontWeight: "700", marginBottom: 20 },
    label: { fontSize: 14, color: "#555", marginBottom: 4, marginTop: 12 },
    input: {
        backgroundColor: "#f2f2f2",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#007aff",
        padding: 14,
        borderRadius: 10,
        marginTop: 24,
    },
    buttonText: { color: "#fff", fontWeight: "600", fontSize: 16, marginLeft: 8 },
});